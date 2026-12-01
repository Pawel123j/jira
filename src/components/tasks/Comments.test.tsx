import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { useJiraStore } from "../../hooks/useJiraStore";
import { Comments } from "./Comments";

// Same wiring as App.handleAddComment -> store.addComment for task "3"
// (seed: no comments), so the store's trimming is exercised too.
function Harness() {
  const store = useJiraStore();
  return (
    <Comments
      comments={store.comments["3"] ?? []}
      onAdd={(text) => Boolean(store.addComment("3", text))}
    />
  );
}

const textarea = () => screen.getByLabelText("Nowy komentarz") as HTMLTextAreaElement;
const addButton = () => screen.getByRole("button", { name: "Dodaj komentarz" });
const bodies = (container: HTMLElement) =>
  Array.from(container.querySelectorAll("p.whitespace-pre-wrap")).map((p) => p.textContent);

describe("Comments", () => {
  it("keeps inner spaces, trims only the outer whitespace", () => {
    const { container } = render(<Harness />);
    fireEvent.change(textarea(), { target: { value: "  Ala  ma   kota  " } });
    fireEvent.click(addButton());
    // Collapsing runs of spaces would give "Ala ma kota".
    expect(bodies(container)).toEqual(["Ala  ma   kota"]);
    expect(screen.getByText("(1)")).toBeInTheDocument();
    expect(textarea().value).toBe("");
  });

  it("keeps line breaks of a multi-line comment and renders them pre-wrapped", () => {
    const { container } = render(<Harness />);
    fireEvent.change(textarea(), { target: { value: "Linia 1\n  Linia 2\n\n" } });
    // Enter in the textarea is a newline, not a submit.
    fireEvent.keyDown(textarea(), { key: "Enter" });
    expect(screen.getByText("(0)")).toBeInTheDocument();
    fireEvent.click(addButton());
    // Joining lines would give "Linia 1 Linia 2"; inner indentation stays.
    expect(bodies(container)).toEqual(["Linia 1\n  Linia 2"]);
  });

  it("rejects a whitespace-only comment", () => {
    render(<Harness />);
    fireEvent.change(textarea(), { target: { value: "  \n\t " } });
    expect(addButton()).toBeDisabled();
    fireEvent.click(addButton());
    expect(screen.getByText("(0)")).toBeInTheDocument();
    expect(screen.getByText("Brak komentarzy. Dorzuć pierwszy.")).toBeInTheDocument();
  });
});
