# Mini Jira

**Polski** · [English](README.en.md)

Lekki menedżer zadań inspirowany Jirą — zbudowany w **React + TypeScript + Vite + Tailwind CSS**.
Aplikacja działa w całości po stronie przeglądarki, a stan jest zapisywany w `localStorage`.

**Demo:** <https://pawel123j.github.io/jira/> (logowanie `pawel@demo.local` / `demo1234`, dane fikcyjne) ·
**trzyminutowy scenariusz pokazu:** [docs/demo/DEMO.md](docs/demo/DEMO.md).
Po każdym wdrożeniu job `smoke` w `pages.yml` otwiera ten adres i sprawdza zasoby,
przeniesienie karty oraz zapis historii po odświeżeniu.

### Gdy zapis jest uszkodzony lub niedostępny

Zadania (także pola zagnieżdżone), komentarze i audit log są sprawdzane przed użyciem.
Niepoprawny JSON lub struktura danych nie uruchamia automatycznego resetu zapisów:
oryginalne wartości pozostają w przeglądarce, a aplikacja pokazuje stałe ostrzeżenie
i działa wyłącznie w pamięci karty. Odmowa dostępu lub brak miejsca również
zatrzymuje dalszy automatyczny zapis. Przed zamknięciem karty użyj przycisku
**Eksportuj bieżącą sesję** w ostrzeżeniu. Ten plik zawiera stan bieżącej sesji,
nie kopię uszkodzonego oryginału.

Przed ręczną naprawą użyj **Pobierz oryginalny zapis**, aby zachować surową kopię
klucza `mini-jira:snapshot` i starszych kluczy `mini-jira:tasks`,
`mini-jira:comments` oraz `mini-jira:audit`. Nie usuwaj ich bez kopii.
**Ponów zapis** wymaga potwierdzenia przed zastąpieniem uszkodzonego oryginału.
Po przywróceniu uprawnień możesz też importować wyeksportowaną sesję. Reset demo w trybie pamięciowym nie nadpisuje uszkodzonego
oryginału. Starsze zadania bez pól `points` i `subtasks` pozostają obsługiwane.

> Wcześniej projekt był pojedynczym plikiem `mini jira.jsx`, który nie dało się
> uruchomić. Został przebudowany na pełnoprawną, modularną aplikację.

## ✨ Funkcje

- **Logowanie demo** z walidacją (dane: `pawel@demo.local` / `demo1234`).
- **Trzy widoki** przełączane w pasku górnym:
  - **Lista** — filtry, lista zadań, formularz tworzenia i panel edycji.
  - **Tablica Kanban** — kolumny `To do / In progress / Done` z **przeciąganiem** (drag & drop) do zmiany statusu.
  - **Dashboard** — statystyki: liczba zadań, ukończone, po terminie, soft deleted, rozkład wg statusu i priorytetu oraz pasek postępu.
- **Zarządzanie zadaniami**: tworzenie, edycja, soft delete + przywracanie oraz **trwałe usuwanie z modalem potwierdzenia**, priorytety, terminy, przypisani, tagi.
- **Kanban z przeciąganiem**: zmiana statusu i **zmiana kolejności w obrębie kolumny**, na nagłówku kolumny licznik zadań, suma story points (`Σ`) i licznik zadań po terminie. Karty można też przenosić przyciskami z nazwą kolumny docelowej (dostępność klawiaturą i większe cele dotykowe).
- **Podzadania / checklisty** w zadaniu z paskiem postępu i licznikiem `done/total` widocznym także na kafelku.
- **Story points (estymaty)** — pole w formularzu, znacznik na kafelku oraz podsumowanie zrobione/łącznie na dashboardzie.
- **Komentarze** do zadań.
- **Audit log** — każda zmiana (utworzenie, edycja, zmiana statusu, delete/restore, trwałe usunięcie, komentarz, import) jest rejestrowana.
- **Filtrowanie na żywo** po tekście, statusie, priorytecie, widoczności usuniętych oraz **„Tylko moje”** (zadania przypisane do zalogowanego użytkownika) + **paginacja** („Pokaż więcej”).
- **Sortowanie listy** wg priorytetu, terminu, ostatniej zmiany lub tytułu (nie narusza ręcznej kolejności na tablicy Kanban).
- **Eksport / import danych** do pliku JSON (kopia zapasowa stanu). Import pokazuje liczbę zadań, komentarzy, podzadań i wpisów historii; anulowanie zachowuje bieżący stan. Potwierdzenie zastępuje dane dopiero po poprawnym, pojedynczym zapisie całego snapshotu. Brak miejsca lub uprawnień pozostawia poprzedni stan w pamięci i w zapisie.
- **Trwałość danych** — zadania, komentarze i audit log są zapisywane razem jako wersjonowany snapshot; motyw, widok i sesja mają osobne ustawienia w `localStorage`.
- **Odzyskiwanie danych** — niepoprawny zapis legacy nie nadpisuje się przy starcie; aplikacja pokazuje dane demo, udostępnia oryginał do pobrania i wymaga świadomego potwierdzenia przed zastąpieniem. Błąd zapisu utrzymuje zmiany w bieżącej karcie i pokazuje ponowienie.
- **Skróty klawiszowe**: `1` / `2` / `3` przełączają widoki, `/` ustawia fokus w wyszukiwarce, `?` otwiera okno z pomocą skrótów.
- **Motyw jasny/ciemny** (Tailwind `dark` mode).
- **Powiadomienia** jako stos toastów z auto-znikaniem.
- **Dostępność i UX**: etykiety formularzy, `aria-*`, focus ring, obsługa `prefers-reduced-motion`, responsywny layout (mobilny drawer menu), oznaczenia zadań po terminie.

