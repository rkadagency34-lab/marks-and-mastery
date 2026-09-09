import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";
import type { ReactNode } from "react";

export function PageShell({
  title,
  subtitle,
  accent = "primary",
  children,
}: {
  title: string;
  subtitle: string;
  accent?: "primary" | "success" | "warning";
  children: ReactNode;
}) {
  const bar =
    accent === "success"
      ? "bg-success"
      : accent === "warning"
        ? "bg-warning"
        : "bg-primary";

  return (
    <div className="min-h-screen bg-background">
      <header className="border-b border-border bg-card">
        <div className="mx-auto flex max-w-5xl items-center gap-4 px-5 py-5">
          <Link
            to="/"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border text-muted-foreground transition-colors hover:bg-muted"
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="h-4 w-4" />
          </Link>
          <div className="flex items-center gap-3">
            <span className={`h-8 w-1.5 rounded-full ${bar}`} />
            <div>
              <h1 className="text-xl font-semibold tracking-tight">{title}</h1>
              <p className="text-sm text-muted-foreground">{subtitle}</p>
            </div>
          </div>
        </div>
      </header>
      <main className="mx-auto max-w-5xl space-y-6 px-5 py-8">{children}</main>
    </div>
  );
}
