import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, Undo2, Check, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTasks, type Task } from "@/lib/study-store";

export const Route = createFileRoute("/tasks")({
  head: () => ({
    meta: [
      { title: "To-Do List — Smart Study Planner" },
      {
        name: "description",
        content:
          "Add study tasks with due dates and priorities, mark them completed and keep assignments on schedule.",
      },
      { property: "og:title", content: "To-Do List — Smart Study Planner" },
      {
        property: "og:description",
        content: "Track assignments and study tasks by due date and priority.",
      },
    ],
  }),
  component: TasksPage,
});

const empty = {
  title: "",
  description: "",
  dueDate: "",
  priority: "Medium" as Task["priority"],
};

const priorityTone: Record<Task["priority"], string> = {
  High: "bg-destructive/10 text-destructive",
  Medium: "bg-warning/20 text-warning",
  Low: "bg-success/15 text-success",
};

function TasksPage() {
  const { items, add, remove, update } = useTasks();
  const [form, setForm] = useState(empty);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title.trim()) { toast.error("Task title cannot be empty"); return; }
    add({ ...form, title: form.title.trim(), status: "Pending" });
    setForm(empty);
    toast.success("Task added");
  };

  const sorted = [...items].sort((a, b) =>
    a.status === b.status ? 0 : a.status === "Pending" ? -1 : 1,
  );

  return (
    <PageShell title="To-Do List" subtitle="Stay on top of every deadline" accent="success">
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-4"
      >
        <div className="space-y-1.5 sm:col-span-2">
          <Label>Task title</Label>
          <Input
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            placeholder="Finish DBMS assignment"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Due date</Label>
          <Input
            type="date"
            value={form.dueDate}
            onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Priority</Label>
          <Select
            value={form.priority}
            onValueChange={(v) => setForm({ ...form, priority: v as Task["priority"] })}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="High">High</SelectItem>
              <SelectItem value="Medium">Medium</SelectItem>
              <SelectItem value="Low">Low</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5 sm:col-span-4">
          <Label>Details (optional)</Label>
          <Input
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            placeholder="Chapters 4 and 5, submit online"
          />
        </div>
        <div className="sm:col-span-4">
          <Button type="submit">
            <PlusCircle className="mr-1.5 h-4 w-4" /> Add task
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        {sorted.length === 0 && (
          <p className="rounded-xl border border-dashed border-border py-12 text-center text-muted-foreground">
            No tasks yet. Add one above to get started.
          </p>
        )}
        {sorted.map((t) => (
          <div
            key={t.id}
            className="flex flex-wrap items-center gap-3 rounded-xl border border-border bg-card p-4"
          >
            <div className="min-w-0 flex-1">
              <p
                className={`font-medium ${t.status === "Completed" ? "text-muted-foreground line-through" : ""}`}
              >
                {t.title}
              </p>
              {t.description && (
                <p className="text-sm text-muted-foreground">{t.description}</p>
              )}
              <p className="mt-1 text-xs text-muted-foreground">
                {t.dueDate ? `Due ${t.dueDate}` : "No due date"}
              </p>
            </div>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${priorityTone[t.priority]}`}
            >
              {t.priority}
            </span>
            <span
              className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                t.status === "Completed"
                  ? "bg-success/15 text-success"
                  : "bg-secondary text-secondary-foreground"
              }`}
            >
              {t.status}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() =>
                update(t.id, {
                  status: t.status === "Completed" ? "Pending" : "Completed",
                })
              }
            >
              {t.status === "Completed" ? (
                <>
                  <Undo2 className="mr-1.5 h-4 w-4" /> Reopen
                </>
              ) : (
                <>
                  <Check className="mr-1.5 h-4 w-4" /> Complete
                </>
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              aria-label={`Delete ${t.title}`}
              onClick={() => {
                remove(t.id);
                toast.success("Task deleted");
              }}
            >
              <Trash2 className="h-4 w-4 text-destructive" />
            </Button>
          </div>
        ))}
      </div>
    </PageShell>
  );
}
