import { describe, expect, it } from 'vitest';
import {
  activityGrid,
  buildBackup,
  currentStreak,
  dailyStats,
  dayKey,
  dueIn,
  dueToday,
  examCountdown,
  floorMet,
  formatMinutes,
  reviewForecast,
  scheduleReview,
  studyDays,
  validateBackup,
  weekMinutes
} from './plan';
import type { ConceptReview, QuizAttempt, StudySession } from '../types';

const at = (year: number, month: number, day: number, hour = 12) =>
  new Date(year, month - 1, day, hour).getTime();

function session(minutes: number, timestamp: number, moduleId = 'deck-a'): StudySession {
  return { id: `${timestamp}-${minutes}`, at: timestamp, minutes, kind: 'read', moduleId };
}

function attempt(correct: boolean, timestamp: number): QuizAttempt {
  return { quizId: 'q1', moduleId: 'deck-a', correct, seconds: 10, at: timestamp };
}

describe('review schedule', () => {
  it('brings a first correct recall back tomorrow morning', () => {
    const now = at(2026, 3, 10, 20);
    const review = scheduleReview(undefined, true, now);
    expect(review.reps).toBe(1);
    expect(review.interval).toBe(1);
    expect(review.due).toBe(at(2026, 3, 11, 9));
  });

  it('moves up the ladder on each correct recall', () => {
    const first = scheduleReview(undefined, true, at(2026, 3, 10));
    const second = scheduleReview(first, true, at(2026, 3, 11));
    const third = scheduleReview(second, true, at(2026, 3, 14));
    expect([first.interval, second.interval, third.interval]).toEqual([1, 3, 7]);
  });

  it('keeps the last review before an exam instead of months after it', () => {
    const previous: ConceptReview = {
      due: at(2026, 3, 1, 9),
      interval: 14,
      reps: 4,
      lapses: 0,
      last: at(2026, 3, 1),
      ease: 2.5
    };
    const capped = scheduleReview(previous, true, at(2026, 3, 10, 12), 12);
    expect(capped.interval).toBe(11);
    expect(dueIn(capped, at(2026, 3, 10, 12))).toBe(11);
    expect(scheduleReview(previous, true, at(2026, 3, 10, 12), 60).interval).toBe(30);
    expect(scheduleReview(previous, true, at(2026, 3, 10, 12)).interval).toBe(30);
  });

  it('returns a missed card in ten minutes and records a lapse', () => {
    const now = at(2026, 3, 10, 20);
    const review = scheduleReview(undefined, false, now);
    expect(review.due).toBe(now + 10 * 60 * 1000);
    expect(review.reps).toBe(0);
    expect(review.lapses).toBe(1);
  });
});

describe('daily activity', () => {
  const now = at(2026, 3, 10, 18);

  it('sums only today for the daily goal', () => {
    const stats = dailyStats(
      [session(5, at(2026, 3, 10, 9)), session(10, at(2026, 3, 9, 9)), session(7, at(2026, 3, 10, 14))],
      [attempt(true, at(2026, 3, 10, 15)), attempt(false, at(2026, 3, 8, 15))],
      now
    );
    expect(stats.minutes).toBe(12);
    expect(stats.checks).toBe(1);
    expect(stats.correct).toBe(1);
  });

  it('counts the last seven days of minutes', () => {
    const minutes = weekMinutes(
      [session(5, at(2026, 3, 10)), session(10, at(2026, 3, 8)), session(30, at(2026, 2, 20))],
      now
    );
    expect(minutes).toBe(15);
  });

  it('keeps a streak alive when today has no activity yet', () => {
    const days = studyDays([session(5, at(2026, 3, 9)), session(5, at(2026, 3, 8))], []);
    expect(currentStreak(days, at(2026, 3, 10, 8))).toBe(2);
  });

  it('stops the streak after a missed day', () => {
    const days = studyDays([session(5, at(2026, 3, 7))], []);
    expect(currentStreak(days, at(2026, 3, 10, 8))).toBe(0);
  });

  it('keeps every calendar day across the spring DST change', () => {
    // This test is pinned to New York by vitest.config.ts.
    expect(new Date(2026, 2, 8, 12).getTimezoneOffset()).toBe(240);
    const days = studyDays(
      [session(5, at(2026, 3, 7)), session(5, at(2026, 3, 8)), session(5, at(2026, 3, 9))],
      []
    );
    expect(currentStreak(days, at(2026, 3, 9, 18))).toBe(3);
    const yesterday = studyDays([session(5, at(2026, 3, 8))], []);
    expect(currentStreak(yesterday, at(2026, 3, 9, 8))).toBe(1);
    const grid = activityGrid([], [], at(2026, 3, 9, 18), 4);
    expect(grid.map((cell) => cell.key)).toEqual([
      '2026-03-06',
      '2026-03-07',
      '2026-03-08',
      '2026-03-09'
    ]);
  });

  it('treats one real minute or one check as a complete floor day', () => {
    expect(floorMet([session(1, at(2026, 3, 10, 9))], [], now)).toBe(true);
    expect(floorMet([], [attempt(true, at(2026, 3, 10, 9))], now)).toBe(true);
    expect(floorMet([session(10, at(2026, 3, 9, 9))], [], now)).toBe(false);
    expect(floorMet([], [], now)).toBe(false);
  });

  it('resets the floor at local midnight', () => {
    expect(floorMet([session(5, at(2026, 3, 9, 23))], [], at(2026, 3, 10, 0))).toBe(false);
    expect(floorMet([], [attempt(true, at(2026, 3, 10, 0))], at(2026, 3, 10, 0))).toBe(true);
  });

  it('counts checks as active days too', () => {
    const days = studyDays([], [attempt(true, at(2026, 3, 10, 15))]);
    expect(days.has(dayKey(at(2026, 3, 10)))).toBe(true);
  });
});

