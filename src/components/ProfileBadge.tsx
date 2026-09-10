import { LogOut, Trash2, Users } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { initials, useProfiles } from "@/lib/study-store";

export function ProfileBadge() {
  const { active, signOut, removeProfile } = useProfiles();
  if (!active) return null;

  return (
    <div className="flex items-center gap-2">
      <span className="flex items-center gap-2 rounded-full border border-border bg-card py-1 pl-1 pr-3">
        <span
          className="inline-flex h-8 w-8 items-center justify-center rounded-full text-xs font-bold text-white"
          style={{ backgroundColor: active.color }}
        >
          {initials(active.name)}
        </span>
        <span className="hidden leading-tight sm:block">
          <span className="block text-sm font-semibold">{active.name}</span>
          <span className="block text-xs text-muted-foreground">
            {active.course || "Student"}
          </span>
        </span>
      </span>
      <Button variant="outline" size="sm" onClick={signOut} title="Switch student">
        <Users className="mr-1.5 h-4 w-4" />
        <span className="hidden sm:inline">Switch</span>
      </Button>
      <Button
        variant="ghost"
        size="icon"
        aria-label="Delete this student"
        onClick={() => {
          removeProfile(active.id);
          toast.success("Student profile deleted");
        }}
      >
        <Trash2 className="h-4 w-4 text-destructive" />
      </Button>
      <span className="sr-only">
        <LogOut className="h-4 w-4" />
      </span>
    </div>
  );
}
