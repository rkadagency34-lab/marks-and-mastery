import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { CalendarClock, PlusCircle, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useExams } from "@/lib/study-store";

export const Route = createFileRoute("/exams")({
  head: () => ({
    meta: [
      { title: "Exam Timetable — Smart Study Planner" },
      {
        name: "description",
        content:
          "Track upcoming exams with date, time, room and syllabus, and see how many days are left for each paper.",
      },
      { property: "og:title", content: "Exam Timetable — Smart Study Planner" },
      {
        property: "og:description",
        content: "Keep every exam date, time, room and syllabus in one timetable.",
      },
    ],
  }),
  component: ExamsPage,
});

const empty = { subject: "", examDate: "", examTime: "", room: "", syllabus: "" };

function daysLeft(date: string) {
  if (!date) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(`${date}T00:00:00`);
  if (Number.isNaN(target.getTime())) return null;
  return Math.round((target.getTime() - today.getTime()) / 86400000);
}

function ExamsPage() {
  const { items, add, remove } = useExams();
  const [form, setForm] = useState(empty);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.subject.trim()) {
      toast.error("Subject cannot be empty");
      return;
    }
    if (!form.examDate) {
      toast.error("Please choose the exam date");
      return;
    }
    add({
      subject: form.subject.trim(),
      examDate: form.examDate,
      examTime: form.examTime.trim(),
      room: form.room.trim(),
      syllabus: form.syllabus.trim(),
    });
    setForm(empty);
    toast.success("Exam added");
  };

  const sorted = [...items].sort((a, b) => a.examDate.localeCompare(b.examDate));

  return (
    <PageShell title="Exam Timetable" subtitle="Every paper, counted down" accent="destructive">
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-4"
      >
        <div className="space-y-1.5">
          <Label>Subject</Label>
          <Input
            value={form.subject}
            onChange={(e) => setForm({ ...form, subject: e.target.value })}
            placeholder="Database Systems"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Exam date</Label>
          <Input
            type="date"
            value={form.examDate}
            onChange={(e) => setForm({ ...form, examDate: e.target.value })}
          />
        </div>
        <div className="space-y-1.5">
          <Label>Time</Label>
          <Input
            value={form.examTime}
            onChange={(e) => setForm({ ...form, examTime: e.target.value })}
            placeholder="10 AM - 1 PM"
          />
        </div>
        <div className="space-y-1.5">
          <Label>Room / Hall</Label>
          <Input
            value={form.room}
            onChange={(e) => setForm({ ...form, room: e.target.value })}
            placeholder="Block C - 204"
          />
        </div>
        <div className="space-y-1.5 sm:col-span-4">
          <Label>Syllabus (optional)</Label>
          <Input
            value={form.syllabus}
            onChange={(e) => setForm({ ...form, syllabus: e.target.value })}
            placeholder="Units 1 to 4, normalization and transactions"
          />
        </div>
        <div className="sm:col-span-4">
          <Button type="submit">
            <PlusCircle className="mr-1.5 h-4 w-4" /> Add exam
          </Button>
        </div>
      </form>

      <div className="space-y-3">
        {sorted.length === 0 && (
          <p className="rounded-xl border border-dashed border-border py-12 text-center text-muted-foreground">
            No exams added yet. Add your first paper above.
          </p>
        )}
        {sorted.map((x) => {
          const d = daysLeft(x.examDate);
          const tone =
            d === null
              ? "bg-secondary text-secondary-foreground"
              : d < 0
                ? "bg-muted text-muted-foreground"
                : d <= 3
                  ? "bg-destructive/10 text-destructive"
                  : d <= 10
                    ? "bg-warning/20 text-warning"
                    : "bg-success/15 text-success";
          return (
            <div
              key={x.id}
              className="flex flex-wrap items-center gap-3 rounded-xl border border-border border-l-4 border-l-destructive bg-card p-4"
            >
              <CalendarClock className="h-5 w-5 text-destructive" />
              <div className="min-w-0 flex-1">
                <p className="font-medium">{x.subject}</p>
                <p className="text-sm text-muted-foreground">
                  {x.examDate}
                  {x.examTime ? ` • ${x.examTime}` : ""}
                  {x.room ? ` • ${x.room}` : ""}
                </p>
                {x.syllabus && (
                  <p className="mt-1 text-sm text-muted-foreground">{x.syllabus}</p>
                )}
              </div>
              <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
                {d === null ? "—" : d < 0 ? "Done" : d === 0 ? "Today" : `${d} days left`}
              </span>
              <Button
                variant="ghost"
                size="icon"
                aria-label={`Delete ${x.subject} exam`}
                onClick={() => {
                  remove(x.id);
                  toast.success("Exam removed");
                }}
              >
                <Trash2 className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          );
        })}
      </div>
    </PageShell>
  );
}
