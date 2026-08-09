/**
 * Reading progress is derived, never stored. A book's position is the furthest
 * page any logged session reached; the pages read in a session is the distance
 * between where it started and where it stopped.
 */

export type SessionLike = {
  startPage: number;
  endPage: number;
  minutes?: number | null;
};

export function pagesInSession(session: SessionLike): number {
  return Math.max(0, session.endPage - session.startPage);
}

export function totalPages(sessions: SessionLike[]): number {
  return sessions.reduce((sum, session) => sum + pagesInSession(session), 0);
}

export function totalMinutes(sessions: SessionLike[]): number {
  return sessions.reduce((sum, session) => sum + (session.minutes ?? 0), 0);
}

export function furthestPage(sessions: SessionLike[]): number {
  return sessions.reduce((page, session) => Math.max(page, session.endPage), 0);
}

/**
 * 0–100, rounded. Returns null when there is nothing to divide by, so callers
 * can tell "no page count" apart from "not started".
 */
export function progressPercent(
  position: number,
  pageCount: number | null | undefined,
): number | null {
  if (!pageCount || pageCount <= 0) return null;
  const ratio = position / pageCount;
  return Math.max(0, Math.min(100, Math.round(ratio * 100)));
}

export function pagesRemaining(
  position: number,
  pageCount: number | null | undefined,
): number | null {
  if (!pageCount || pageCount <= 0) return null;
  return Math.max(0, pageCount - Math.max(0, position));
}

/** Average pages per session, rounded to one decimal. */
export function pagesPerSession(sessions: SessionLike[]): number {
  if (sessions.length === 0) return 0;
  return Math.round((totalPages(sessions) / sessions.length) * 10) / 10;
}

/** Pages per minute across the sessions that recorded a duration. */
export function readingPace(sessions: SessionLike[]): number | null {
  const timed = sessions.filter((session) => (session.minutes ?? 0) > 0);
  if (timed.length === 0) return null;

  const minutes = totalMinutes(timed);
  if (minutes === 0) return null;

  return Math.round((totalPages(timed) / minutes) * 100) / 100;
}

/**
 * Sessions needed to reach the end at the current average. Null when there is
 * no average to project from, or nothing left to read.
 */
export function sessionsRemaining(
  sessions: SessionLike[],
  pageCount: number | null | undefined,
): number | null {
  const remaining = pagesRemaining(furthestPage(sessions), pageCount);
  if (remaining === null || remaining === 0) return null;

  const average = pagesPerSession(sessions);
  if (average <= 0) return null;

  return Math.ceil(remaining / average);
}

/** Minutes needed to finish at the recorded pace. */
export function minutesRemaining(
  sessions: SessionLike[],
  pageCount: number | null | undefined,
): number | null {
  const remaining = pagesRemaining(furthestPage(sessions), pageCount);
  if (remaining === null || remaining === 0) return null;

  const pace = readingPace(sessions);
  if (pace === null || pace <= 0) return null;

  return Math.round(remaining / pace);
}

/** A session that goes backwards or off the end of the book is a typo. */
export function sessionFits(
  session: SessionLike,
  pageCount: number | null | undefined,
): boolean {
  if (session.startPage < 0 || session.endPage < session.startPage) return false;
  if (!pageCount || pageCount <= 0) return true;
  return session.endPage <= pageCount;
}
