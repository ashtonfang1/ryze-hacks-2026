import { ArrowRight, BookOpen, CalendarClock, CheckCircle2, Flame, Footprints, Sparkles, Target } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Ring } from '../components/Bits';
import { activityGrid, addCalendarDays, dayKey, dueIn, formatMinutes, relativeDay, startOfDay } from '../lib/plan';
import { ROUTES, hrefFor } from '../lib/router';
import { useStudy } from '../lib/store';

export function ProgressPage() {
  const {
    attempts,
    wins,
    modules,
    mastery,
    sessions,
    reviews,
    plan,
    forecast,
    dueConcepts,
    deckStats,
    lastStudiedFor,
    openDeck
  } = useStudy();
  const now = Date.now();

  const totalMastered = modules.reduce(
    (sum, deck) => sum + deck.nodes.filter((node) => mastery[node.id] === 'mastered').length,
    0
  );
  const totalConcepts = modules.reduce((sum, deck) => sum + deck.nodes.length, 0);
  const correct = attempts.filter((attempt) => attempt.correct).length;
  const accuracy = attempts.length ? correct / attempts.length : 0;
  const recent = [...attempts].slice(-8).reverse();
  const totalMinutes = sessions.reduce((sum, session) => sum + session.minutes, 0);
  const grid = activityGrid(sessions, attempts, now, 28);
  const activeDays = grid.filter((cell) => cell.level > 0).length;
  const minutes28 = grid.reduce((sum, cell) => sum + cell.minutes, 0);
  const forecastPeak = Math.max(1, ...forecast.map((day) => day.count));
  const forecastTotal = forecast.reduce((sum, day) => sum + day.count, 0);

  const weakSpots = modules
    .flatMap((deck) =>
      deck.nodes.map((node, index) => {
        const review = reviews[node.id];
        const misses = attempts.filter(
          (attempt) => attempt.moduleId === deck.id && attempt.nodeId === node.id && !attempt.correct
        ).length;
        return {
          deck,
          node,
          index,
          review,
          misses,
          score: (review?.lapses ?? 0) * 2 + misses
        };
      })
    )
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, 4);

  const startOfToday = startOfDay(now);
  const days = Array.from({ length: 7 }, (_, index) => {
    const start = addCalendarDays(startOfToday, index - 6);
    const end = addCalendarDays(start, 1);
    const onDay = attempts.filter((attempt) => attempt.at >= start && attempt.at < end);
    return {
      key: dayKey(start),
      label: new Date(start).toLocaleDateString(undefined, { weekday: 'short' }),
      count: onDay.length,
      correct: onDay.filter((attempt) => attempt.correct).length
    };
  });
  const peak = Math.max(1, ...days.map((day) => day.count));

  return (
    <>
      <PageHeader
        eyebrow="Progress"
        title="Evidence, not a score."
        lede="What you recall, how long you spent, and what to do next."
        meta={
          <>
            <span className="chip chip-sm">
              <Flame size={12} aria-hidden="true" /> {plan.streak} floor day{plan.streak === 1 ? '' : 's'}
            </span>
            <span className={plan.floorDone ? 'chip chip-sm chip-accent' : 'chip chip-sm'}>
              <Footprints size={12} aria-hidden="true" /> {plan.floorDone ? 'Floor met today' : 'Floor: 1 min or 1 check'}
            </span>
            <span className="chip chip-sm">
              <CalendarClock size={12} aria-hidden="true" /> {dueConcepts.length ? `${dueConcepts.length} due today` : 'Nothing due'}
            </span>
            <a className="chip chip-sm" href={`#${ROUTES.learn}`}>
              <BookOpen size={12} aria-hidden="true" /> Back to studying
            </a>
          </>
        }
      />

      <div className="stack gap-4">
        <section className="stat-grid" aria-label="Study totals">
          <div className="stat-tile">
            <span className="eyebrow">Concepts mastered</span>
            <span className="stat-tile-value">
              {totalMastered}
              <span className="tiny faint"> / {totalConcepts}</span>
            </span>

          </div>
          <div className="stat-tile">
            <span className="eyebrow">Floor days</span>
            <span className="stat-tile-value">
              {plan.streak}
              <span className="tiny faint"> in a row</span>
            </span>

          </div>
          <div className="stat-tile">
            <span className="eyebrow">Study time</span>
            <span className="stat-tile-value stat-tile-time">{formatMinutes(plan.minutesWeek)}</span>
            <span className="tiny faint">
              {formatMinutes(plan.minutesToday)} today · {formatMinutes(totalMinutes)} all time
            </span>
          </div>
          <div className="stat-tile stat-tile-ring">
            <Ring value={attempts.length ? accuracy : 0} size={72} stroke={6} label="Overall accuracy">
              {attempts.length ? `${Math.round(accuracy * 100)}%` : '—'}
            </Ring>
            <span className="tiny faint">
              {attempts.length ? `${correct} of ${attempts.length} checks` : 'No checks yet'}
            </span>
          </div>
        </section>

        <div className="progress-layout">
          <section className="card card-pad stack gap-3" aria-labelledby="rhythm-title">
            <div className="row spread row-wrap gap-2">
              <span className="eyebrow" id="rhythm-title">
                <Flame size={12} aria-hidden="true" /> Last four weeks
              </span>
              <span className="tiny faint">
                {activeDays} active day{activeDays === 1 ? '' : 's'} · {formatMinutes(minutes28)}
              </span>
            </div>
            <div
              className="heat-grid"
              role="img"
              aria-label={`Activity over the last 28 days: ${activeDays} active days and ${minutes28} minutes of study.`}
            >
              {grid.map((cell) => (
                <span
                  className="heat-cell"
                  data-level={cell.level}
                  key={cell.key}
                  title={`${cell.label}: ${cell.minutes} min, ${cell.checks} check${cell.checks === 1 ? '' : 's'}`}
                />
              ))}
            </div>
            <div className="heat-foot">
              <span className="tiny faint">One square, one day.</span>
              <span className="heat-legend" aria-hidden="true">
                Less
                {[0, 1, 2, 3, 4].map((level) => (
                  <span key={level} className="heat-cell" data-level={level} />
                ))}
                More
              </span>
            </div>
          </section>

          <section className="card card-pad stack gap-3" aria-labelledby="forecast-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="forecast-title">
                <CalendarClock size={12} aria-hidden="true" /> Review forecast
              </span>
              <span className="tiny faint">{forecastTotal ? `${forecastTotal} scheduled` : 'Empty'}</span>
            </div>
            {forecastTotal ? (
              <div
                className="forecast-chart"
                role="img"
                aria-label={`Reviews due: ${forecast
                  .map((day) => `${day.label} ${day.count}`)
                  .join(', ')}`}
              >
                {forecast.map((day) => (
                  <div className="forecast-col" key={day.key}>
                    <span className="forecast-count">{day.count || ''}</span>
                    <span className="forecast-track">
                      <span
                        className="forecast-bar"
                        data-empty={day.count === 0 ? 'true' : undefined}
                        style={{ height: `${Math.max(4, (day.count / forecastPeak) * 100)}%` }}
                      />
                    </span>
                    <span className="forecast-label">{day.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="week-empty">
                <span className="week-empty-icon" aria-hidden="true">
                  <CalendarClock size={16} />
                </span>
                <p className="small">Nothing scheduled yet.</p>
                <p className="tiny faint">A recall check starts the review schedule for that concept.</p>
                <a className="btn btn-sm btn-primary" href={`#${ROUTES.practice}`}>
                  Start a check
                </a>
              </div>
            )}
            <p className="tiny faint">1, 3, 7, 14, 30, 60 days. Misses return in 10 minutes.</p>
          </section>
        </div>

        <div className="progress-layout">
          <section className="card card-pad stack gap-4" aria-labelledby="week-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="week-title">
                Checks this week
              </span>
              <span className="tiny faint">{attempts.length ? 'Questions answered' : 'No checks yet'}</span>
            </div>
            {attempts.length ? (
              <div
                className="week-chart"
                role="img"
                aria-label={`Questions answered in the last seven days: ${days
                  .map((day) => `${day.label} ${day.count}`)
                  .join(', ')}`}
              >
                {days.map((day) => (
                  <div className="week-col" key={day.key}>
                    <span className="week-count">{day.count || ''}</span>
                    <span className="week-track">
                      <span
                        className="week-bar"
                        data-empty={day.count === 0 ? 'true' : undefined}
                        style={{ height: `${Math.max(4, (day.count / peak) * 100)}%` }}
                      />
                    </span>
                    <span className="week-label">{day.label}</span>
                  </div>
                ))}
              </div>
            ) : (
              <div className="week-empty">
                <span className="week-empty-icon" aria-hidden="true">
                  <Sparkles size={16} />
                </span>
                <p className="small">No checks in the last seven days.</p>
                <p className="tiny faint">Each recall check adds a bar. Reading a card does not.</p>
              </div>
            )}
            <p className="tiny faint">Checks only. Reading is not a check.</p>
          </section>

          <section className="card card-pad stack gap-3" aria-labelledby="recent-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="recent-title">
                <Target size={12} aria-hidden="true" /> Recent checks
              </span>
              <a className="linklike" href={`#${ROUTES.practice}`}>
                Practice
              </a>
            </div>
            {recent.length ? (
              <ul className="activity">
                {recent.map((attempt) => {
                  const deck = modules.find((item) => item.id === attempt.moduleId);
                  const question = deck?.quiz.find((item) => item.id === attempt.quizId);
                  return (
                    <li className="activity-row" key={`${attempt.quizId}-${attempt.at}`}>
                      <span className="activity-dot" data-tone={attempt.correct ? 'good' : 'bad'} aria-hidden="true" />
                      <span className="grow">
                        <span className="activity-title">{question?.question ?? 'Question from a removed deck'}</span>
                        <span className="tiny faint">
                          {deck?.title ?? 'Removed deck'} ·{' '}
                          {new Date(attempt.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })} ·{' '}
                          {attempt.seconds}s
                        </span>
                      </span>
                      <span className={`chip chip-sm ${attempt.correct ? 'chip-accent' : 'chip-bad'}`}>
                        {attempt.correct ? 'Correct' : 'Missed'}
                      </span>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="empty">
                <p className="small">No checks yet.</p>
                <p className="tiny faint" style={{ marginTop: 4 }}>
                  Open a deck, read one card, then try the recall check.
                </p>
                <a className="btn btn-sm btn-primary" href={`#${ROUTES.practice}`} style={{ marginTop: 12 }}>
                  <Sparkles size={14} aria-hidden="true" /> Start a check
                </a>
              </div>
            )}
          </section>
        </div>

        <section className="card card-pad stack gap-3" aria-labelledby="weak-title">
          <div className="row spread gap-2">
            <span className="eyebrow" id="weak-title">
              <Target size={12} aria-hidden="true" /> Where to look next
            </span>
            <span className="tiny faint">Repeated misses, not a grade</span>
          </div>
          {weakSpots.length ? (
            <ul className="weak-list">
              {weakSpots.map((spot) => (
                <li className="weak-row" key={`${spot.deck.id}-${spot.node.id}`}>
                  <span className="grow">
                    <span className="weak-title">{spot.node.title.replace(/^\d+[.)]\s*/, '')}</span>
                    <span className="tiny faint" style={{ display: 'block' }}>
                      {spot.deck.subject}
                      {spot.review?.lapses ? ` · ${spot.review.lapses} lapse${spot.review.lapses === 1 ? '' : 's'}` : ''}
                      {spot.misses ? ` · ${spot.misses} missed check${spot.misses === 1 ? '' : 's'}` : ''}
                      {spot.review
                        ? ` · review ${dueIn(spot.review) === 0 ? 'due today' : `in ${dueIn(spot.review)} day${dueIn(spot.review) === 1 ? '' : 's'}`}`
                        : ' · new'}
                    </span>
                  </span>
                  <a
                    className="btn btn-sm"
                    href={hrefFor('learn', { deckId: spot.deck.id, conceptIndex: spot.index })}
                  >
                    Open <ArrowRight size={13} aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          ) : (
                          <div className="hint">
              <CheckCircle2 size={16} aria-hidden="true" />
              <span>No repeated misses yet.</span>
            </div>
          )}
        </section>

        <section className="card card-pad stack gap-3" aria-labelledby="deck-progress-title">
          <div className="row spread gap-2">
            <span className="eyebrow" id="deck-progress-title">
              <CheckCircle2 size={12} aria-hidden="true" /> Deck progress
            </span>
            <a className="linklike" href={`#${ROUTES.decks}`}>
              All decks
            </a>
          </div>
          <ul className="deck-progress-list">
            {modules.map((deck) => {
              const stats = deckStats(deck);
              const lastStudied = lastStudiedFor(deck.id);
              return (
                <li className="deck-progress-row" key={deck.id}>
                  <span className="grow">
                    <span className="deck-title">{deck.title}</span>
                    <span className="tiny faint" style={{ display: 'block', marginBottom: 5 }}>
                      {deck.subject} · {stats.mastered} of {stats.total} mastered
                      {stats.due ? ` · ${stats.due} due` : ''} ·{' '}
                      {lastStudied ? `last studied ${relativeDay(lastStudied).toLowerCase()}` : 'not studied yet'}
                    </span>
                    <span
                      className="progress-track"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(stats.progress * 100)}
                      aria-label={`${deck.title} progress`}
                    >
                      <span className="progress-fill" style={{ width: `${stats.progress * 100}%` }} />
                    </span>
                  </span>
                  <button type="button" className="btn btn-sm" onClick={() => openDeck(deck.id)}>
                    Open <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ul>
        </section>

        <p className="tiny faint">
          Data stays in this browser. <a href={`#${ROUTES.settings}`}>Back it up</a>. Wins so far: {wins}.
        </p>
      </div>
    </>
  );
}
