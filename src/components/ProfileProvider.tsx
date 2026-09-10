import { useState, type ReactNode } from "react";
import { GraduationCap, LogIn } from "lucide-react";
import logo from "@/assets/logo.png";
import {
  PROFILE_COLORS,
  ProfileContext,
  initials,
  useProfileState,
  useProfiles,
} from "@/lib/study-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function ProfileProvider({ children }: { children: ReactNode }) {
  const state = useProfileState();

  return (
    <ProfileContext.Provider value={state}>
      <Gate>{children}</Gate>
    </ProfileContext.Provider>
  );
}

function Gate({ children }: { children: ReactNode }) {
  const { ready, active } = useProfiles();
  if (!ready) return null;
  if (!active) return <ProfileSetup />;
  return <>{children}</>;
}

function ProfileSetup() {
  const { profiles, addProfile, selectProfile } = useProfiles();
  const [name, setName] = useState("");
  const [course, setCourse] = useState("");
  const [color, setColor] = useState(PROFILE_COLORS[0]!);

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-5 py-10">
      <div className="w-full max-w-md rounded-xl border border-border bg-card p-6">
        <img src={logo} alt="Smart Study Planner logo" className="mb-3 h-12 w-12" />
        <h1 className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <GraduationCap className="h-6 w-6 text-primary" /> Who's studying?
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Each student keeps their own marks, tasks and timetable.
        </p>

        {profiles.length > 0 && (
          <div className="mt-5 space-y-2">
            {profiles.map((p) => (
              <button
                key={p.id}
                onClick={() => selectProfile(p.id)}
                className="flex w-full items-center gap-3 rounded-lg border border-border p-3 text-left transition-colors hover:bg-muted"
              >
                <span
                  className="inline-flex h-9 w-9 items-center justify-center rounded-full text-sm font-semibold text-white"
                  style={{ backgroundColor: p.color }}
                >
                  {initials(p.name)}
                </span>
                <span>
                  <span className="block font-medium">{p.name}</span>
                  <span className="block text-xs text-muted-foreground">{p.course}</span>
                </span>
              </button>
            ))}
          </div>
        )}

        <form
          className="mt-6 space-y-4"
          onSubmit={(e) => {
            e.preventDefault();
            if (!name.trim()) return;
            addProfile({ name: name.trim(), course: course.trim(), color });
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="p-name">Student name</Label>
            <Input
              id="p-name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Aarav Sharma"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="p-course">Course</Label>
            <Input
              id="p-course"
              value={course}
              onChange={(e) => setCourse(e.target.value)}
              placeholder="B.Tech CSE — 2nd Year"
            />
          </div>
          <div className="space-y-1.5">
            <Label>Colour</Label>
            <div className="flex gap-2">
              {PROFILE_COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-label={`Choose colour ${c}`}
                  onClick={() => setColor(c)}
                  className={`h-8 w-8 rounded-full border-2 ${
                    color === c ? "border-foreground" : "border-transparent"
                  }`}
                  style={{ backgroundColor: c }}
                />
              ))}
            </div>
          </div>
          <Button type="submit" className="w-full">
            <LogIn className="mr-1.5 h-4 w-4" /> Start planning
          </Button>
        </form>
      </div>
    </div>
  );
}
