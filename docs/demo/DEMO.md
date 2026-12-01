# Pokaz Mini Jira — granice zaufania i scenariusz

Materiał do pokazu na żywo. Wszystkie dane są fikcyjne: zespół z `src/data/seed.ts`
(adresy `@demo.local`) i tablica z [`demo-board.json`](demo-board.json).
Test `src/App.demoSample.test.tsx` pilnuje, że próbka importuje się poprawnie
i wymienia tylko osoby z fikcyjnego zespołu.

## Granice zaufania

Mini Jira nie ma backendu. Logowanie i role są elementem interfejsu,
a **nie zdalną autoryzacją**: hasło demo jest w kodzie i na ekranie logowania,
a flagę `mini-jira:auth` może ustawić każdy, kto ma dostęp do przeglądarki.

| Element pokazu | Źródło danych | Gdzie zapisuje | Kto widzi |
|---|---|---|---|
| Logowanie | `demoCredentials` w `seed.ts` (w bundlu JS, pokazane na ekranie) | `localStorage` `mini-jira:auth` | każdy z dostępem do tego profilu przeglądarki |
| Tablica, lista, panel, komentarze, historia | dane demo z `seed.ts` albo zaimportowany plik | `localStorage` `mini-jira:snapshot` | ten profil przeglądarki i każdy skrypt z tego samego originu — na GitHub Pages origin `<użytkownik>.github.io` dzielą wszystkie strony projektów tego konta |
| Motyw, widok | wybór użytkownika | `mini-jira:theme`, `mini-jira:view` | jw. |
| Import | lokalny plik wskazany przez użytkownika | nic, dopóki podgląd nie zostanie potwierdzony („Zastąp dane”) | — |
| Eksport, kopia z ekranu błędu | bieżący stan / surowe klucze `mini-jira:*` | pobrany plik JSON na dysku | właściciel dysku i każdy, komu przekaże plik |
| Czcionka Inter | Google Fonts (`src/index.css`) | — | Google dostaje IP, przeglądarkę i adres strony przy każdym wczytaniu; to jedyne żądanie poza własnym originem |
| Logi | `console.error` przy błędzie renderowania (komunikat i stos komponentów, bez danych z `localStorage`); toasty z tytułami zadań tylko na ekranie | konsola przeglądarki | osoba przy komputerze |
| CI | syntetyczne dane testów | `e2e/artifacts/` (ignorowane przez git); artefakt `browser-logs` tylko przy błędzie testów | w publicznym repozytorium artefakty może pobrać każdy, kto ma do nich dostęp — zawierają wyłącznie dane testowe |

**Import cudzej tablicy** to wejście niezaufane: `parseImport` odrzuca nieznane
statusy i priorytety, zduplikowane lub „zatruwające” ID (`__proto__`),
komentarze do nieistniejących zadań i błędne daty. Tekst jest wyświetlany
wyłącznie jako tekst (bez `innerHTML`). Dodatkowe pola zadań są przenoszone
bez zmian, ale nigdzie nie wyświetlane. Rozmiar pliku nie jest ograniczony —
duży plik może zatrzymać kartę, a przekroczenie limitu `localStorage` zostawia
poprzednie dane bez zmian.

**Uszkodzone dane**: niepoprawny zapis nie jest nadpisywany przy starcie
(tryb pamięciowy z pobraniem oryginału); jeśli zapisany stan psuje widok,
ekran błędu daje kopię danych i — po potwierdzeniu — przywrócenie demo.

Minimalne uprawnienia do pokazu: przeglądarka z JavaScriptem i `localStorage`,
wybór pliku przy imporcie, zgoda na pobranie przy eksporcie. Bez kont, tokenów
i sieci poza wczytaniem strony (i czcionki). Do publikacji: workflow `pages.yml`
z `pages: write` i `id-token: write`; pozostałe workflow mają tylko
`contents: read`.

## Scenariusz pokazu (3 minuty)

Przygotowanie (przed pokazem, nie wlicza się do czasu):

```bash
npm ci
VITE_BASE=/jira/ npm run build
VITE_BASE=/jira/ npm run preview   # http://localhost:4173/jira/
```

Otwórz stronę w oknie prywatnym (czysty profil = dane demo).

| Czas | Krok | Co widać |
|---|---|---|
| 0:00 | **Problem**: „Chcę zobaczyć tylko pilne zadania, które są w toku”. Aplikacja działa pod `/jira/`, czyli tak jak na GitHub Pages. | ekran logowania pod `/jira/` |
| 0:20 | „Zaloguj się” (dane demo są na ekranie — to nie jest autoryzacja). | lista z 3 zadaniami demo |
| 0:35 | Sidebar → **Import** → `docs/demo/demo-board.json`. | podgląd: „Zadania: 4. Komentarze: 1. Podzadania: 2.” → „Zastąp dane” |
| 0:55 | Wejście: `TaskFilters` — status **In progress**. | 2 zadania |
| 1:05 | Priorytet **HIGH**. Zapytaj: „Ile zostanie — suma czy część wspólna?” | 1 zadanie: „Formularz zgłoszenia błędu”, `Znaleziono: 1` |
| 1:25 | Pokaż w kodzie `visibleTasks` w `App.tsx` (każdy filtr to `return false`) i test `src/App.filters.test.tsx`. | — |
| 1:45 | **Granica**: build pod prefiksem. `vite.config.ts` bierze `base` z `VITE_BASE`; bez tego `/assets/…` daje 404 i strona jest pusta. Dowód: `e2e/test_pages_prefix.py` w jobie *Browser regression* (G1–G3). | — |
| 2:20 | **Tablica** — te same filtry działają na Kanbanie. | 1 karta w „In progress” |
| 2:35 | **Pytanie o ograniczenie**: „Co zobaczy ktoś w innej przeglądarce?” → nic z tego: dane są lokalne, nie ma backendu ani współdzielenia; dwie karty jednego profilu synchronizują się przez zdarzenie `storage`. | — |
| 3:00 | Koniec. | — |

Próba automatyczna (Playwright, build `VITE_BASE=/jira/` w `vite preview`)
przechodzi kroki 0:00–2:20 bez błędów strony i ostrzeżeń konsoli;
czas na żywo zależy od tempa mówienia i nie był mierzony.
