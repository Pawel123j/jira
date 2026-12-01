import { fireEvent, render, screen, within } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { initialTasks } from "./data/seed";

// Contract: the list shows the intersection (logical AND) of every active
// filter. Seed tasks: 1 = HIGH / To do / Mila, 2 = CRITICAL / In progress /
// Adam+Mila, 3 = LOW / Done / Victor (soft deleted).
const listSection = () =>
  screen.getByRole("heading", { name: "Zadania" }).closest("section")!;

const visibleIds = () => {
  const cards = within(listSection())
    .getAllByRole("button")
    .filter((el) => el.hasAttribute("aria-pressed"));
  return initialTasks
    .filter((task) => cards.some((card) => card.textContent?.includes(task.title)))
    .map((task) => task.id);
};

const resultCount = () =>
  within(listSection()).getByText("Znaleziono:").querySelector("strong")!.textContent;

describe("App task filters", () => {
  beforeEach(() => {
    localStorage.setItem("mini-jira:auth", "true");
    localStorage.setItem("mini-jira:view", '"list"');
  });

  it("shows the intersection of search and status, not their union", () => {
    render(<App />);
    expect(visibleIds()).toEqual(["1", "2", "3"]);

    fireEvent.change(screen.getByLabelText("Szukaj zadań"), {
      target: { value: "mila" },
    });
    expect(visibleIds()).toEqual(["1", "2"]);

    fireEvent.change(screen.getByLabelText("Filtruj po statusie"), {
      target: { value: "In progress" },
    });
    // {1,2} ∩ {2} = {2}; a union would still show {1,2}.
    expect(visibleIds()).toEqual(["2"]);
    expect(resultCount()).toBe("1");
  });

  it("shows nothing when two individually non-empty filters are disjoint", () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText("Filtruj po statusie"), {
      target: { value: "In progress" },
    });
    expect(visibleIds()).toEqual(["2"]);

    fireEvent.change(screen.getByLabelText("Filtruj po priorytecie"), {
      target: { value: "HIGH" },
    });
    // {2} ∩ {1} = ∅
    expect(visibleIds()).toEqual([]);
    expect(resultCount()).toBe("0");
    expect(screen.getByText("Brak wyników")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Wyczyść filtry" }));
    expect(visibleIds()).toEqual(["1", "2", "3"]);
  });
});
