import { useCallback, useEffect, useState } from "react";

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

export const DAYS = [
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
  "Sunday",
] as const;

const KEYS = {
  subjects: "ssp.subjects",
  tasks: "ssp.tasks",
  slots: "ssp.slots",
} as const;

function read<T>(key: string): T[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T[]) : [];
  } catch {
    return [];
  }
}

function useCollection<T extends { id: string }>(key: string) {
  const [items, setItems] = useState<T[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setItems(read<T>(key));
    setReady(true);
  }, [key]);

  const persist = useCallback(
    (next: T[]) => {
      setItems(next);
      window.localStorage.setItem(key, JSON.stringify(next));
    },
    [key],
  );

  const add = useCallback(
    (item: Omit<T, "id">) =>
      persist([...read<T>(key), { ...item, id: crypto.randomUUID() } as T]),
    [key, persist],
  );

  const remove = useCallback(
    (id: string) => persist(read<T>(key).filter((i) => i.id !== id)),
    [key, persist],
  );

  const update = useCallback(
    (id: string, patch: Partial<T>) =>
      persist(read<T>(key).map((i) => (i.id === id ? { ...i, ...patch } : i))),
    [key, persist],
  );

  return { items, ready, add, remove, update };
}

export const useSubjects = () => useCollection<Subject>(KEYS.subjects);
export const useTasks = () => useCollection<Task>(KEYS.tasks);
export const useSlots = () => useCollection<Slot>(KEYS.slots);

export const percentage = (s: Subject) =>
  s.totalMarks > 0 ? (s.obtainedMarks / s.totalMarks) * 100 : 0;
