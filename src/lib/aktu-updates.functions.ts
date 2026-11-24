import { createServerFn } from "@tanstack/react-start";
import { AKTU_HOME_URL, type AktuNotice, type AktuUpdatesResult } from "@/lib/aktu-updates.shared";

type CacheLike = {
  match: (request: string) => Promise<Response | undefined>;
  put: (request: string, response: Response) => Promise<void>;
};

type CachedNotices = {
  notices: AktuNotice[];
  fetchedAt: string;
};

const CACHE_KEY = "https://aktu.ac.in/__study_planner_cache__/notices-v1";
const FRESH_FOR_MS = 3 * 60 * 60 * 1000;

function edgeCache(): CacheLike | null {
  const cacheStorage = (
    globalThis as typeof globalThis & { caches?: { default?: CacheLike } }
  ).caches;
  return cacheStorage?.default ?? null;
}

function isCachedNotices(value: unknown): value is CachedNotices {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<CachedNotices>;
  return (
    typeof candidate.fetchedAt === "string" &&
    Array.isArray(candidate.notices) &&
    candidate.notices.every(
      (notice) =>
        notice &&
        typeof notice.id === "string" &&
        typeof notice.title === "string" &&
        typeof notice.pdfUrl === "string" &&
        (typeof notice.date === "string" || notice.date === null),
    )
  );
}

async function readCachedNotices(): Promise<CachedNotices | null> {
  const cache = edgeCache();
  if (!cache) return null;

  try {
    const response = await cache.match(CACHE_KEY);
    if (!response) return null;
    const value: unknown = await response.json();
    return isCachedNotices(value) ? value : null;
  } catch (error) {
    console.warn("Could not read the saved AKTU notice cache", error);
    return null;
  }
}

async function writeCachedNotices(value: CachedNotices): Promise<void> {
  const cache = edgeCache();
  if (!cache) return;

  try {
    await cache.put(
      CACHE_KEY,
      new Response(JSON.stringify(value), {
        headers: {
          "content-type": "application/json; charset=utf-8",
          "cache-control": "public, max-age=259200",
        },
      }),
    );
  } catch (error) {
    console.warn("Could not save the AKTU notice cache", error);
  }
}

