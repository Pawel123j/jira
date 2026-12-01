import { fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorBoundary } from "./ErrorBoundary";

// Contract: a render error anywhere below the boundary replaces the view with
// the fallback (message + "Odśwież stronę"); the button reloads the page and
// a fresh mount renders the children again. Storage is never touched.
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
});