## 🖼️ Zrzuty ekranu

Zrzuty pokazują działającą aplikację. Test E2E odświeża mobilny Kanban na buildzie
produkcyjnym; pozostałe ilustracje pochodzą z wcześniejszej wersji interfejsu.

### Tablica Kanban
![Tablica Kanban](docs/screenshots/kanban.png)

### Lista zadań
![Lista zadań](docs/screenshots/list-view.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard.png)

### Logowanie
![Ekran logowania](docs/screenshots/login.png)

### Pomoc skrótów klawiszowych
![Skróty klawiszowe](docs/screenshots/shortcuts.png)

### Motyw jasny
![Motyw jasny](docs/screenshots/light-mode.png)

### Widok mobilny
![Mobilna lista](docs/screenshots/mobile-list.png)
![Mobilny Kanban](docs/screenshots/mobile-kanban.png)

## 🚀 Uruchomienie

```bash
npm ci           # odtwarzalna instalacja zależności (Node.js 24.15+ w linii 24)
npm run dev      # serwer deweloperski (http://localhost:5173)
npm run build    # produkcyjny build do dist/
npm run preview  # podgląd builda produkcyjnego
npm run typecheck# sprawdzenie typów (tsc -b)
npm run lint     # ESLint
npm test         # testy jednostkowe (Vitest)
npm run test:security # regresja bramki także przy pustej odpowiedzi advisory
npm run test:watch # testy w trybie watch
```

### Pierwszy dowód z czystego checkoutu

Wymagane: **Node.js ≥ 24.15 < 25** (`engines` w `package.json`; workflow
używają `node-version: 24`) z dołączonym npm. Python 3.12 i Chromium są
potrzebne dopiero do testów w `e2e/`.

```bash
git clone https://github.com/Pawel123j/jira.git && cd jira
node -v                                  # v24.x
npm ci                                   # lockfile + patch-package (braces)
npx vitest run src/App.filters.test.tsx  # pierwszy dowód
```

Oczekiwany wynik: `Tests  2 passed (2)`, kod wyjścia 0. Test wpisuje w widoku
listy `mila` (zadania 1 i 2), wybiera status `In progress` (zadanie 2)
i sprawdza, że lista pokazuje część wspólną — tylko zadanie 2,
`Znaleziono: 1` — a przy rozłącznych filtrach `Znaleziono: 0`.

Na Node 22 `npm ci` tylko ostrzega `EBADENGINE`, a testy przechodzą;
nie jest to jednak wspierana konfiguracja. Kroki zależne od usług
zewnętrznych: `npm ci` (rejestr npm), `npm run security:check` (baza
advisory — wynik może się zmienić bez zmiany kodu), testy `e2e/` (pobranie
Chromium; Chromium z sandboxem nie startuje jako root) oraz wdrożenie Pages
(GitHub Actions i ustawienie repozytorium opisane w sekcji „Wdrożenie”).

## ✅ Testy i CI

