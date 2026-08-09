export const STATUSES = [
  "want-to-read",
  "reading",
  "finished",
  "abandoned",
] as const;

export type Status = (typeof STATUSES)[number];

const LABELS: Record<Status, string> = {
  "want-to-read": "Want to read",
  reading: "Reading",
  finished: "Finished",
  abandoned: "Abandoned",
};

const TONES: Record<Status, string> = {
  "want-to-read": "bg-slate-100 text-slate-700",
  reading: "bg-sky-100 text-sky-800",
  finished: "bg-emerald-100 text-emerald-800",
  abandoned: "bg-stone-100 text-stone-600",
};

export function isStatus(value: string): value is Status {
  return (STATUSES as readonly string[]).includes(value);
}

export function statusLabel(value: string): string {
  return isStatus(value) ? LABELS[value] : value;
}

export function statusTone(value: string): string {
  return isStatus(value) ? TONES[value] : TONES["want-to-read"];
}

/** Sort order for grouped views: in progress first, then the queue. */
export function statusRank(value: string): number {
  const order: Status[] = ["reading", "want-to-read", "finished", "abandoned"];
  const index = order.indexOf(value as Status);
  return index === -1 ? order.length : index;
}

/** What the one-click button on a book row should do next. */
export function nextStatus(value: string): Status {
  switch (value) {
    case "want-to-read":
      return "reading";
    case "reading":
      return "finished";
    default:
      return "want-to-read";
  }
}

export function isActive(value: string): boolean {
  return value === "reading";
}

export function isClosed(value: string): boolean {
  return value === "finished" || value === "abandoned";
}
