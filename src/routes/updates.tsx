import { createFileRoute } from "@tanstack/react-router";
import { AktuUpdatesList } from "@/components/AktuUpdates";
import { PageShell } from "@/components/PageShell";

export const Route = createFileRoute("/updates")({
  head: () => ({
    meta: [
      { title: "AKTU Latest Updates — Smart Study Planner" },
      {
        name: "description",
        content: "Search recent AKTU notices and open their official PDF documents.",
      },
      { property: "og:title", content: "AKTU Latest Updates — Smart Study Planner" },
      {
        property: "og:description",
        content: "Search recent AKTU notices and open their official PDF documents.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: UpdatesPage,
});

function UpdatesPage() {
  return (
    <PageShell title="AKTU Latest Updates" subtitle="University notices and PDF documents" accent="primary">
      <AktuUpdatesList />
    </PageShell>
  );
}