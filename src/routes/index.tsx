import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarClock,
  CalendarDays,
  CheckCircle2,
  Clock,
  ListTodo,
  TrendingUp,
} from "lucide-react";
import logo from "@/assets/logo.png";
import { AktuUpdatesBanner } from "@/components/AktuUpdates";
import { ProfileBadge } from "@/components/ProfileBadge";
import { ThemeToggle } from "@/components/ThemeProvider";
import { useExams, useProfiles, useSlots, useSubjects, useTasks } from "@/lib/study-store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Smart Study Planner — Marks, Tasks & Timetable" },
      {
        name: "description",
        content:
          "Track subject-wise marks and percentage, manage your to-do list, plan a weekly timetable and count down to every exam.",
      },
      { property: "og:title", content: "Smart Study Planner — Marks, Tasks & Timetable" },
      {
        property: "og:description",
        content:
          "Track subject-wise marks and percentage, manage your to-do list, plan a weekly timetable and count down to every exam.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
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
  {
    to: "/exams" as const,
    title: "Exam Timetable",
    text: "Track exam dates, rooms and how many days are left.",
    icon: CalendarClock,
    ring: "bg-destructive/10 text-destructive",
  },
];

function LiveClock() {
  const [now, setNow] = useState<Date | null>(null);

  useEffect(() => {
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);

  return (
      <div className="rounded-xl bg-primary-foreground/10 px-5 py-4 text-center backdrop-blur">
      <div className="flex items-center justify-center gap-2 text-xs font-medium opacity-80">
        <Clock className="h-4 w-4" /> Right now
      </div>
      <p className="mt-1 text-3xl font-bold tabular-nums tracking-tight">
        {now
          ? now.toLocaleTimeString(undefined, {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })
          : "--:--:--"}
      </p>
      <p className="text-xs opacity-80">
        {now
          ? now.toLocaleDateString(undefined, {
              weekday: "long",
              day: "numeric",
              month: "long",
              year: "numeric",
            })
          : ""}
      </p>
    </div>
  );
}

function Dashboard() {
  const { active } = useProfiles();
  const { items: subjects } = useSubjects();
  const { items: tasks } = useTasks();
  const { items: slots } = useSlots();
  const { items: exams } = useExams();

  const totalMax = subjects.reduce((a, s) => a + s.totalMarks, 0);
  const totalGot = subjects.reduce((a, s) => a + s.obtainedMarks, 0);
  const overall = totalMax > 0 ? (totalGot / totalMax) * 100 : 0;
  const pending = tasks.filter((t) => t.status === "Pending").length;
  const done = tasks.filter((t) => t.status === "Completed").length;

  const today = new Date().toISOString().slice(0, 10);
  const upcoming = exams
    .filter((e) => e.examDate >= today)
    .sort((a, b) => a.examDate.localeCompare(b.examDate))[0];

  return (
    <div className="min-h-screen bg-background">
      <div className="bg-primary text-primary-foreground">
        <div className="mx-auto max-w-5xl px-5 py-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <img
                src={logo}
                alt="Smart Study Planner logo"
                className="h-11 w-11 rounded-xl bg-primary-foreground/90 p-1"
              />
              <span className="text-lg font-bold tracking-tight">Smart Study Planner</span>
            </div>
            <div className="flex items-center gap-2">
              <ThemeToggle className="text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground" />
              <div className="rounded-full bg-primary-foreground/10 p-1 text-primary-foreground">
                <ProfileBadge />
              </div>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap items-end justify-between gap-6 pb-10">
            <div>
              <p className="text-sm font-medium opacity-80">Welcome back</p>
              <h1 className="mt-2 text-4xl font-bold tracking-tight sm:text-5xl">
                {active?.name ?? "Student"}
              </h1>
              <p className="mt-3 max-w-xl text-base opacity-90">
                {active?.course ? `${active.course} — ` : ""}your marks, tasks, timetable and
                exams in one calm place.
              </p>
            </div>
            <LiveClock />
          </div>
        </div>
      </div>

      <main className="mx-auto max-w-5xl space-y-8 px-5 py-10">
        <AktuUpdatesBanner />
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
          <Stat
            icon={CalendarClock}
            label="Next exam"
            value={upcoming ? upcoming.subject : "—"}
            hint={upcoming ? upcoming.examDate : `${exams.length} exams saved`}
            tone="bg-destructive/10 text-destructive"
          />
        </section>

        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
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
      <p className="mt-3 truncate text-3xl font-bold tracking-tight">{value}</p>
      <p className="text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
