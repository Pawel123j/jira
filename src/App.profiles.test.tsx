import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App";
import { buildExport, parseImport } from "./lib/exportImport";

// Isolation boundary: one browser profile (origin + localStorage) = one demo
// workspace. Separate profiles never see each other's data; inside a profile
// logout/login and every open tab share the same workspace.
const SNAPSHOT = "mini-jira:snapshot";
const list = () => screen.getByRole("heading", { name: "Zadania" }).closest("section")!;
const titles = () =>
  within(list())
    .getAllByRole("button")
    .filter((el) => el.hasAttribute("aria-pressed"))
    .map((el) => el.querySelector(".font-semibold")?.textContent);
const login = (email = "pawel@demo.local") => {
  fireEvent.change(screen.getByLabelText("Email"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Hasło"), { target: { value: "demo1234" } });
  fireEvent.click(screen.getByRole("button", { name: /zaloguj/i }));
};
const createTask = (title: string) => {
  fireEvent.change(document.getElementById("create-title")!, { target: { value: title } });
  fireEvent.click(screen.getByRole("button", { name: "Dodaj task" }));
};
const SEED = ["Zrobić ekran logowania", "Dodać audit log dla tasków", "Oczyścić stare taski"];

describe("local demo profiles", () => {
  it("P1: a second browser profile does not see the first profile's data", () => {
    const view = render(<App />);
    login();
    createTask("Profil A zadanie");
    expect(titles()).toEqual(["Profil A zadanie", ...SEED]);
    const profileA = { ...localStorage };
    view.unmount();

    localStorage.clear(); // profile B: empty storage of its own
    const b = render(<App />);
    login();
    expect(titles()).toEqual(SEED);
    b.unmount();

    localStorage.clear();
    for (const [key, value] of Object.entries(profileA)) localStorage.setItem(key, value);
    render(<App />); // profile A stays signed in with its own data
    expect(titles()).toEqual(["Profil A zadanie", ...SEED]);
  });

  it("P2: logout and login in the same profile keep the data; another email is rejected", () => {
    render(<App />);
    login();
    createTask("Profil A zadanie");
    fireEvent.click(screen.getByRole("button", { name: "Wyloguj" }));
    login("inny@demo.local");
    expect(screen.getByText("Błędny email lub hasło.")).toBeInTheDocument();
    login();
    expect(titles()).toEqual(["Profil A zadanie", ...SEED]);
  });

  it("T: a change saved by another tab of the same profile is picked up, not overwritten", () => {
    render(<App />);
    login();
    // Another tab of this profile saves a new task.
    const current = parseImport(localStorage.getItem(SNAPSHOT)!)!;
    const other = buildExport(
      [{ ...current.tasks[0], id: "tab-1", title: "Karta 1 zadanie" }, ...current.tasks],
      { ...current.comments, "tab-1": [] },
      current.audit,
    );
    act(() => {
      localStorage.setItem(SNAPSHOT, JSON.stringify(other));
      window.dispatchEvent(new StorageEvent("storage", { key: SNAPSHOT, newValue: JSON.stringify(other) }));
    });
    expect(titles()).toEqual(["Karta 1 zadanie", ...SEED]);

    createTask("Karta 2 zadanie");
    const saved = parseImport(localStorage.getItem(SNAPSHOT)!)!;
    expect(saved.tasks.map((t) => t.title)).toEqual(["Karta 2 zadanie", "Karta 1 zadanie", ...SEED]);
  });

  it("T (boundary): an invalid snapshot from another tab is ignored", () => {
    render(<App />);
    login();
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: SNAPSHOT, newValue: "{broken" }));
      window.dispatchEvent(new StorageEvent("storage", { key: "mini-jira:theme", newValue: '"light"' }));
    });
    expect(titles()).toEqual(SEED);
  });
});

describe("tab sync in recovery mode", () => {
  it("a tab that could not read its storage ignores snapshots from other tabs", () => {
    localStorage.setItem("mini-jira:auth", "true");
    localStorage.setItem(SNAPSHOT, "{broken");
    render(<App />);
    expect(screen.getByText("Zmiany nie są zapisywane w przeglądarce.")).toBeInTheDocument();
    const other = buildExport([], {}, []);
    act(() => {
      window.dispatchEvent(new StorageEvent("storage", { key: SNAPSHOT, newValue: JSON.stringify(other) }));
    });
    expect(titles()).toEqual(SEED);
  });
});
