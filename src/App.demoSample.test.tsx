import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { beforeEach, describe, expect, it } from "vitest";
import App from "./App";
import { teamMembers } from "./data/seed";
import { parseImport } from "./lib/exportImport";

// docs/demo/demo-board.json is the synthetic board for the live demo.
// Trust boundary: an imported file is foreign input. It is validated by
// parseImport, shown in a preview, and rendered as text only.
const SAMPLE = readFileSync(resolve(process.cwd(), "docs/demo/demo-board.json"), "utf8");

const list = () => screen.getByRole("heading", { name: "Zadania" }).closest("section")!;
const titles = () =>
  within(list())
    .getAllByRole("button")
    .filter((el) => el.hasAttribute("aria-pressed"))
    .map((el) => el.querySelector(".font-semibold")?.textContent);

async function importFile(text: string) {
  const input = document.querySelector<HTMLInputElement>('input[type="file"]')!;
  const file = new File([text], "board.json", { type: "application/json" });
  await act(async () => {
    fireEvent.change(input, { target: { files: [file] } });
    await new Promise((resolve) => setTimeout(resolve, 20));
  });
}

beforeEach(() => {
  localStorage.setItem("mini-jira:auth", "true");
  localStorage.setItem("mini-jira:view", '"list"');
});

describe("synthetic demo sample", () => {
  it("is a valid import that names only the fictional demo team", () => {
    const payload = parseImport(SAMPLE);
    expect(payload?.tasks.map((t) => t.id)).toEqual(["demo-1", "demo-2", "demo-3", "demo-4"]);
    const team = new Set(teamMembers.map((m) => m.name));
    const people = [
      ...payload!.tasks.flatMap((t) => t.assignees),
      ...Object.values(payload!.comments).flat().map((c) => c.author),
    ];
    expect(people.every((name) => team.has(name))).toBe(true);
    expect(SAMPLE).not.toMatch(/@(?!demo\.local)[\w.-]+\.\w+/);
  });

  it("imports through the preview and shows the filter intersection", async () => {
    render(<App />);
    await importFile(SAMPLE);
    const preview = screen.getByRole("dialog", { name: "Podgląd importu" });
    expect(preview).toHaveTextContent("Zadania: 4. Komentarze: 1. Podzadania: 2.");
    fireEvent.click(within(preview).getByRole("button", { name: "Zastąp dane" }));
    expect(titles()).toHaveLength(4);

    fireEvent.change(screen.getByLabelText("Filtruj po statusie"), { target: { value: "In progress" } });
    fireEvent.change(screen.getByLabelText("Filtruj po priorytecie"), { target: { value: "HIGH" } });
    // In progress {demo-1, demo-3} ∩ HIGH {demo-1, demo-2} = {demo-1}
    expect(titles()).toEqual(["Formularz zgłoszenia błędu"]);
  });

  it("renders markup from a foreign board as text and rejects polluting ids", async () => {
    const hostile = JSON.parse(SAMPLE);
    hostile.tasks[0].title = '<img src=x onerror="window.__pwned=1">';
    render(<App />);
    await importFile(JSON.stringify(hostile));
    fireEvent.click(screen.getByRole("button", { name: "Zastąp dane" }));
    expect(titles()).toContain('<img src=x onerror="window.__pwned=1">');
    expect(list().querySelector("img")).toBeNull();
    expect((window as unknown as { __pwned?: number }).__pwned).toBeUndefined();

    const polluting = JSON.parse(SAMPLE);
    polluting.tasks[1].id = "__proto__";
    await importFile(JSON.stringify(polluting));
    expect(screen.queryByRole("dialog", { name: "Podgląd importu" })).toBeNull();
    expect(screen.getByText("Nieprawidłowy plik — import przerwany.")).toBeInTheDocument();
    expect(titles()).toHaveLength(4);
  });
});
