import { createFileRoute, Link } from "@tanstack/react-router";
import { BookOpen, CalendarDays, CheckCircle2, ListTodo, TrendingUp } from "lucide-react";
import { percentage, useSlots, useSubjects, useTasks } from "@/lib/study-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Study Planner — Marks, Tasks & Timetable" },
      {
        name: "description",
        content:
          "Track subject-wise marks and percentage, manage your to-do list, and plan a weekly study timetable in one place.",
      },
      { property: "og:title", content: "Smart Study Planner — Marks, Tasks & Timetable" },
      {
        property: "og:description",
        content:
          "Track subject-wise marks and percentage, manage your to-do list, and plan a weekly study timetable in one place.",
      },
    ],
  }),
  component: Dashboard,
});

const modules = [
  {
    to: "/marks" as const,
    title: "Academic Marks",
    text: "Add subjects, record marks and see your percentage instantly.",
    icon: BookOpen,
    ring: "bg-primary/10 text-primary",
  },
  {
    to: "/tasks" as const,
    title: "To-Do List",
    text: "Keep track of assignments with due dates and priorities.",
    icon: ListTodo,
    ring: "bg-success/15 text-success",
  },
  {
    to: "/planner" as const,
    title: "Study Planner",
    text: "Build a weekly timetable of study slots, subjects and topics.",
    icon: CalendarDays,
    ring: "bg-warning/20 text-warning",
  },
];

function Dashboard() {
  const { items: subjects } = useSubjects();
  const { items: tasks } = useTasks();
  const { items: slots } = useSlots();

  const totalMax = subjects.reduce((a, s) => a + s.totalMarks, 0);
  const totalGot = subjects.reduce((a, s) => a + s.obtainedMarks, 0);
  const overall = totalMax > 0 ? (totalGot / totalMax) * 100 : 0;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const done = tasks.filter((t) => t.status === "Completed").length;

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-5 py-14">
          <p className="text-sm font-medium opacity-80">Welcome back</p>
          <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
            Smart Study Planner
          </h1>
          <p className="mt-3 max-w-xl text-base opacity-90">
            Your marks, your tasks and your weekly study schedule — all in one calm place.
          </p>
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-10 px-5 py-10">
        <section className="grid gap-4 sm:grid-cols-3">
          <Stat
            icon={TrendingUp}
            label="Overall percentage"
            value={subjects.length ? `${overall.toFixed(1)}%` : "—"}
            hint={`${subjects.length} subject${subjects.length === 1 ? "" : "s"}`}
            tone="bg-primary/10 text-primary"
          />
          <Stat
            icon={CheckCircle2}
            label="Pending tasks"
            value={String(pending)}
            hint={`${done} completed`}
            tone="bg-success/15 text-success"
          />
          <Stat
            icon={CalendarDays}
            label="Study slots"
            value={String(slots.length)}
            hint="this week"
            tone="bg-warning/20 text-warning"
          />
        </section>

        <section className="grid gap-4 sm:grid-cols-3">
          {modules.map((m) => (
            <Link
              key={m.to}
              to={m.to}
              className="group rounded-xl border border-border bg-card p-6 transition-all hover:-translate-y-0.5 hover:shadow-lg"
            >
              <span
                className={`inline-flex h-11 w-11 items-center justify-center rounded-lg ${m.ring}`}
              >
                <m.icon className="h-5 w-5" />
              </span>
              <h2 className="mt-4 text-lg font-semibold">{m.title}</h2>
              <p className="mt-1 text-sm text-muted-foreground">{m.text}</p>
              <span className="mt-4 inline-block text-sm font-medium text-primary">
                Open →
              </span>
            </Link>
          ))}
        </section>
      </main>
    </div>
  );
}

function Stat({
  icon: Icon,
  label,
  value,
  hint,
  tone,
}: {
  icon: typeof TrendingUp;
  label: string;
  value: string;
  hint: string;
  tone: string;
}) {
  return (
    <div className="rounded-xl border border-border bg-card p-5">
      <div className="flex items-center gap-3">
        <span className={`inline-flex h-9 w-9 items-center justify-center rounded-lg ${tone}`}>
          <Icon className="h-4 w-4" />
        </span>
        <p className="text-sm text-muted-foreground">{label}</p>
      </div>
      <p className="mt-3 text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}

export { percentage };
