import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type Subject = {
  id: string;
  subjectName: string;
  totalMarks: number;
  obtainedMarks: number;
  semester: string;
};

export type Task = {
  id: string;
  title: string;
  description: string;
  dueDate: string;
  status: "Pending" | "Completed";
  priority: "High" | "Medium" | "Low";
};

export type Slot = {
  id: string;
  day: string;
  timeSlot: string;
  subject: string;
  topic: string;
};

export type Exam = {
  id: string;
  subject: string;
  examDate: string;
  examTime: string;
  room: string;
  syllabus: string;
};

export type Profile = {
  id: string;
  name: string;
  course: string;
  color: string;
};

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

export const PROFILE_COLORS = [
  "#2563eb",
  "#16a34a",
  "#f97316",
  "#e11d48",
  "#7c3aed",
  "#0891b2",
];

const PROFILES_KEY = "ssp.profiles";
const ACTIVE_KEY = "ssp.activeProfile";

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function write<T>(key: string, value: T[]) {
  window.localStorage.setItem(key, JSON.stringify(value));
}

/* ---------- profiles ---------- */

type ProfileCtx = {
  profiles: Profile[];
  activeId: string | null;
  active: Profile | null;
  ready: boolean;
  addProfile: (p: Omit<Profile, "id">) => string;
  removeProfile: (id: string) => void;
  selectProfile: (id: string) => void;
  signOut: () => void;
};

export const ProfileContext = createContext<ProfileCtx | null>(null);

export function useProfileState(): ProfileCtx {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const list = read<Profile>(PROFILES_KEY);
    const stored = window.localStorage.getItem(ACTIVE_KEY);
    setProfiles(list);
    setActiveId(stored && list.some((p) => p.id === stored) ? stored : (list[0]?.id ?? null));
    setReady(true);
  }, []);

  const addProfile = useCallback((p: Omit<Profile, "id">) => {
    const profile: Profile = { ...p, id: crypto.randomUUID() };
    const next = [...read<Profile>(PROFILES_KEY), profile];
    write(PROFILES_KEY, next);
    setProfiles(next);
    window.localStorage.setItem(ACTIVE_KEY, profile.id);
    setActiveId(profile.id);
    return profile.id;
  }, []);

  const removeProfile = useCallback((id: string) => {
    const next = read<Profile>(PROFILES_KEY).filter((p) => p.id !== id);
    write(PROFILES_KEY, next);
    setProfiles(next);
    for (const k of ["subjects", "tasks", "slots", "exams"]) {
      window.localStorage.removeItem(`ssp.${k}.${id}`);
    }
    setActiveId((cur) => {
      if (cur !== id) return cur;
      const fallback = next[0]?.id ?? null;
      if (fallback) window.localStorage.setItem(ACTIVE_KEY, fallback);
      else window.localStorage.removeItem(ACTIVE_KEY);
      return fallback;
    });
  }, []);

  const selectProfile = useCallback((id: string) => {
    window.localStorage.setItem(ACTIVE_KEY, id);
    setActiveId(id);
  }, []);

  const signOut = useCallback(() => {
    window.localStorage.removeItem(ACTIVE_KEY);
    setActiveId(null);
  }, []);

  return {
    profiles,
    activeId,
    active: profiles.find((p) => p.id === activeId) ?? null,
    ready,
    addProfile,
    removeProfile,
    selectProfile,
    signOut,
  };
}

export function useProfiles() {
  const ctx = useContext(ProfileContext);
  if (!ctx) throw new Error("useProfiles must be used inside ProfileContext");
  return ctx;
}

/* ---------- per-profile collections ---------- */

function useCollection<T extends { id: string }>(name: string) {
  const { activeId } = useProfiles();
  const key = activeId ? `ssp.${name}.${activeId}` : null;
  const [items, setItems] = useState<T[]>([]);

  useEffect(() => {
    setItems(key ? read<T>(key) : []);
  }, [key]);

  const persist = useCallback(
    (next: T[]) => {
      if (!key) return;
      setItems(next);
      write(key, next);
    },
    [key],
  );

  const add = useCallback(
    (item: Omit<T, "id">) => {
      if (!key) return;
      persist([...read<T>(key), { ...item, id: crypto.randomUUID() } as T]);
    },
    [key, persist],
  );

  const remove = useCallback(
    (id: string) => {
      if (!key) return;
      persist(read<T>(key).filter((i) => i.id !== id));
    },
    [key, persist],
  );

  const update = useCallback(
    (id: string, patch: Partial<T>) => {
      if (!key) return;
      persist(read<T>(key).map((i) => (i.id === id ? { ...i, ...patch } : i)));
    },
    [key, persist],
  );

  return { items, add, remove, update };
}

export const useSubjects = () => useCollection<Subject>("subjects");
export const useTasks = () => useCollection<Task>("tasks");
export const useSlots = () => useCollection<Slot>("slots");
export const useExams = () => useCollection<Exam>("exams");

export const percentage = (s: Subject) =>
  s.totalMarks > 0 ? (s.obtainedMarks / s.totalMarks) * 100 : 0;

export const initials = (name: string) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
