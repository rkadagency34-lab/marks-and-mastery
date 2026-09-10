import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Trash2, PlusCircle } from "lucide-react";
import { toast } from "sonner";
import { PageShell } from "@/components/PageShell";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { percentage, useSubjects } from "@/lib/study-store";

export const Route = createFileRoute("/marks")({
  head: () => ({
    meta: [
      { title: "Academic Marks Tracker — Smart Study Planner" },
      {
        name: "description",
        content:
          "Add subjects with total and obtained marks, see percentages calculated automatically and review every semester.",
      },
      { property: "og:title", content: "Academic Marks Tracker — Smart Study Planner" },
      {
        property: "og:description",
        content: "Record subject marks and track your percentage semester by semester.",
      },
    ],
  }),
  component: MarksPage,
});

const empty = { subjectName: "", totalMarks: "", obtainedMarks: "", semester: "" };

function MarksPage() {
  const { items, add, remove } = useSubjects();
  const [form, setForm] = useState(empty);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const total = Number(form.totalMarks);
    const got = Number(form.obtainedMarks);
    if (!form.subjectName.trim()) { toast.error("Subject name cannot be empty"); return; }
    if (!(total > 0)) { toast.error("Total marks must be greater than zero"); return; }
    if (got < 0 || got > total) { toast.error("Obtained marks cannot exceed total marks"); return; }
    add({
      subjectName: form.subjectName.trim(),
      totalMarks: total,
      obtainedMarks: got,
      semester: form.semester.trim() || "—",
    });
    setForm(empty);
    toast.success("Subject added");
  };

  const totalMax = items.reduce((a, s) => a + s.totalMarks, 0);
  const totalGot = items.reduce((a, s) => a + s.obtainedMarks, 0);

  return (
    <PageShell
      title="Academic Marks"
      subtitle="Percentage is calculated for you"
      accent="primary"
    >
      <form
        onSubmit={submit}
        className="grid gap-4 rounded-xl border border-border bg-card p-5 sm:grid-cols-5"
      >
        <Field label="Subject name" className="sm:col-span-2">
          <Input
            value={form.subjectName}
            onChange={(e) => setForm({ ...form, subjectName: e.target.value })}
            placeholder="Data Structures"
          />
        </Field>
        <Field label="Total marks">
          <Input
            type="number"
            value={form.totalMarks}
            onChange={(e) => setForm({ ...form, totalMarks: e.target.value })}
            placeholder="100"
          />
        </Field>
        <Field label="Obtained marks">
          <Input
            type="number"
            value={form.obtainedMarks}
            onChange={(e) => setForm({ ...form, obtainedMarks: e.target.value })}
            placeholder="82"
          />
        </Field>
        <Field label="Semester">
          <Input
            value={form.semester}
            onChange={(e) => setForm({ ...form, semester: e.target.value })}
            placeholder="Sem 3"
          />
        </Field>
        <div className="sm:col-span-5">
          <Button type="submit">
            <PlusCircle className="mr-1.5 h-4 w-4" /> Add subject
          </Button>
        </div>
      </form>

      <div className="overflow-hidden rounded-xl border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-muted-foreground">
            <tr>
              <th className="px-4 py-3 font-medium">Subject</th>
              <th className="px-4 py-3 font-medium">Semester</th>
              <th className="px-4 py-3 font-medium">Marks</th>
              <th className="px-4 py-3 font-medium">Percentage</th>
              <th className="px-4 py-3" />
            </tr>
          </thead>
          <tbody>
            {items.length === 0 && (
              <tr>
                <td colSpan={5} className="px-4 py-10 text-center text-muted-foreground">
                  No subjects yet. Add your first one above.
                </td>
              </tr>
            )}
            {items.map((s) => {
              const p = percentage(s);
              return (
                <tr key={s.id} className="border-t border-border">
                  <td className="px-4 py-3 font-medium">{s.subjectName}</td>
                  <td className="px-4 py-3 text-muted-foreground">{s.semester}</td>
                  <td className="px-4 py-3">
                    {s.obtainedMarks} / {s.totalMarks}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                        p >= 75
                          ? "bg-success/15 text-success"
                          : p >= 40
                            ? "bg-warning/20 text-warning"
                            : "bg-destructive/10 text-destructive"
                      }`}
                    >
                      {p.toFixed(1)}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Button
                      variant="ghost"
                      size="icon"
                      aria-label={`Delete ${s.subjectName}`}
                      onClick={() => {
                        remove(s.id);
                        toast.success("Subject deleted");
                      }}
                    >
                      <Trash2 className="h-4 w-4 text-destructive" />
                    </Button>
                  </td>
                </tr>
              );
            })}
          </tbody>
          {items.length > 0 && (
            <tfoot>
              <tr className="border-t border-border bg-muted/40 font-semibold">
                <td className="px-4 py-3" colSpan={2}>
                  Overall
                </td>
                <td className="px-4 py-3">
                  {totalGot} / {totalMax}
                </td>
                <td className="px-4 py-3" colSpan={2}>
                  {((totalGot / totalMax) * 100).toFixed(1)}%
                </td>
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </PageShell>
  );
}

function Field({
  label,
  className,
  children,
}: {
  label: string;
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={`space-y-1.5 ${className ?? ""}`}>
      <Label>{label}</Label>
      {children}
    </div>
  );
}
