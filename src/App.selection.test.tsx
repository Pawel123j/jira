import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

beforeEach(() => {
  localStorage.setItem("mini-jira:auth", "true");
  localStorage.setItem("mini-jira:view", '"list"');
});
const list = () => screen.getByRole("heading", { name: "Zadania" }).closest("section")!;
const card = (re: RegExp) => within(list()).getByRole("button", { name: re });
const titleInput = () => document.getElementById("edit-title") as HTMLInputElement;

describe("details panel title follows the selected task id", () => {
  it("E1: switching tasks drops the unsaved draft and shows the new task's title", () => {
    render(<App />);
    fireEvent.click(card(/Zrobić ekran logowania/));
    expect(titleInput().value).toBe("Zrobić ekran logowania");
    fireEvent.change(titleInput(), { target: { value: "Szkic A" } });
    fireEvent.click(card(/Dodać audit log/));
    expect(titleInput().value).toBe("Dodać audit log dla tasków");
    fireEvent.click(card(/Zrobić ekran logowania/));
    expect(titleInput().value).toBe("Zrobić ekran logowania");
  });

  it("E2: saving after a switch writes only to the newly selected id", () => {
    render(<App />);
    fireEvent.click(card(/Zrobić ekran logowania/));
    fireEvent.change(titleInput(), { target: { value: "Szkic A" } });
    fireEvent.click(card(/Dodać audit log/));
    fireEvent.change(titleInput(), { target: { value: "  Audit v2  " } });
    fireEvent.click(screen.getByRole("button", { name: "Zapisz task" }));
    expect(card(/Audit v2/)).toHaveAttribute("aria-pressed", "true");
    expect(card(/Zrobić ekran logowania/)).toHaveAttribute("aria-pressed", "false");
    expect(within(list()).queryByText("Szkic A")).toBeNull();
    expect(titleInput().value).toBe("  Audit v2  ");
  });
});
