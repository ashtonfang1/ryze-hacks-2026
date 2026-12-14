import type { ConceptReview, QuizAttempt, StudySession } from '../types';

/**
 * Small, pure planning helpers. They keep date maths in one place and make the
 * review schedule easy to test. No React and no browser APIs in this file.
 */

export const DAY_MS = 24 * 60 * 60 * 1000;
const REVIEW_HOUR = 9;
/** Days between reviews after each correct recall. */
export const REVIEW_LADDER = [1, 3, 7, 14, 30, 60] as const;

export function startOfDay(timestamp: number): number {
  const date = new Date(timestamp);
  date.setHours(0, 0, 0, 0);
  return date.getTime();
}

/** Steps by calendar days, so a 23- or 25-hour DST day never skips a date. */
export function addCalendarDays(timestamp: number, days: number): number {
  const date = new Date(timestamp);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

/** Whole local calendar days between two dates, independent of DST. */
export function calendarDaysBetween(from: number, to: number): number {
  const start = new Date(from);
  const end = new Date(to);
  return Math.round(
    (Date.UTC(end.getFullYear(), end.getMonth(), end.getDate()) -
      Date.UTC(start.getFullYear(), start.getMonth(), start.getDate())) /
      DAY_MS
  );
}

export function dayKey(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
}

export function isDue(review: ConceptReview | undefined, now = Date.now()): boolean {
  return Boolean(review && review.due <= now);
}

/** True when the card is due at any point today, including later today. */
export function dueToday(review: ConceptReview | undefined, now = Date.now()): boolean {
  return Boolean(review && review.due < addCalendarDays(startOfDay(now), 1));
}

/**
 * A miss brings the card back in ten minutes, so it can be retried in the same
 * session without feeling like punishment. A correct recall moves up the ladder.
 */
export function scheduleReview(
  current: ConceptReview | undefined,
  correct: boolean,
  now = Date.now(),
  /** When an exam is close, keep the last reviews before it instead of months after. */
  examHorizonDays?: number
): ConceptReview {
  const previous = current ?? { due: now, interval: 0, reps: 0, lapses: 0, last: now, ease: 2.5 };
  if (!correct) {
    return {
      due: now + 10 * 60 * 1000,
      interval: 0,
      reps: 0,
      lapses: previous.lapses + 1,
      last: now,
      ease: Math.max(1.3, previous.ease - 0.2)
    };
  }
  const reps = previous.reps + 1;
  const ladderDays = REVIEW_LADDER[Math.min(reps - 1, REVIEW_LADDER.length - 1)];
  const days =
    examHorizonDays && examHorizonDays > 0
      ? Math.max(1, Math.min(ladderDays, examHorizonDays - 1))
      : ladderDays;
  return {
    due: (() => {
      const due = new Date(startOfDay(now));
      due.setDate(due.getDate() + days);
      due.setHours(REVIEW_HOUR, 0, 0, 0);
      return due.getTime();
    })(),
    interval: days,
    reps,
    lapses: previous.lapses,
    last: now,
    ease: Math.min(2.8, previous.ease + 0.05)
  };
}

export function dueIn(review: ConceptReview | undefined, now = Date.now()): number | null {
  if (!review) return null;
  return Math.max(0, calendarDaysBetween(startOfDay(now), startOfDay(review.due)));
}

export interface DailyStats {
  minutes: number;
  checks: number;
  correct: number;
}

export function dailyStats(sessions: StudySession[], attempts: QuizAttempt[], now = Date.now()): DailyStats {
  const start = startOfDay(now);
  const end = addCalendarDays(start, 1);
  const onDay = (at: number) => at >= start && at < end;
  const daySessions = sessions.filter((session) => onDay(session.at));
  const dayAttempts = attempts.filter((attempt) => onDay(attempt.at));
  return {
    minutes: daySessions.reduce((sum, session) => sum + session.minutes, 0),
    checks: dayAttempts.length,
    correct: dayAttempts.filter((attempt) => attempt.correct).length
  };
}

/**
 * The floor is the smallest day that still counts: one real minute in Learn or
 * Practice, or one recall check. Everything else is extra, never a debt.
 */
export function floorMet(sessions: StudySession[], attempts: QuizAttempt[], now = Date.now()): boolean {
  const stats = dailyStats(sessions, attempts, now);
  return stats.minutes > 0 || stats.checks > 0;
}

export function weekMinutes(sessions: StudySession[], now = Date.now()): number {
  const start = addCalendarDays(startOfDay(now), -6);
  return sessions
    .filter((session) => session.at >= start && session.at <= now + 60 * 1000)
    .reduce((sum, session) => sum + session.minutes, 0);
}

/** Every day with minutes studied or at least one recall check. */
export function studyDays(sessions: StudySession[], attempts: QuizAttempt[]): Set<string> {
  const days = new Set<string>();
  sessions.forEach((session) => {
    if (session.minutes > 0) days.add(dayKey(session.at));
  });
  attempts.forEach((attempt) => days.add(dayKey(attempt.at)));
  return days;
}

/**
 * Counts back from today. If there is no activity yet today, the streak is
 * still alive when yesterday has activity, so opening the app at 8am does not
 * show a broken streak.
 */
export function currentStreak(activeDays: Set<string>, now = Date.now()): number {
  let cursor = startOfDay(now);
  if (!activeDays.has(dayKey(cursor))) cursor = addCalendarDays(cursor, -1);
  let streak = 0;
  while (activeDays.has(dayKey(cursor))) {
    streak += 1;
    cursor = addCalendarDays(cursor, -1);
  }
  return streak;
}

export interface HeatCell {
  key: string;
  date: number;
  label: string;
  minutes: number;
  checks: number;
  level: 0 | 1 | 2 | 3 | 4;
}

/** Activity grid, oldest first. Level 4 is the strongest day. */
export function activityGrid(
  sessions: StudySession[],
  attempts: QuizAttempt[],
  now = Date.now(),
  days = 28
): HeatCell[] {
  const start = addCalendarDays(startOfDay(now), -(days - 1));
  const cells: HeatCell[] = [];
  for (let index = 0; index < days; index += 1) {
    const date = addCalendarDays(start, index);
    const end = addCalendarDays(date, 1);
    const minutes = sessions
      .filter((session) => session.at >= date && session.at < end)
      .reduce((sum, session) => sum + session.minutes, 0);
    const checks = attempts.filter((attempt) => attempt.at >= date && attempt.at < end).length;
    const score = minutes + checks * 2;
    const level = (score === 0 ? 0 : score < 5 ? 1 : score < 15 ? 2 : score < 30 ? 3 : 4) as HeatCell['level'];
    cells.push({
      key: dayKey(date),
      date,
      label: new Date(date).toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' }),
      minutes,
      checks,
      level
    });
  }
  return cells;
}

export interface ForecastDay {
  key: string;
  date: number;
  label: string;
  count: number;
}

/** Review load for today and the next days. Overdue cards count as today. */
export function reviewForecast(
  reviews: Record<string, ConceptReview>,
  now = Date.now(),
  days = 7
): ForecastDay[] {
  const start = startOfDay(now);
  const forecast: ForecastDay[] = Array.from({ length: days }, (_, index) => {
    const date = addCalendarDays(start, index);
    return {
      key: dayKey(date),
      date,
      label:
        index === 0
          ? 'Today'
          : new Date(date).toLocaleDateString(undefined, { weekday: 'short' }),
      count: 0
    };
  });
  Object.values(reviews).forEach((review) => {
    if (review.due < addCalendarDays(start, 1)) {
      forecast[0].count += 1;
      return;
    }
    const index = calendarDaysBetween(start, startOfDay(review.due));
    if (index >= 0 && index < days) forecast[index].count += 1;
  });
  return forecast;
}

export function examCountdown(examDate: string, now = Date.now()): number | null {
  if (!examDate) return null;
  const parts = examDate.split('-').map(Number);
  if (parts.length !== 3 || parts.some((part) => !Number.isFinite(part))) return null;
  const [year, month, day] = parts;
  const target = new Date(year, month - 1, day).getTime();
  return calendarDaysBetween(startOfDay(now), startOfDay(target));
}

export function relativeDay(timestamp: number, now = Date.now()): string {
  if (!timestamp) return 'Not started';
  const diff = calendarDaysBetween(startOfDay(timestamp), startOfDay(now));
  if (diff <= 0) return 'Today';
  if (diff === 1) return 'Yesterday';
  if (diff < 7) return `${diff} days ago`;
  if (diff < 14) return 'Last week';
  if (diff < 35) return `${Math.floor(diff / 7)} weeks ago`;
  return new Date(timestamp).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}

export function formatMinutes(minutes: number): string {
  const safe = Math.max(0, Math.round(minutes));
  if (safe < 60) return `${safe} min`;
  const hours = Math.floor(safe / 60);
  const rest = safe % 60;
  return rest ? `${hours} hr ${rest} min` : `${hours} hr`;
}

export interface BackupPayload {
  app: 'cognipace';
  version: 1;
  exportedAt: string;
  data: Record<string, unknown>;
}

export function buildBackup(data: Record<string, unknown>, now = Date.now()): BackupPayload {
  return {
    app: 'cognipace',
    version: 1,
    exportedAt: new Date(now).toISOString(),
    data
  };
}

/** Returns an error message, or null when the backup can be restored. */
export function validateBackup(value: unknown): string | null {
  if (!value || typeof value !== 'object') return 'That file is not a CogniPace backup.';
  const file = value as Record<string, unknown>;
  if (file.app !== 'cognipace') return 'That file is not a CogniPace backup.';
  if (file.version !== 1) return 'That backup comes from a different version of CogniPace.';
  if (!file.data || typeof file.data !== 'object') return 'The backup has no data inside.';
  const data = file.data as Record<string, unknown>;
  for (const key of ['settings', 'profile', 'mastery', 'reviews', 'notes']) {
    if (!data[key] || typeof data[key] !== 'object' || Array.isArray(data[key])) {
      return `The backup is missing its ${key} section.`;
    }
  }
  for (const key of ['decks', 'attempts', 'sessions']) {
    if (!Array.isArray(data[key])) return `The backup is missing its ${key} list.`;
  }
  if (typeof data.wins !== 'number' || !Number.isFinite(data.wins)) return 'The backup is missing its win count.';
  return null;
}