function decodeHtml(value: string): string {
  return value
    .replace(/&nbsp;|&#160;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">");
}

function cleanText(value: string): string {
  return decodeHtml(value.replace(/<script\b[\s\S]*?<\/script>/gi, "").replace(/<[^>]+>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

function parseDate(value: string): string | null {
  const match = value.match(
    /\b(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})\b|\b(\d{1,2})[-/.](\d{1,2})[-/.](\d{2,4})\b/,
  );
  if (!match) return null;

  let year: number;
  let month: number;
  let day: number;
  if (match[1] && match[2] && match[3]) {
    year = Number(match[1]);
    month = Number(match[2]);
    day = Number(match[3]);
  } else {
    const yearPart = match[6];
    const monthPart = match[5];
    const dayPart = match[4];
    if (!yearPart || !monthPart || !dayPart) return null;
    year = Number(yearPart.length === 2 ? `20${yearPart}` : yearPart);
    month = Number(monthPart);
    day = Number(dayPart);
  }

  const parsed = new Date(Date.UTC(year, month - 1, day));
  if (
    parsed.getUTCFullYear() !== year ||
    parsed.getUTCMonth() !== month - 1 ||
    parsed.getUTCDate() !== day
  ) {
    return null;
  }
  return parsed.toISOString().slice(0, 10);
}

function anchorDetails(html: string, baseUrl: string) {
  const entries: Array<{ url: string; text: string; context: string }> = [];
  const anchorPattern = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi;
  let match: RegExpExecArray | null;

  while ((match = anchorPattern.exec(html)) !== null) {
    const attributes = match[1] ?? "";
    const hrefMatch = attributes.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i);
    const href = hrefMatch?.[1] ?? hrefMatch?.[2] ?? hrefMatch?.[3];
    if (!href) continue;

    try {
      const url = new URL(decodeHtml(href), baseUrl);
      if (url.protocol !== "https:") continue;
      const offset = match.index ?? 0;
      const context = html.slice(Math.max(0, offset - 180), Math.min(html.length, offset + match[0].length + 180));
      entries.push({ url: url.toString(), text: cleanText(match[2] ?? ""), context });
    } catch {
      continue;
    }
  }

  return entries;
}

function extractNotices(html: string, pageUrl: string): AktuNotice[] {
  const notices: AktuNotice[] = [];
  const seen = new Set<string>();

  for (const anchor of anchorDetails(html, pageUrl)) {
    const parsedUrl = new URL(anchor.url);
    if (!parsedUrl.pathname.toLowerCase().includes(".pdf") || seen.has(anchor.url)) continue;
    seen.add(anchor.url);

    const filename = decodeURIComponent(parsedUrl.pathname.split("/").pop() ?? "");
    const title = anchor.text && anchor.text.toLowerCase() !== "download"
      ? anchor.text
      : cleanText(filename.replace(/\.pdf.*$/i, "").replace(/[_-]+/g, " ")) || "AKTU notice";

    notices.push({
      id: anchor.url,
      title: title.slice(0, 220),
      date: parseDate(`${anchor.text} ${anchor.context} ${anchor.url}`),
      pdfUrl: anchor.url,
    });
  }

  return notices.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

async function fetchPage(url: string): Promise<string> {
  const response = await fetch(url, {
    headers: { accept: "text/html,application/xhtml+xml" },
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`AKTU page request failed: ${response.status}`);
  return response.text();
}

async function scrapeAktuNotices(): Promise<AktuNotice[]> {
  const homepage = await fetchPage(AKTU_HOME_URL);
  const pages = anchorDetails(homepage, AKTU_HOME_URL)
    .filter((anchor) => /notice|circular|notification|news|announcement/i.test(`${anchor.text} ${anchor.url}`))
    .map((anchor) => anchor.url)
    .filter((url) => new URL(url).hostname === "aktu.ac.in" && !url.toLowerCase().includes(".pdf"));
  const uniquePages = [...new Set([AKTU_HOME_URL, ...pages])].slice(0, 4);
  const pageResults = await Promise.allSettled(
    uniquePages.map(async (url) => ({ url, html: url === AKTU_HOME_URL ? homepage : await fetchPage(url) })),
  );
  const notices = pageResults.flatMap((result) =>
    result.status === "fulfilled" ? extractNotices(result.value.html, result.value.url) : [],
  );
  const deduplicated = [...new Map(notices.map((notice) => [notice.pdfUrl, notice])).values()];
  if (deduplicated.length === 0) throw new Error("No notice PDFs were found on the official AKTU pages");
  return deduplicated.sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}

export const getAktuUpdates = createServerFn({ method: "GET" }).handler(
  async (): Promise<AktuUpdatesResult> => {
    const cached = await readCachedNotices();
    const cachedAge = cached ? Date.now() - Date.parse(cached.fetchedAt) : Number.POSITIVE_INFINITY;
    if (cached && Number.isFinite(cachedAge) && cachedAge >= 0 && cachedAge < FRESH_FOR_MS) {
      return { ...cached, stale: false, error: null };
    }

    try {
      const fresh: CachedNotices = {
        notices: await scrapeAktuNotices(),
        fetchedAt: new Date().toISOString(),
      };
      await writeCachedNotices(fresh);
      return { ...fresh, stale: false, error: null };
    } catch (error) {
      console.warn("AKTU notices could not be refreshed", error);
      if (cached) {
        return {
          ...cached,
          stale: true,
          error: "Could not refresh AKTU notices. Showing saved updates.",
        };
      }
      return {
        notices: [],
        fetchedAt: null,
        stale: true,
        error: "AKTU updates are unavailable right now.",
      };
    }
  },
);