- **Vitest + React Testing Library** (środowisko `jsdom`). Testy obejmują
  helpery (`format`, `sort`, `stats`, `exportImport`), store (`useJiraStore`)
  oraz komponenty (logowanie, Kanban, podzadania, filtry, w tym łączenie filtrów
  jako przecięcie w `App`, liczniki po cofnięciu podzadania, komentarze ze spacjami i wielowierszowe, tytuł w panelu po zmianie zadania, tablica po porzuceniu niezapisanej edycji, izolacja profili i synchronizacja kart, ekran błędu z kopią danych i przywróceniem demo, syntetyczna próbka i import cudzej tablicy) — łącznie 150 testów.
- **Error boundary** — nieoczekiwane błędy pokazują przyjazny ekran zamiast
  pustej strony. Jeśli błąd wraca po odświeżeniu (psuje go zapisany stan),
  ekran oferuje **Pobierz kopię danych** — plik `mini-jira-recovery.json`
  z surowymi wartościami wszystkich kluczy `mini-jira:*` (wartość
  `mini-jira:snapshot` ma format pliku eksportu) — oraz, po potwierdzeniu,
  **Przywróć dane demo**: usuwa zapisane zadania, komentarze i historię
  (`snapshot`, `tasks`, `comments`, `audit`), zostawia logowanie, widok
  i motyw, po czym odświeża stronę.
- **GitHub Actions** (`.github/workflows/ci.yml`) na każdy push i PR uruchamia
  kolejno: `lint → typecheck → audyt zależności → test → build`.
- Kontrola bezpieczeństwa CI kończy się błędem przy każdej nieusuniętej podatności, niezależnie od poziomu; jedyny wyjątek to dokładnie zweryfikowana, tymczasowa poprawka `braces` opisana poniżej.

## 🌐 Wdrożenie

Aplikacja jest w całości kliencka — nie ma backendu, bazy ani zmiennych
środowiskowych, więc wystarcza jej statyczny hosting.

### GitHub Pages (skonfigurowane)

`.github/workflows/pages.yml` buduje i publikuje `dist/` po każdym pushu
do `main`. Dwie rzeczy, które trzeba było w tym celu rozwiązać:

- **Ścieżka bazowa.** Pages serwuje projekt pod `/<nazwa-repo>/`, a nie
  w korzeniu domeny, więc bez ustawienia `base` wszystkie odwołania do
  plików z `dist/` kończyłyby się na 404. `vite.config.ts` bierze ją ze
  zmiennej `VITE_BASE`, a nie wpisuje na sztywno — dzięki temu ten sam kod
  działa też w korzeniu (Vercel, Netlify, `vite preview`).
- **Odświeżenie podstrony.** Pages nie umie przepisywać ścieżek, więc
  workflow kopiuje `index.html` na `404.html`. Bez tego wejście pod
  dowolny adres inny niż główny pokazywałoby stronę błędu GitHuba.

> **Wymaga jednorazowego kroku ręcznego:** w ustawieniach repozytorium
> (Settings → Pages) źródło trzeba przestawić na **GitHub Actions**.
> Tego nie da się zrobić z poziomu kodu.
> Bez tego job `deploy` kończy się błędem `Failed to create deployment (status: 404)
> … Ensure GitHub Pages has been enabled`, mimo że `build` przechodzi.

Po wdrożeniu job `smoke` uruchamia `e2e/published_smoke.py` na opublikowanym
adresie: strona i każdy zasób bez błędu HTTP i JS, logowanie demo, przeniesienie
karty z „To do” do „In progress”, odświeżenie, a potem ta sama karta w „In progress”,
wpis `TASK_STATUS_CHANGED` w zapisanej historii i „Zmieniono status” w „Ostatniej
aktywności”. Ręcznie: `python e2e/published_smoke.py https://pawel123j.github.io/jira/`.

Start pod prefiksem sprawdza `e2e/test_pages_prefix.py`: buduje z
`VITE_BASE=/jira/`, serwuje `dist/` jak Pages (tylko pod `/jira/`, braki
przez `404.html` ze statusem 404) i oczekuje tablicy z trzema kolumnami bez
błędów zasobów — także przy wejściu pod głęboki adres. Kontrolnie build dla `/`
podany pod `/jira/` zostaje pusty (`#root` bez dzieci, 404 dla `/assets/…`).
Lokalnie: `VITE_BASE=/jira/ npm run build`, potem `VITE_BASE=/jira/ npm run preview`
→ `http://localhost:4173/jira/` (`preview` też czyta `base`; bez zmiennej
JavaScript dostaje 404 i strona zostaje pusta).

