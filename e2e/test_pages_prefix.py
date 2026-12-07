"""Built board started under the repository prefix, as on GitHub Pages.

pages.yml builds with VITE_BASE=/<repo>/ and copies index.html to 404.html.
Contract: that build starts under /<repo>/ (also on a deep link served by
404.html) with every asset loaded; a build for "/" served under the prefix
loads no assets and leaves #root empty, which is why VITE_BASE is needed.
"""
import shutil
import subprocess
from pathlib import Path
import pytest
from browser_support import browser, pages_site

REPO = Path(__file__).resolve().parents[1]
PREFIX = '/jira/'


def build(out_dir, base=None):
    env = None
    if base is not None:
        import os
        env = {**os.environ, 'VITE_BASE': base}
    subprocess.run(['npx', 'vite', 'build', '--outDir', str(out_dir), '--emptyOutDir'],
                   cwd=REPO, env=env, check=True, capture_output=True)
    shutil.copy(out_dir / 'index.html', out_dir / '404.html')
    return out_dir


@pytest.fixture(scope='module')
def prefixed_dist(tmp_path_factory):
    return build(tmp_path_factory.mktemp('pages') / 'dist', PREFIX)


@pytest.fixture(scope='module')
def root_dist(tmp_path_factory):
    return build(tmp_path_factory.mktemp('root') / 'dist')


def open_app(b, url):
    page = b.new_page(viewport={'width': 1440, 'height': 1000})
    failed, errors = [], []
    page.on('response', lambda r: failed.append(f'{r.status} {r.url}') if r.status >= 400 and r.url != url else None)
    page.on('pageerror', lambda e: errors.append(str(e)))
    response = page.goto(url)
    page.wait_for_load_state('networkidle')
    return page, response, failed, errors


def assert_board_starts(page, failed, errors):
    page.get_by_role('button', name='Zaloguj się', exact=True).click()
    page.get_by_role('button', name='Tablica', exact=True).click()
    columns = [t for t in page.get_by_role('heading', level=3).all_text_contents()
               if t in ('To do', 'In progress', 'Done')]
    assert columns == ['To do', 'In progress', 'Done']
    icon = page.evaluate("fetch(document.querySelector('link[rel=icon]').href).then(r => [new URL(r.url).pathname, r.status])")
    assert icon == [PREFIX + 'favicon.svg', 200]
    assert not failed, failed
    assert not errors, errors


def test_prefixed_build_starts_the_board(prefixed_dist):
    html = (prefixed_dist / 'index.html').read_text()
    assert f'src="{PREFIX}assets/' in html and 'src="/assets/' not in html
    with pages_site(prefixed_dist, PREFIX) as origin, browser() as b:
        page, response, failed, errors = open_app(b, origin + PREFIX)
        assert response.status == 200
        assert_board_starts(page, failed, errors)


def test_prefixed_build_starts_from_a_deep_link_via_404_html(prefixed_dist):
    with pages_site(prefixed_dist, PREFIX) as origin, browser() as b:
        url = origin + PREFIX + 'tablica/zadanie-1'
        page, response, failed, errors = open_app(b, url)
        assert response.status == 404  # served by 404.html, like Pages
        assert_board_starts(page, failed, errors)


def test_root_build_under_the_prefix_stays_blank(root_dist):
    with pages_site(root_dist, PREFIX) as origin, browser() as b:
        page, response, failed, errors = open_app(b, origin + PREFIX)
        assert response.status == 200
        assert page.evaluate("document.getElementById('root').childElementCount") == 0
        assert any('/assets/' in f and f.startswith('404') for f in failed), failed


def test_prefixed_build_passes_the_published_demo_smoke(prefixed_dist):
    """Same check pages.yml runs against the deployed URL after deploy."""
    from published_smoke import check_published
    with pages_site(prefixed_dist, PREFIX) as origin, browser() as b:
        result = check_published(b, origin + PREFIX)
        assert result['status_after_reload'] == 'In progress'