describe('activity grid and forecast', () => {
  const now = at(2026, 3, 10, 18);

  it('builds four weeks ending today', () => {
    const grid = activityGrid([session(20, at(2026, 3, 10))], [attempt(true, at(2026, 3, 10, 16))], now, 28);
    expect(grid).toHaveLength(28);
    expect(grid[27].key).toBe(dayKey(now));
    expect(grid[27].minutes).toBe(20);
    expect(grid[27].checks).toBe(1);
    expect(grid[27].level).toBeGreaterThan(0);
  });

  it('places overdue reviews in today and future reviews on their day', () => {
    const reviews: Record<string, ConceptReview> = {
      overdue: { due: now - 3 * 60 * 60 * 1000, interval: 1, reps: 1, lapses: 0, last: now, ease: 2.5 },
      later: { due: at(2026, 3, 12, 9), interval: 3, reps: 2, lapses: 0, last: now, ease: 2.5 }
    };
    const forecast = reviewForecast(reviews, now, 7);
    expect(forecast).toHaveLength(7);
    expect(forecast[0].count).toBe(1);
    expect(forecast[2].count).toBe(1);
  });

  it('counts a card due later today as due today', () => {
    const later: Record<string, ConceptReview> = {
      later: { due: at(2026, 3, 10, 21), interval: 1, reps: 1, lapses: 0, last: now, ease: 2.5 }
    };
    expect(dueToday(later.later, now)).toBe(true);
    expect(dueIn(later.later, now)).toBe(0);
    expect(reviewForecast(later, now, 7)[0].count).toBe(1);
    expect(dueToday(undefined, now)).toBe(false);
  });
});

describe('labels and exam date', () => {
  it('formats study time for humans', () => {
    expect(formatMinutes(0)).toBe('0 min');
    expect(formatMinutes(45)).toBe('45 min');
    expect(formatMinutes(90)).toBe('1 hr 30 min');
    expect(formatMinutes(120)).toBe('2 hr');
  });

  it('counts days to an exam', () => {
    expect(examCountdown('2026-03-20', at(2026, 3, 10, 22))).toBe(10);
    expect(examCountdown('', at(2026, 3, 10))).toBeNull();
  });

  it('reports review timing in whole calendar days', () => {
    const tomorrow: ConceptReview = {
      due: at(2026, 3, 11, 9),
      interval: 1,
      reps: 1,
      lapses: 0,
      last: at(2026, 3, 10),
      ease: 2.5
    };
    expect(dueIn(tomorrow, at(2026, 3, 10, 22))).toBe(1);
    expect(dueIn(tomorrow, at(2026, 3, 11, 10))).toBe(0);
  });
});

describe('backup file', () => {
  const data = {
    settings: {},
    profile: {},
    mastery: {},
    reviews: {},
    notes: {},
    decks: [],
    attempts: [],
    sessions: [],
    wins: 0
  };

  it('makes a versioned file', () => {
    const file = buildBackup(data, at(2026, 3, 10));
    expect(file.app).toBe('cognipace');
    expect(file.version).toBe(1);
    expect(file.exportedAt).toBe(new Date(at(2026, 3, 10)).toISOString());
  });

  it('accepts a good file and rejects other files', () => {
    expect(validateBackup(buildBackup(data))).toBeNull();
    expect(validateBackup({ hello: 'world' })).toBe(
      'That file is not a CogniPace backup.'
    );
    expect(validateBackup({ app: 'cognipace', version: 1, data: { ...data, wins: 'many' } })).toBe(
      'The backup is missing its win count.'
    );
  });
});
