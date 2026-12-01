import { Component, type ErrorInfo, type ReactNode } from "react";

interface Props {
  children: ReactNode;
  /** Called by "Odśwież stronę"; defaults to a full page reload. */
  onReload?: () => void;
}

interface State {
  hasError: boolean;
  message: string;
  /** "Przywróć dane demo" was clicked and waits for confirmation. */
  confirmReset: boolean;
  /** Result of the last export/reset attempt, shown to the user. */
  notice: string;
}

const PREFIX = "mini-jira:";
/** Keys holding board data; settings such as auth, view and theme stay. */
const DATA_KEYS = ["snapshot", "tasks", "comments", "audit"].map((key) => PREFIX + key);

/** Raw copies of every app key, so a later import or manual fix can use them. */
function readAppStorage(): Record<string, string | null> {
  const raw: Record<string, string | null> = {};
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key?.startsWith(PREFIX)) raw[key] = window.localStorage.getItem(key);
  }
  return raw;
}

/**
 * Catches unexpected render/runtime errors and shows a friendly fallback
 * instead of a blank screen. When saved data itself breaks rendering, a
 * reload fails again, so the fallback also offers a raw data copy and,
 * after confirmation, a reset of the saved board to the demo data.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: "", confirmReset: false, notice: "" };

  static getDerivedStateFromError(error: Error): Partial<State> {
    return { hasError: true, message: error?.message };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("Nieobsłużony błąd UI:", error, info);
  }

  handleReload = () => {
    if (this.props.onReload) this.props.onReload();
    else window.location.reload();
  };

  handleDownload = () => {
    try {
      const json = JSON.stringify(readAppStorage(), null, 2);
      const url = URL.createObjectURL(new Blob([json], { type: "application/json" }));
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = "mini-jira-recovery.json";
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      URL.revokeObjectURL(url);
      this.setState({ notice: "Pobrano kopię danych (mini-jira-recovery.json)." });
    } catch {
      this.setState({ notice: "Nie udało się odczytać danych przeglądarki." });
    }
  };

  handleConfirmReset = () => {
    try {
      for (const key of DATA_KEYS) window.localStorage.removeItem(key);
    } catch {
      this.setState({ notice: "Nie udało się usunąć zapisu. Dane pozostały bez zmian." });
      return;
    }
    this.handleReload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    const secondary =
      "w-full rounded-2xl border border-slate-300 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800";

    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-100 p-6 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-2xl dark:border-slate-800 dark:bg-slate-900">
          <div className="text-3xl" aria-hidden="true">
            😵
          </div>
          <h1 className="mt-3 text-xl font-bold">Coś poszło nie tak</h1>
          <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
            Aplikacja napotkała nieoczekiwany błąd. Odśwież stronę, aby spróbować
            ponownie.
          </p>
          {this.state.message && (
            <p className="mt-3 break-words rounded-2xl bg-slate-100 p-3 text-left font-mono text-xs text-slate-600 dark:bg-slate-950/60 dark:text-slate-400">
              {this.state.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleReload}
            className="mt-5 w-full rounded-2xl bg-gradient-to-r from-blue-600 to-violet-600 px-4 py-3 font-bold text-white"
          >
            Odśwież stronę
          </button>

          <p className="mt-5 text-left text-sm text-slate-500 dark:text-slate-400">
            Jeśli błąd wraca po odświeżeniu, może go powodować zapisany stan tablicy.
            Najpierw pobierz kopię danych, potem możesz przywrócić dane demo.
          </p>
          <div className="mt-3 grid gap-2">
            <button type="button" onClick={this.handleDownload} className={secondary}>
              Pobierz kopię danych
            </button>
            {this.state.confirmReset ? (
              <div
                role="group"
                aria-label="Potwierdź przywrócenie danych demo"
                className="rounded-2xl border border-red-300 p-3 text-left text-sm dark:border-red-500/40"
              >
                <p>
                  Zapisane zadania, komentarze i historia w tej przeglądarce zostaną
                  zastąpione danymi demo. Tej operacji nie można cofnąć bez pobranej kopii.
                </p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => this.setState({ confirmReset: false })}
                    className={secondary}
                  >
                    Anuluj
                  </button>
                  <button
                    type="button"
                    onClick={this.handleConfirmReset}
                    className="w-full rounded-2xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
                  >
                    Usuń zapis i odśwież
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => this.setState({ confirmReset: true })}
                className={secondary}
              >
                Przywróć dane demo
              </button>
            )}
          </div>
          {this.state.notice && (
            <p role="status" className="mt-3 text-sm text-slate-600 dark:text-slate-300">
              {this.state.notice}
            </p>
          )}
        </div>
      </div>
    );
  }
}
