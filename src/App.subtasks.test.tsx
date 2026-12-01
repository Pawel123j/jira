import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";

// Undoing a subtask completion must lower both visible counters: the one in
// the details panel and the chip on the task card.
describe("App subtask counters", () => {
  beforeEach(() => {
    localStorage.setItem("mini-jira:auth", "true");
    localStorage.setItem("mini-jira:view", '"list"');
  });

  it("updates the panel and card counters after unchecking a subtask", () => {
    render(<App />);
    const list = screen.getByRole("heading", { name: "Zadania" }).closest("section")!;
    const card = within(list).getByRole("button", { name: /Zrobić ekran logowania/ });
    fireEvent.click(card);
    expect(within(card).getByTitle("Podzadania")).toHaveTextContent("☑ 1/3");
    expect(screen.getByText("1/3")).toBeInTheDocument();

    fireEvent.click(
      screen.getByLabelText("Oznacz „Formularz email + hasło” jako niezrobione"),
    );
    expect(screen.getByText("0/3")).toBeInTheDocument();
    expect(within(card).getByTitle("Podzadania")).toHaveTextContent("☑ 0/3");
    // Previously supported direction still works.
    fireEvent.click(
      screen.getByLabelText("Oznacz „Formularz email + hasło” jako zrobione"),
    );
    expect(within(card).getByTitle("Podzadania")).toHaveTextContent("☑ 1/3");
  });
});
