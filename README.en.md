# Mini Jira

[Polski](README.md) · **English**

Mini Jira is a browser-based task manager built with React, TypeScript, Vite and Tailwind CSS. Tasks, comments and activity history live in the current browser profile. You can try the full workflow without setting up a server or database.

**[Run the demo locally](#run-locally)** · [Three-minute walkthrough in Polish](docs/demo/DEMO.md) · [Screenshots](#screenshots)

After starting the local server, sign in with the fictional demo account `pawel@demo.local` and password `demo1234`. The interface is in Polish. The sign-in screen simulates a session and provides no server-side access control.

## Try it in three minutes

1. Open **Lista** (list). Type `mila` into search and select `In progress`. With the original demo data, only task 2 matches both filters. Clear the filters before continuing.
2. Open **Tablica** (Kanban board). Move a card from **To do** to **In progress** using drag and drop or the button named for the destination column.
3. Refresh the page. The card should stay in **In progress**.
4. Open **Dashboard** to review completion, overdue work and story points. Look for **Zmieniono status** (status changed) under **Ostatnia aktywność** (recent activity).

The [deployment smoke test](e2e/published_smoke.py) checks asset loading, sign-in, moving a card, persistence after refresh and the `TASK_STATUS_CHANGED` history entry after a Pages deployment.

## Features

| View | What you can do |
| --- | --- |
| List | Create and edit tasks, assign owners, set deadlines and priorities, add tags and comments, and estimate work in story points. |
| Kanban | Move cards between columns or reorder them within one column. Each header shows the task count, total story points and overdue count. |
| Dashboard | Review total, completed, overdue and soft-deleted tasks, status and priority distributions, progress and completed versus total points. |

- **Subtasks** show a progress bar and a completed/total count, also visible on the card.
- **Deletion** supports restoring a soft-deleted task. Permanent deletion opens a confirmation dialog.
- **Activity history** records creation, edits, status changes, deletion, restoration, permanent deletion, comments and imports.
- **Filters** combine text, status, priority, visibility of deleted items and **Tylko moje** (assigned to me). Choose **Pokaż więcej** to load more results. Sorting by priority, deadline, last update or title preserves manual board order.
- **Accessibility** includes keyboard controls for moving cards, large touch targets, visible focus, labeled inputs, ARIA attributes, reduced-motion support and a mobile navigation drawer. The app also supports light and dark themes and dismissible notifications.

| Shortcut | Action |
| --- | --- |
| `1` / `2` / `3` | Switch between the list, board and dashboard |
| `/` | Focus search |
| `?` | Show keyboard help |

## Storage, import and recovery

Tasks, comments and the audit log share one versioned `mini-jira:snapshot` entry in `localStorage`. Theme, view and session settings have separate keys. Tabs in the same browser profile and origin share the saved data. When another tab saves a valid snapshot, the current tab adopts it. A tab in memory-only mode keeps its own state. Signing out leaves local data intact. A different browser, profile or private browsing session starts with its own demo state.

Export a JSON backup before clearing site data. Import previews the number of tasks, comments, subtasks and history entries. You can cancel without changing anything. After confirmation, the app replaces the current data only when the entire snapshot has been written successfully. If storage is full or access is denied, the previous state stays in memory and in storage.

### If the app warns that saving has stopped

The app validates nested task fields, comments and history before use. It can read older tasks without `points` or `subtasks`. When a saved value is malformed or storage becomes unavailable, a persistent warning appears. You can keep working in memory but closing the tab can lose those edits.

| Button in the warning | What it does |
| --- | --- |
| **Eksportuj bieżącą sesję** | Downloads the current in-memory session. Use this before closing the tab. |
| **Pobierz oryginalny zapis** | Preserves raw values from `mini-jira:snapshot` and the older `mini-jira:tasks`, `mini-jira:comments` and `mini-jira:audit` keys. Download this separately before attempting repairs. |
| **Ponów zapis** | Retries the write. Replacing a damaged original requires confirmation. |

After restoring storage access, you can import the exported session. Resetting the demo while in memory-only mode leaves the damaged original untouched.

If a rendering error persists after a refresh, the [error boundary](src/components/ErrorBoundary.tsx) offers **Pobierz kopię danych**. Save `mini-jira-recovery.json` first. It contains the raw `mini-jira:*` values, including the snapshot in export format. After confirmation, **Przywróć dane demo** clears the snapshot, tasks, comments and history, preserves the sign-in, view and theme settings, and reloads the app.

## Screenshots

The browser suite refreshes the mobile Kanban screenshot on a production build. The other images show an earlier version of the interface.

![Kanban board with task cards and column totals](docs/screenshots/kanban.png)

| Desktop | Mobile |
| --- | --- |
| [Task list](docs/screenshots/list-view.png) · [Dashboard](docs/screenshots/dashboard.png) · [Sign-in](docs/screenshots/login.png) | [Task list](docs/screenshots/mobile-list.png) · [Kanban](docs/screenshots/mobile-kanban.png) |
| [Keyboard help](docs/screenshots/shortcuts.png) · [Light theme](docs/screenshots/light-mode.png) | |

## Run locally

Use **Node.js 24.15.0 or later within the 24.x line**, with its bundled npm. Older Node versions can produce only an `EBADENGINE` warning at installation even when outside the supported range. The browser suite also needs Python 3.12 and Chromium.

```bash
git clone https://github.com/Pawel123j/jira.git
cd jira
node -v
npm ci
npx vitest run src/App.filters.test.tsx
npm run dev
```

The focused test should report `2 passed` and exit with code 0. It checks that the search and status filters intersect, including a combination that returns no tasks. The dev server usually runs at [localhost:5173](http://localhost:5173).

| Command | Purpose |
| --- | --- |
| `npm run build` | Type-check and create the production bundle in `dist/` |
| `npm run preview` | Serve the built app locally |
| `npm run typecheck` | Check TypeScript with `tsc -b` |
| `npm run lint` | Run ESLint |
| `npm test` / `npm run test:watch` | Run Vitest once or in watch mode |
| `npm run security:check` | Run the dependency audit and verify the local patch |
| `npm run test:security` | Run offline regression tests for the audit checks |

## Tests and continuous integration

[CI](.github/workflows/ci.yml) runs lint, type checks, dependency checks, tests and a production build on pull requests and pushes to `main`. Vitest and React Testing Library use jsdom to test helpers, the store, sign-in, Kanban interactions, combined filters, subtask counts, comments, unsaved edits, imports, storage recovery, profile isolation and tab synchronization.

The [dependency check](scripts/security-gate.mjs) verifies the temporary `braces` parser patch even when the advisory feed returns no relevant finding. `npm ci` applies the patch with `patch-package` and stops on a mismatch. A raw audit may still list the patched package. The check rejects unexpected findings at any severity. See [the patch notes](SECURITY_PATCH.md) for the rationale and the current script for the enforced review date. The registry and advisory feed are external dependencies, so results can change between runs.

### Browser tests

After `npm ci` and `npm run build`, create an isolated Python environment. On macOS or Linux, run these commands from the repository root.

```bash
python -m venv .venv-e2e
source .venv-e2e/bin/activate
python -m pip install -r e2e/requirements.txt
python -m playwright install chromium
python -m pytest -q e2e
```

On Windows, activate the environment with `.venv-e2e\Scripts\Activate.ps1` in PowerShell. On Linux, installing browser dependencies may require `python -m playwright install --with-deps chromium`. To use an existing browser, set `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH`. Run the tests as an unprivileged user with Chromium's sandbox enabled.

The suite starts and stops its own server, uses fresh browser contexts and writes logs under the ignored `e2e/artifacts/` directory. These tests run locally without deploying the site.


## Deployment

The built app needs static hosting only. It has no application backend or database. The default configuration works at the domain root.

### GitHub Pages

As of 17 December 2026, GitHub Pages is disabled for this repository. Use the local demo above. To publish a copy, select **GitHub Actions** under **Settings → Pages** in the target repository. Without this setting the build can pass while the deploy job reports a 404. On a push to `main`, [pages.yml](.github/workflows/pages.yml) builds `dist/`, publishes it and runs the live smoke test.

The workflow sets `VITE_BASE` to `/<repository-name>/` so Vite generates asset URLs under the project prefix. Copying `index.html` to `404.html` lets the app load when a visitor refreshes a deep link. The [prefix test](e2e/test_pages_prefix.py) checks that the board loads with three columns on both the main route and a deep link. A build for `/` served under `/jira/` would look for assets at the wrong path.

To preview the Pages layout locally in a POSIX shell, set the same prefix for both commands.

```bash
VITE_BASE=/jira/ npm run build
VITE_BASE=/jira/ npm run preview
```

Open [localhost:4173/jira/](http://localhost:4173/jira/). Once a deployment is live, run `python e2e/published_smoke.py <deployed-url>` with the browser dependencies installed, replacing `<deployed-url>` with the site URL. This check uses the demo in a browser session.

### Vercel or Netlify

Set the build command to `npm run build` and the output directory to `dist`. Leave `VITE_BASE` unset when serving at the domain root.

## Architecture and source map

The original single JSX file grew into a modular React 18 application using TypeScript 5, Vite 8, Tailwind CSS 3, Vitest 5 and ESLint. The lockfile pins the dependencies installed by `npm ci`.

| Source | Responsibility |
| --- | --- |
| [main.tsx](src/main.tsx) and [App.tsx](src/App.tsx) | React entry point, demo sign-in, view selection, layout and event handlers |
| [types.ts](src/types.ts) and [seed.ts](src/data/seed.ts) | Domain types, sample team, options and initial data |
| [useJiraStore.ts](src/hooks/useJiraStore.ts) | A reducer manages tasks, comments and activity history. Persistence depends on a valid snapshot and writable storage. |
| [storage.ts](src/lib/storage.ts), [stateValidation.ts](src/lib/stateValidation.ts) and [exportImport.ts](src/lib/exportImport.ts) | Storage access, validation of legacy and imported data, and JSON backups |
| [lib](src/lib/) | Date formatting, badges, Polish labels, task ordering and story-point totals |
| [hooks](src/hooks/) | Theme, notifications and keyboard shortcuts. The theme hook toggles Tailwind's `dark` class on the document root. |
| [TaskForm.tsx](src/components/tasks/TaskForm.tsx) | Shared form for creating and editing tasks. The editor uses `key={task.id}` to reset when the selected task changes. |
| [components](src/components/) | Sign-in, navigation, task panels, comments, checklists, views and reusable controls |
| [test/setup.ts](src/test/setup.ts) | Vitest and DOM assertion setup |

## Recorded checks

These results describe earlier runs. For the latest status, see [GitHub Actions](https://github.com/Pawel123j/jira/actions).

- **JIRA-01** covered invalid field types, nested data, corrupt JSON, storage access failures, quota limits, preservation of the original across reloads, older tasks and warnings before sign-in. The recorded jsdom run passed 79 tests along with lint, type checks and the production build.
- **25 October 2026** — A clean install on Node 24.19.0 used Vite 8.3.5, Vitest/mocker 5.0.5, jsdom 30.1.3 and undici 8.12.3. The audit returned zero findings on that date. Local application tests, patch checks, lint, type checks and a production build passed. That run did not include Pages, browser tests or a new Actions run.
- **17 October 2026** — The recorded build passed 58 unit tests and two Chromium tests covering tasks, reloads, keyboard access and recovery. The dependency audit still reported tooling issues at that time.

## License

© 2026 Paweł Jankowicz. All rights reserved. Use, copying, modification or distribution of the code requires the author's written permission. See [LICENSE](LICENSE).
