"""Smoke check of the published demo (GitHub Pages) or any build served
under a prefix.

Steps, in a fresh browser profile:
1. the page and every asset it requests load without an HTTP error or a JS error,
2. demo login, Kanban board, one card moved from "To do" to "In progress",
3. after a reload the card is still in "In progress" and the history keeps
   the TASK_STATUS_CHANGED entry (saved snapshot and "Ostatnia aktywność").

Usage against the published site:
    python e2e/published_smoke.py https://pawel123j.github.io/jira/
The same flow runs locally in e2e/test_pages_prefix.py.
"""
import json
import re
import sys

from playwright.sync_api import expect

FROM, TO = 'To do', 'In progress'
MOVE = re.compile(r'^Przenieś „(.+)” do: ' + re.escape(TO) + '$')


def check_published(b, url):
    page = b.new_page(viewport={'width': 1440, 'height': 1000})
    failed, errors = [], []
    page.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 else None)
    page.on('pageerror', lambda e: errors.append(str(e)))

    response = page.goto(url)
    assert response.status == 200, f'{url} -> {response.status}'
    page.wait_for_load_state('networkidle')
    assets = page.evaluate(
        "performance.getEntriesByType('resource').map(e => new URL(e.name).pathname)")
    assert any('/assets/' in a and a.endswith('.js') for a in assets), assets

    page.get_by_role('button', name='Zaloguj się', exact=True).click()
    page.get_by_role('button', name='Tablica', exact=True).click()
    move = page.get_by_role('button', name=MOVE).first
    title = MOVE.match(move.get_attribute('aria-label')).group(1)
    move.click()
    moved_on = page.get_by_role('button', name=f'Przenieś „{title}” do: {FROM}', exact=True)
    expect(moved_on).to_be_visible()

    page.reload()
    page.wait_for_load_state('networkidle')
    if page.get_by_role('button', name='Zaloguj się', exact=True).count():
        page.get_by_role('button', name='Zaloguj się', exact=True).click()
    page.get_by_role('button', name='Tablica', exact=True).click()
    expect(moved_on).to_be_visible()

    snapshot = json.loads(page.evaluate("localStorage.getItem('mini-jira:snapshot')"))
    task = next(t for t in snapshot['tasks'] if t['title'] == title)
    assert task['status'] == TO, task
    entry = next((a for a in snapshot['audit']
                  if a['action'] == 'TASK_STATUS_CHANGED' and a['detail'] == f'{title} → {TO}'), None)
    assert entry, snapshot['audit'][:3]

    page.get_by_role('button', name='Dashboard', exact=True).click()
    activity = page.get_by_role('heading', name='Ostatnia aktywność').locator('..')
    expect(activity.get_by_text('Zmieniono status').first).to_be_visible()

    assert not failed, failed
    assert not errors, errors
    page.close()
    return {'url': url, 'moved': title, 'status_after_reload': task['status'],
            'audit': {'action': entry['action'], 'detail': entry['detail']}, 'assets': len(assets)}


def main(url):
    from browser_support import browser
    with browser() as b:
        print(json.dumps(check_published(b, url), ensure_ascii=False))


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else 'https://pawel123j.github.io/jira/')