### Vercel / Netlify

Bez żadnej konfiguracji: build `npm run build`, katalog `dist`. Zmiennej
`VITE_BASE` nie ustawiamy, bo tam aplikacja stoi w korzeniu.

## 🗂️ Struktura projektu

```
src/
  App.tsx                 # orkiestracja: auth, widoki, layout, handlery
  main.tsx                # punkt wejścia React
  index.css               # Tailwind + style bazowe
  types.ts                # wspólne typy domenowe
  data/seed.ts            # dane startowe, zespół, opcje, dane demo
  lib/
    badges.ts             # mapy klas Tailwind dla statusów/priorytetów
    format.ts             # formatowanie dat, isOverdue, makeId
    labels.ts             # polskie etykiety akcji i ról
    storage.ts            # bezpieczny wrapper na localStorage
    stateValidation.ts    # walidacja zapisów i importu, zgodność starszych zadań
    sort.ts               # sortowanie listy zadań
    stats.ts              # agregacja story points
    exportImport.ts       # budowanie/parsowanie/pobieranie JSON
  hooks/
    useJiraStore.ts       # reducer zadań/komentarzy/audit + persystencja
    useTheme.ts           # motyw + klasa `dark` na <html>
    useToast.ts           # stos powiadomień z auto-dismiss
    useKeyboardShortcuts.ts # globalne skróty klawiszowe
  test/setup.ts           # konfiguracja Vitest + jest-dom
  components/
    auth/LoginScreen.tsx
    layout/Sidebar.tsx, Topbar.tsx
    tasks/TaskForm.tsx, TaskCard.tsx, TaskFilters.tsx,
          CreateTaskPanel.tsx, TaskDetailsPanel.tsx, Comments.tsx, Subtasks.tsx
    views/ListView.tsx, KanbanBoard.tsx, Dashboard.tsx
    ui/Button.tsx, Badge.tsx, Chip.tsx, Field.tsx,
       EmptyState.tsx, Toast.tsx, ThemeToggle.tsx, ConfirmDialog.tsx
```

## 🧱 Architektura

- **Stan zadań** trzyma `useJiraStore` (oparty na `useReducer`). Każda mutacja
  jest czysta, automatycznie dopisuje wpis do audit logu i zapisuje stan do
  `localStorage`, jeśli odczytane dane są prawidłowe i zapis jest dostępny.
  Niepowodzenie uruchamia jawny tryb pamięciowy z możliwością eksportu sesji.
- **Motywowanie** opiera się na wariancie `dark:` Tailwinda — przełącznik dodaje/usuwa
  klasę `dark` na `<html>`, więc nie ma rozjazdu warunkowych klas w komponentach.
- **Formularze** (tworzenie/edycja) używają wspólnego `TaskForm`. Panel edycji
  resetuje się przez `key={task.id}`, więc zawsze startuje od aktualnego zadania.

## 📦 Stack

React 18 · TypeScript 5 · Vite 8 · Tailwind CSS 3 · Vitest 5 · ESLint

Środowisko lokalne i wszystkie workflow używają **Node.js 24** (co najmniej
24.15.0, zgodnie z wymaganiami jsdom). `npm ci` instaluje wersje z lockfile;
Vite/Vitest/jsdom są utrzymywane w dotychczasowych głównych wersjach.

## 📄 Licencja

Wszelkie prawa zastrzeżone. © 2026 Paweł Jankowicz. Bez pisemnej zgody autora nie wolno używać, kopiować, modyfikować ani rozpowszechniać kodu. Szczegóły: [LICENSE](LICENSE).

## Regresje zapisu — JIRA-01

`npm test`: **79 testów PASS**, w tym niepoprawne typy i zagnieżdżone pola,
komentarze/audit, uszkodzony JSON, zachowanie oryginału po edycji i ponownym
otwarciu, odmowa odczytu, quota/odmowa zapisu, zgodność starszych zadań,
prawidłowy zapis po odświeżeniu i widoczne ostrzeżenie przed logowaniem.
Lint, typecheck oraz build produkcyjny przechodzą. Te regresje wykonano w JSDOM;
nie zastępują pełnego browser E2E ani bramki bezpieczeństwa zależności.

