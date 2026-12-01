import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

// Contract: a render error anywhere below the boundary replaces the view with
// the fallback (message + "Odśwież stronę"); the button reloads the page and
// a fresh mount renders the children again. Storage is only touched by the
// explicit, confirmed "Przywróć dane demo".
function Bomb({ explode }: { explode: boolean }) {
  if (explode) throw new Error("Kontrolowany błąd testowy");
  return <p>Widok działa</p>;
}

let consoleError: ReturnType<typeof vi.spyOn>;
beforeEach(() => {
  consoleError = vi.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => consoleError.mockRestore());

describe("ErrorBoundary", () => {
  it("E1: a render error shows the fallback instead of a blank page, data untouched", () => {
    localStorage.setItem("mini-jira:snapshot", '{"version":1}');
    const reload = vi.fn();
    const { container } = render(
      <ErrorBoundary onReload={reload}>
        <Bomb explode />
      </ErrorBoundary>,
    );
    expect(screen.getByRole("heading", { name: "Coś poszło nie tak" })).toBeInTheDocument();
    expect(screen.getByText("Kontrolowany błąd testowy")).toBeInTheDocument();
    expect(screen.queryByText("Widok działa")).toBeNull();
    expect(container).not.toBeEmptyDOMElement();
    expect(consoleError).toHaveBeenCalledWith(
      "Nieobsłużony błąd UI:",
      expect.objectContaining({ message: "Kontrolowany błąd testowy" }),
      expect.anything(),
    );

    fireEvent.click(screen.getByRole("button", { name: "Odśwież stronę" }));
    expect(reload).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem("mini-jira:snapshot")).toBe('{"version":1}');
  });

  it("E2: after the reload (fresh mount) without the faulty input the view is back", () => {
    const first = render(
      <ErrorBoundary onReload={() => {}}>
        <Bomb explode />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Coś poszło nie tak")).toBeInTheDocument();
    first.unmount();
    render(
      <ErrorBoundary onReload={() => {}}>
        <Bomb explode={false} />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Widok działa")).toBeInTheDocument();
    expect(screen.queryByText("Coś poszło nie tak")).toBeNull();
  });

  it("E3 (boundary): a thrown non-Error shows the fallback without a message box", () => {
    function Thrower(): never {
      throw "tekst";
    }
    const { container } = render(
      <ErrorBoundary onReload={() => {}}>
        <Thrower />
      </ErrorBoundary>,
    );
    expect(screen.getByText("Coś poszło nie tak")).toBeInTheDocument();
    expect(container.querySelector("p.font-mono")).toBeNull();
  });

  describe("recovery from persisted bad data", () => {
    // Saved data that keeps crashing every render: a reload alone cannot help.
    const BAD = '{"version":1,"tasks":[{"id":"x","title":"BOOM"}]}';
    function DataBomb() {
      if (localStorage.getItem("mini-jira:snapshot")?.includes("BOOM")) {
        throw new Error("Zapisany stan psuje widok");
      }
      return <p>Widok działa</p>;
    }
    const seedStorage = () => {
      localStorage.setItem("mini-jira:snapshot", BAD);
      localStorage.setItem("mini-jira:tasks", "[]");
      localStorage.setItem("mini-jira:auth", "true");
      localStorage.setItem("mini-jira:theme", '"dark"');
      localStorage.setItem("inna-aplikacja", "nie-ruszac");
    };

    it("downloads a raw copy of every app key without changing storage", async () => {
      seedStorage();
      let blob: Blob | undefined;
      const createObjectURL = vi.fn((b: Blob) => {
        blob = b;
        return "blob:kopia";
      });
      const revokeObjectURL = vi.fn();
      vi.stubGlobal("URL", { ...URL, createObjectURL, revokeObjectURL });
      const click = vi.spyOn(HTMLAnchorElement.prototype, "click").mockImplementation(() => {});
      try {
        render(
          <ErrorBoundary onReload={() => {}}>
            <DataBomb />
          </ErrorBoundary>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Pobierz kopię danych" }));
        expect(click).toHaveBeenCalledTimes(1);
        expect((click.mock.instances[0] as unknown as HTMLAnchorElement).download).toBe("mini-jira-recovery.json");
        expect(JSON.parse(await blob!.text())).toEqual({
          "mini-jira:snapshot": BAD,
          "mini-jira:tasks": "[]",
          "mini-jira:auth": "true",
          "mini-jira:theme": '"dark"',
        });
        expect(revokeObjectURL).toHaveBeenCalledWith("blob:kopia");
        expect(screen.getByRole("status")).toHaveTextContent("Pobrano kopię danych");
        expect(localStorage.getItem("mini-jira:snapshot")).toBe(BAD);
      } finally {
        click.mockRestore();
        vi.unstubAllGlobals();
      }
    });

    it("resets to demo data only after confirmation, keeping settings and other apps", () => {
      seedStorage();
      const reload = vi.fn();
      const first = render(
        <ErrorBoundary onReload={reload}>
          <DataBomb />
        </ErrorBoundary>,
      );
      // A plain reload does not help: the saved state crashes again.
      fireEvent.click(screen.getByRole("button", { name: "Odśwież stronę" }));
      expect(localStorage.getItem("mini-jira:snapshot")).toBe(BAD);

      fireEvent.click(screen.getByRole("button", { name: "Przywróć dane demo" }));
      expect(localStorage.getItem("mini-jira:snapshot")).toBe(BAD);
      fireEvent.click(screen.getByRole("button", { name: "Anuluj" }));
      expect(localStorage.getItem("mini-jira:snapshot")).toBe(BAD);
      expect(reload).toHaveBeenCalledTimes(1);

      fireEvent.click(screen.getByRole("button", { name: "Przywróć dane demo" }));
      fireEvent.click(screen.getByRole("button", { name: "Usuń zapis i odśwież" }));
      expect(reload).toHaveBeenCalledTimes(2);
      expect(localStorage.getItem("mini-jira:snapshot")).toBeNull();
      expect(localStorage.getItem("mini-jira:tasks")).toBeNull();
      expect(localStorage.getItem("mini-jira:auth")).toBe("true");
      expect(localStorage.getItem("mini-jira:theme")).toBe('"dark"');
      expect(localStorage.getItem("inna-aplikacja")).toBe("nie-ruszac");

      // After the reload the view comes back.
      first.unmount();
      render(
        <ErrorBoundary onReload={reload}>
          <DataBomb />
        </ErrorBoundary>,
      );
      expect(screen.getByText("Widok działa")).toBeInTheDocument();
    });

    it("keeps the saved data and says so when storage cannot be changed", () => {
      seedStorage();
      const reload = vi.fn();
      const remove = vi.spyOn(Storage.prototype, "removeItem").mockImplementation(() => {
        throw new DOMException("blocked", "SecurityError");
      });
      try {
        render(
          <ErrorBoundary onReload={reload}>
            <DataBomb />
          </ErrorBoundary>,
        );
        fireEvent.click(screen.getByRole("button", { name: "Przywróć dane demo" }));
        fireEvent.click(screen.getByRole("button", { name: "Usuń zapis i odśwież" }));
        expect(reload).not.toHaveBeenCalled();
        expect(screen.getByRole("status")).toHaveTextContent("Nie udało się usunąć zapisu");
        expect(localStorage.getItem("mini-jira:snapshot")).toBe(BAD);
      } finally {
        remove.mockRestore();
      }
    });
  });
});
