import { useEffect, useRef, useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { ArrowDownToLine, ArrowUpRight, Bell, ChevronLeft, ChevronRight, ExternalLink } from "lucide-react";
import { Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Carousel, CarouselContent, CarouselItem, type CarouselApi } from "@/components/ui/carousel";
import { Input } from "@/components/ui/input";
import { getAktuUpdates } from "@/lib/aktu-updates.functions";
import { AKTU_HOME_URL, isNoticeNew, type AktuUpdatesResult } from "@/lib/aktu-updates.shared";

const LOCAL_CACHE_KEY = "ssp.aktuNotices.v1";

function isUpdatesResult(value: unknown): value is AktuUpdatesResult {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AktuUpdatesResult>;
  return (
    Array.isArray(candidate.notices) &&
    (typeof candidate.fetchedAt === "string" || candidate.fetchedAt === null) &&
    typeof candidate.stale === "boolean" &&
    (typeof candidate.error === "string" || candidate.error === null) &&
    candidate.notices.every(
      (notice) =>
        notice &&
        typeof notice.id === "string" &&
        typeof notice.title === "string" &&
        (typeof notice.date === "string" || notice.date === null) &&
        typeof notice.pdfUrl === "string",
    )
  );
}

function readLocalCache(): AktuUpdatesResult | null {
  try {
    const raw = window.localStorage.getItem(LOCAL_CACHE_KEY);
    if (!raw) return null;
    const value: unknown = JSON.parse(raw);
    return isUpdatesResult(value) ? { ...value, stale: true } : null;
  } catch {
    return null;
  }
}

function useAktuUpdates() {
  const readUpdates = useServerFn(getAktuUpdates);
  const [result, setResult] = useState<AktuUpdatesResult>({
    notices: [],
    fetchedAt: null,
    stale: false,
    error: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const cached = readLocalCache();
    if (cached) setResult(cached);

    void readUpdates()
      .then((next) => {
        if (!active) return;
        setResult(next);
        try {
          window.localStorage.setItem(LOCAL_CACHE_KEY, JSON.stringify(next));
        } catch {
          toast.error("This browser could not save the latest AKTU updates.");
        }
      })
      .catch(() => {
        if (!active) return;
        setResult(
          cached ?? {
            notices: [],
            fetchedAt: null,
            stale: true,
            error: "AKTU updates are unavailable right now.",
          },
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [readUpdates]);

  return { result, loading };
}

function NoticeLinks({ pdfUrl, title }: { pdfUrl: string; title: string }) {
  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button asChild size="sm">
        <a href={pdfUrl} target="_blank" rel="noreferrer">
          <ExternalLink className="mr-1.5 h-4 w-4" /> Open PDF
        </a>
      </Button>
      <Button asChild variant="outline" size="sm">
        <a href={pdfUrl} download={`${title.slice(0, 70)}.pdf`} target="_blank" rel="noreferrer">
          <ArrowDownToLine className="mr-1.5 h-4 w-4" /> Download PDF
        </a>
      </Button>
    </div>
  );
}

function NoticeDate({ date }: { date: string | null }) {
  if (!date) return <span className="text-xs text-muted-foreground">Date not listed</span>;
  const parsed = new Date(`${date}T00:00:00`);
  return (
    <span className="text-xs text-muted-foreground">
      {parsed.toLocaleDateString(undefined, { day: "numeric", month: "long", year: "numeric" })}
    </span>
  );
}

export function AktuUpdatesBanner() {
  const { result, loading } = useAktuUpdates();
  const [api, setApi] = useState<CarouselApi | null>(null);
  const [selected, setSelected] = useState(0);
  const [hovered, setHovered] = useState(false);
  const [pointerPaused, setPointerPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const resumeTimer = useRef<number | null>(null);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setReducedMotion(preference.matches);
    updatePreference();
    preference.addEventListener("change", updatePreference);
    return () => preference.removeEventListener("change", updatePreference);
  }, []);

  useEffect(() => {
    if (!api) return;
    const updateSelected = () => setSelected(api.selectedScrollSnap());
    updateSelected();
    api.on("select", updateSelected);
    return () => {
      api.off("select", updateSelected);
    };
  }, [api]);

  useEffect(() => {
    if (!api || hovered || pointerPaused || reducedMotion || result.notices.length < 2) return;
    const timer = window.setInterval(() => api.scrollNext(), 4000);
    return () => window.clearInterval(timer);
  }, [api, hovered, pointerPaused, reducedMotion, result.notices.length]);

  useEffect(
    () => () => {
      if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    },
    [],
  );

  const pauseAfterTouch = () => {
    setPointerPaused(true);
    if (resumeTimer.current) window.clearTimeout(resumeTimer.current);
    resumeTimer.current = window.setTimeout(() => setPointerPaused(false), 4000);
  };

  return (
    <section aria-labelledby="aktu-updates-heading" className="space-y-3">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-primary">AKTU notice board</p>
          <h2 id="aktu-updates-heading" className="mt-1 text-xl font-semibold">Latest Updates</h2>
        </div>
        <Button asChild variant="ghost" size="sm">
          <Link to="/updates">
            View all updates <ArrowUpRight className="ml-1.5 h-4 w-4" />
          </Link>
        </Button>
      </div>

      {result.notices.length > 0 ? (
        <div
          className="overflow-hidden rounded-xl border border-border bg-card"
          onMouseEnter={() => setHovered(true)}
          onMouseLeave={() => setHovered(false)}
          onPointerDown={pauseAfterTouch}
          onPointerUp={pauseAfterTouch}
          onPointerCancel={() => setPointerPaused(false)}
        >
          <Carousel opts={{ loop: true }} setApi={setApi}>
            <CarouselContent className="ml-0">
              {result.notices.map((notice) => (
                <CarouselItem key={notice.id} className="pl-0">
                  <article className="grid min-h-56 gap-5 bg-primary/5 p-5 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center sm:p-7">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-primary">
                          <Bell className="h-3.5 w-3.5" /> University notice
                        </span>
                        {isNoticeNew(notice.date) && (
                          <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold uppercase text-success">
                            NEW
                          </span>
                        )}
                      </div>
                      <h3 className="max-w-3xl text-lg font-semibold leading-snug sm:text-2xl">
                        {notice.title}
                      </h3>
                      <NoticeDate date={notice.date} />
                    </div>
                    <NoticeLinks pdfUrl={notice.pdfUrl} title={notice.title} />
                  </article>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
          <div className="flex items-center justify-between border-t border-border px-4 py-2">
            <span className="text-xs text-muted-foreground">
              {loading ? "Checking for updates…" : result.stale ? "Saved notice feed" : "From the official AKTU website"}
              {result.fetchedAt ? ` · Updated ${new Date(result.fetchedAt).toLocaleString()}` : ""}
            </span>
            <div className="flex items-center gap-2">
              <Button variant="ghost" size="icon" aria-label="Previous notice" onClick={() => api?.scrollPrev()}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <div className="flex items-center gap-1" aria-label="Choose notice">
                {result.notices.map((notice, index) => (
                  <Button
                    key={notice.id}
                    variant="ghost"
                    size="icon"
                    className="h-7 w-7 rounded-full p-0"
                    aria-label={`Show notice ${index + 1}`}
                    aria-current={selected === index ? "true" : undefined}
                    onClick={() => api?.scrollTo(index)}
                  >
                    <span className={`h-2 w-2 rounded-full ${selected === index ? "bg-primary" : "bg-muted-foreground/40"}`} />
                  </Button>
                ))}
              </div>
              <Button variant="ghost" size="icon" aria-label="Next notice" onClick={() => api?.scrollNext()}>
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      ) : (
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-xl border border-border bg-card p-5">
          <div>
            <p className="font-medium">{loading ? "Checking AKTU notices…" : "AKTU updates are unavailable right now"}</p>
            {result.error && <p className="mt-1 text-sm text-muted-foreground">{result.error}</p>}
          </div>
          <Button asChild variant="outline" size="sm">
            <a href={AKTU_HOME_URL} target="_blank" rel="noreferrer">
              Open AKTU website <ExternalLink className="ml-1.5 h-4 w-4" />
            </a>
          </Button>
        </div>
      )}

      {result.error && result.notices.length > 0 && (
        <p role="status" className="text-xs text-warning">{result.error} <a className="underline" href={AKTU_HOME_URL} target="_blank" rel="noreferrer">Open AKTU</a></p>
      )}
    </section>
  );
}

export function AktuUpdatesList() {
  const { result, loading } = useAktuUpdates();
  const [search, setSearch] = useState("");
  const filtered = result.notices.filter((notice) =>
    notice.title.toLocaleLowerCase().includes(search.trim().toLocaleLowerCase()),
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search AKTU notices"
          aria-label="Search AKTU notices"
          className="max-w-md"
        />
        <Button asChild variant="outline" size="sm">
          <a href={AKTU_HOME_URL} target="_blank" rel="noreferrer">
            Open AKTU website <ExternalLink className="ml-1.5 h-4 w-4" />
          </a>
        </Button>
      </div>

      {loading && result.notices.length === 0 && (
        <div role="status" className="rounded-lg border border-border bg-card p-6 text-sm text-muted-foreground">
          Loading the latest AKTU notices…
        </div>
      )}
      {result.error && (
        <div role="status" className="rounded-lg border border-warning/40 bg-warning/10 p-4 text-sm">
          {result.error} {result.notices.length === 0 && <a className="underline" href={AKTU_HOME_URL} target="_blank" rel="noreferrer">Open AKTU website</a>}
        </div>
      )}
      {!loading && filtered.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-8 text-center text-sm text-muted-foreground">
          {result.notices.length === 0 ? "No saved notices are available." : "No notices match your search."}
        </div>
      )}
      <div className="divide-y divide-border border-y border-border">
        {filtered.map((notice) => (
          <article key={notice.id} className="flex flex-col gap-3 py-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <NoticeDate date={notice.date} />
                {isNoticeNew(notice.date) && <span className="rounded-full bg-success/15 px-2 py-0.5 text-[10px] font-bold uppercase text-success">NEW</span>}
              </div>
              <h2 className="mt-1 break-words font-medium">{notice.title}</h2>
            </div>
            <NoticeLinks pdfUrl={notice.pdfUrl} title={notice.title} />
          </article>
        ))}
      </div>
    </div>
  );
}