## Zależności i odtworzenie instalacji — 2026-10-25

Świeże `npm ci` w osobnym katalogu przeszło z Node 24.19.0. Zależności:
Vite 8.3.5, Vitest/mocker 5.0.5, jsdom 30.1.3 i undici 8.12.3.
`npm audit` zwróciło 0 zgłoszeń w tej dacie; `security:check` dodatkowo
sprawdziło poprawkę i regresje `braces`. Osobny test `test:security` potwierdza,
że pusta odpowiedź bazy advisory nie przepuści brakującej poprawki.
79 testów aplikacji, test bramki, lint, typecheck i produkcyjny build przeszły.
Wynik jest lokalny: nie oznacza nowego wykonania GitHub Actions, wdrożenia Pages
ani browser E2E. Ostrzeżenia deprecation starszego ESLint i jego narzędzi
pozostają zadaniem utrzymaniowym; nie są maskowane przez wyłączenie audytu.

## Weryfikacja środowiska — 2026-10-17

`npm run lint`, `npm run typecheck`, `npm test` (58 testów) i `npm run build` przechodzą. Dwa testy Playwright w `e2e/` sprawdzają operacje na zadaniach, zapis po odświeżeniu, klawiaturę, dostępność oraz odzyskiwanie niepoprawnego zapisu; oba przechodzą w Chromium. Zrzut mobilnego Kanbana w README został ponownie zrobiony na bieżącym buildzie.

Logowanie oraz role w aplikacji lokalnej nie stanowią zabezpieczenia serwera. Dane pozostają w przeglądarce. Hosting publiczny i współpraca wielu użytkowników nie zostały zweryfikowane. Audyt npm nadal zgłasza zależności narzędziowe Tailwind/ESLint; aktualizacja samego lockfile nie usuwa wszystkich zgłoszeń.


### Testy przeglądarkowe

Po zainstalowaniu zależności aplikacji i zbudowaniu frontendu zgodnie z README / workflow `browser.yml` (lub jobem browser w `ci.yml`):

```bash
python -m venv .venv-e2e
# Aktywuj ten venv przed dalszymi poleceniami.
python -m pip install -r e2e/requirements.txt
python -m playwright install chromium
python -m pytest -q e2e
```

Na Linux może być potrzebne `python -m playwright install --with-deps chromium` z uprawnieniami administratora. Alternatywnie `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH` wskazuje istniejący Chromium. Testy uruchamiają i zatrzymują własny serwer, używają nowego kontekstu przeglądarki i zapisują logi w ignorowanym `e2e/artifacts/`. Chromium działa z włączonym sandboxem. Mini Jira nie ma backendu; testy nie uruchamiają wdrożenia.

## Weryfikacja danych

Bramka `npm run security:check` sprawdza pełny audyt, integralność poprawki parsera `braces` i regresje złośliwych wzorców **niezależnie od obecności zgłoszenia w bieżącej bazie advisory**. Surowy `npm audit` może nadal zgłaszać tę poprawioną lokalnie zależność; szczegóły i termin 2026-12-17 opisano w [SECURITY_PATCH.md](SECURITY_PATCH.md). `npm ci` stosuje patch automatycznie i przerywa pracę, jeśli nie pasuje.

Wartości logowania służą wyłącznie do wejścia do demonstracyjnego interfejsu. Nie ma serwerowej granicy uprawnień ani współdzielenia danych między użytkownikami. Granicą izolacji jest profil przeglądarki i adres aplikacji: inny profil, okno prywatne lub inna przeglądarka zaczyna od danych demo i nie widzi Twoich zmian. W obrębie jednego profilu wylogowanie nie czyści danych, a otwarte karty współdzielą jeden zapis — karta przejmuje poprawny snapshot zapisany w innej karcie zamiast go nadpisać. Karta w trybie pamięciowym (po błędzie odczytu lub zapisu) zachowuje własny stan. Pełna lista granic zaufania (źródło danych, miejsce zapisu i widoczność każdego elementu), syntetyczna tablica do importu i trzyminutowy scenariusz pokazu: [docs/demo/DEMO.md](docs/demo/DEMO.md). Zachowaj JSON jako kopię zapasową przed wyczyszczeniem danych przeglądarki.
