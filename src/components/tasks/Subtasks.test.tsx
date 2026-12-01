import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { useJiraStore } from "../../hooks/useJiraStore";
import type { SubTask } from "../../types";
import { Subtasks } from "./Subtasks";

const subtasks: SubTask[] = [
  { id: "1", title: "Krok pierwszy", done: true },
  { id: "2", title: "Krok drugi", done: false },
];

describe("Subtasks", () => {
  it("shows the completion ratio", () => {
    render(
      <Subtasks
        subtasks={subtasks}
        onAdd={() => {}}
        onToggle={() => {}}
        onRemove={() => {}}
      />,
    );
    expect(screen.getByText("1/2")).toBeInTheDocument();
  });

  it("adds a subtask from the input", () => {
    const onAdd = vi.fn();
    render(
      <Subtasks
        subtasks={subtasks}
        onAdd={onAdd}
        onToggle={() => {}}
        onRemove={() => {}}
      />,
    );
    fireEvent.change(screen.getByLabelText("Nowe podzadanie"), {
      target: { value: "Nowy krok" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Dodaj" }));
    expect(onAdd).toHaveBeenCalledWith("Nowy krok");
  });

  it("toggles and removes a subtask", () => {
    const onToggle = vi.fn();
    const onRemove = vi.fn();
    render(
      <Subtasks
        subtasks={subtasks}
        onAdd={() => {}}
        onToggle={onToggle}
        onRemove={onRemove}
      />,
    );
    fireEvent.click(screen.getAllByRole("checkbox")[0]);
    expect(onToggle).toHaveBeenCalledWith("1");

    fireEvent.click(
      screen.getByRole("button", { name: /Usuń podzadanie .*Krok pierwszy/ }),
    );
    expect(onRemove).toHaveBeenCalledWith("1");
  });

  it("decrements the counter and progress bar when completion is undone", () => {
    // Real store wiring, as in TaskDetailsPanel: seed task "1" has 1/3 done.
    function Harness() {
      const store = useJiraStore();
      const task = store.tasks.find((t) => t.id === "1")!;
      return (
        <Subtasks
          subtasks={task.subtasks}
          onAdd={(title) => store.addSubtask(task.id, title)}
          onToggle={(subId) => store.toggleSubtask(task.id, subId)}
          onRemove={(subId) => store.removeSubtask(task.id, subId)}
        />
      );
    }
    const { container } = render(<Harness />);
    const bar = () => container.querySelector<HTMLElement>("[style]")!;
    expect(screen.getByText("1/3")).toBeInTheDocument();
    expect(bar().style.width).toBe("33%");

    fireEvent.click(
      screen.getByLabelText("Oznacz „Formularz email + hasło” jako niezrobione"),
    );
    expect(screen.getByText("0/3")).toBeInTheDocument();
    expect(screen.queryByText("1/3")).not.toBeInTheDocument();
    expect(bar().style.width).toBe("0%");
    expect(
      screen.getByLabelText("Oznacz „Formularz email + hasło” jako zrobione"),
    ).not.toBeChecked();

    // Boundary: complete everything, then undo one — 3/3 back to 2/3.
    fireEvent.click(screen.getByLabelText("Oznacz „Formularz email + hasło” jako zrobione"));
    fireEvent.click(screen.getByLabelText("Oznacz „Walidacja pól” jako zrobione"));
    fireEvent.click(screen.getByLabelText("Oznacz „Zapamiętywanie sesji” jako zrobione"));
    expect(screen.getByText("3/3")).toBeInTheDocument();
    expect(bar().style.width).toBe("100%");
    fireEvent.click(screen.getByLabelText("Oznacz „Walidacja pól” jako niezrobione"));
    expect(screen.getByText("2/3")).toBeInTheDocument();
    expect(bar().style.width).toBe("67%");
  });
});
