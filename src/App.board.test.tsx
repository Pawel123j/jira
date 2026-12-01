import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import App from "./App";

// Contract: the board renders stored tasks only. Leaving the details panel
// without "Zapisz task" (switching to the board) cancels the edit: the board
// and the re-opened panel show the stored values. Seed task 1: "Zrobić ekran
// logowania", To do, due 2026-03-25 (overdue at the fixed clock below).
beforeEach(() => {
  vi.useFakeTimers({ toFake: ["Date"] });
  vi.setSystemTime(new Date("2026-04-01T12:00:00"));
  localStorage.setItem("mini-jira:auth", "true");
  localStorage.setItem("mini-jira:view", '"list"');
});
afterEach(() => vi.useRealTimers());

const list = () => screen.getByRole("heading", { name: "Zadania" }).closest("section")!;
const column = (status: string) =>
  screen.getByRole("heading", { name: status, level: 3 }).closest("div.rounded-3xl") as HTMLElement;
const columnTitles = (status: string) =>
  within(column(status))
    .queryAllByRole("button", { name: /^Przenieś „/ })
    .map((b) => /„(.*)”/.exec(b.getAttribute("aria-label")!)![1])
    .filter((t, i, all) => all.indexOf(t) === i);
const overdueBadge = (status: string) =>
  within(column(status)).queryByTitle("Zadania po terminie")?.textContent ?? null;

function editTask1() {
  fireEvent.click(within(list()).getByRole("button", { name: /Zrobić ekran logowania/ }));
  fireEvent.change(document.getElementById("edit-title")!, { target: { value: "Szkic" } });
  fireEvent.change(document.getElementById("edit-status")!, { target: { value: "Done" } });
}
const goTo = (tab: string) => fireEvent.click(screen.getByRole("button", { name: new RegExp(tab) }));

describe("board after cancelling an edit", () => {
  it("unsaved edit: board keeps the stored title, column and overdue badge", () => {
    render(<App />);
    editTask1();
    goTo("Tablica");
    expect(columnTitles("To do")).toEqual(["Zrobić ekran logowania"]);
    expect(overdueBadge("To do")).toBe("1 ⚠");
    expect(columnTitles("Done")).toEqual(["Oczyścić stare taski"]);
    expect(screen.queryByText("Szkic")).toBeNull();

    goTo("Lista");
    fireEvent.click(within(list()).getByRole("button", { name: /Zrobić ekran logowania/ }));
    expect((document.getElementById("edit-title") as HTMLInputElement).value).toBe("Zrobić ekran logowania");
    expect((document.getElementById("edit-status") as HTMLSelectElement).value).toBe("To do");
  });

  it("saved edit (control): board moves the task and drops the overdue badge", () => {
    render(<App />);
    editTask1();
    fireEvent.click(screen.getByRole("button", { name: "Zapisz task" }));
    goTo("Tablica");
    expect(columnTitles("To do")).toEqual([]);
    expect(overdueBadge("To do")).toBeNull();
    expect(columnTitles("Done")).toContain("Szkic");
  });
});
