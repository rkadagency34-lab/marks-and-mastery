import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, PlusCircle } from "lucide-react";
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
import { DAYS, useSlots } from "@/lib/study-store";

export const Route = createFileRoute("/planner")({
  head: () => ({
    meta: [
      { title: "Weekly Study Planner — Smart Study Planner" },
      {
        name: "description",
        content:
          "Build a weekly study timetable with day, time slot, subject and topic, and review your whole week at a glance.",
      },
      { property: "og:title", content: "Weekly Study Planner — Smart Study Planner" },
      {
        property: "og:description",
        content: "Plan study slots for each day of the week with subjects and topics.",
      },
    ],
  }),
  component: PlannerPage,
});

const empty = { day: "Monday", timeSlot: "", subject: "", topic: "" };

function PlannerPage() {
  const { items, add, remove } = useSlots();
  const [form, setForm] = useState(empty);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim()) { toast.error("Subject cannot be empty"); return; }
    if (!form.timeSlot.trim()) { toast.error("Please enter a time slot"); return; }
    add({
      day: form.day,
      timeSlot: form.timeSlot.trim(),
      subject: form.subject.trim(),
      topic: form.topic.trim(),
    });
    setForm({ ...empty, day: form.day });
    toast.success("Study slot added");
  };

  return (
    <PageShell
      title="Study Planner"
      subtitle="Your weekly timetable"
      accent="warning"
    >
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-4"
      >
        <div className="space-y-1.5">
          <Label>Day</Label>
          <Select value={form.day} onValueChange={(v) => setForm({ ...form, day: v })}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {DAYS.map((d) => (
                <SelectItem key={d} value={d}>
                  {d}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label>Time slot</Label>
          <Input
            value={form.timeSlot}
            onChange={(e) => setForm({ ...form, timeSlot: e.target.value })}
            placeholder="6 - 8 PM"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Subject</Label>
          <Input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Operating Systems"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Topic</Label>
          <Input
            value={form.topic}
            onChange={(e) => setForm({ ...form, topic: e.target.value })}
            placeholder="Deadlocks"
          />
        </div>
        <div className="sm:col-span-4">
          <Button type="submit">
            <PlusCircle className="mr-1.5 h-4 w-4" /> Add study slot
          </Button>
        </div>
      </form>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {DAYS.map((day) => {
          const slots = items.filter((s) => s.day === day);
          return (
            <div key={day} className="rounded-xl border border-border bg-card p-4">
              <div className="flex items-center justify-between">
                <h2 className="font-semibold">{day}</h2>
                <span className="text-xs text-muted-foreground">
                  {slots.length} slot{slots.length === 1 ? "" : "s"}
                </span>
              </div>
              <div className="mt-3 space-y-2">
                {slots.length === 0 && (
                  <p className="text-sm text-muted-foreground">Free day</p>
                )}
                {slots.map((s) => (
                  <div
                    key={s.id}
                    className="flex items-start gap-2 rounded-lg border-l-4 border-l-warning bg-muted/50 p-3"
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-warning">{s.timeSlot}</p>
                      <p className="font-medium">{s.subject}</p>
                      {s.topic && (
                        <p className="text-sm text-muted-foreground">{s.topic}</p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        remove(s.id);
                        toast.success("Slot removed");
                      }}
                      aria-label={`Delete ${s.subject} slot`}
                      className="text-muted-foreground transition-colors hover:text-destructive"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
