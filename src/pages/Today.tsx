import {
  ArrowRight,
  BookOpen,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Compass,
  Flame,
  RotateCcw,
  Sparkles,
  Target,
  Wind
} from 'lucide-react';
import { EnergyCard } from '../components/EnergyCard';
import { PageHeader } from '../components/PageHeader';
import { SprintCard } from '../components/CoachRail';
import { ConceptGlyph } from '../components/ConceptArt';
import { FloorMark } from '../components/FloorArt';
import { activityGrid, formatMinutes } from '../lib/plan';
import { ROUTES, hrefFor } from '../lib/router';
import { useStudy } from '../lib/store';

export function TodayPage() {
  const study = useStudy();
  const {
    activeModule,
    modules,
    mastery,
    missedIds,
    profile,
    plan,
    sessions,
    attempts,
    dueConcepts,
    reviewDue,
    openDeck,
    openPractice
  } = study;

  const firstName = profile.name.trim().split(/\s+/)[0];
  const hour = new Date().getHours();
  const part = hour < 12 ? 'morning' : hour < 18 ? 'afternoon' : 'evening';
  const title = firstName ? `Good ${part}, ${firstName}.` : 'One thing at a time.';
  const week = activityGrid(sessions, attempts, Date.now(), 7);
  const nextUnmastered = activeModule.nodes.findIndex((node) => mastery[node.id] !== 'mastered');
  const floorDeck = dueConcepts[0]?.deck.id ?? activeModule.id;
  const floorIndex = dueConcepts[0]?.index ?? (nextUnmastered >= 0 ? nextUnmastered : 0);
  const floorHref = hrefFor('learn', { deckId: floorDeck, conceptIndex: floorIndex, view: 'breath' });
  const dueLine = plan.dueCount
    ? plan.floorDone
      ? ` ${plan.dueCount} card${plan.dueCount > 1 ? 's are' : ' is'} due if you have room.`
      : ` ${plan.dueCount} card${plan.dueCount > 1 ? 's are' : ' is'} due today.`
    : ' Nothing is due today.';
  const examLabel =
    plan.examDays === null
      ? 'Add your exam date'
      : plan.examDays > 1
        ? `${plan.examDays} days to ${profile.target.toLowerCase()}`
        : plan.examDays === 1
          ? '1 day to your exam'
          : plan.examDays === 0
            ? 'Exam day is today'
            : 'Exam date has passed';

  return (
    <>
      <PageHeader
        eyebrow={new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' })}
        title={title}
        lede={dueLine.trim()}
        meta={
          <>
            <a className="chip chip-sm" href={`#${ROUTES.settings}`}>
              <CalendarDays size={12} aria-hidden="true" /> {examLabel}
            </a>
            <span className="chip chip-sm">
              <Target size={12} aria-hidden="true" /> {profile.target}
            </span>
            <span className="chip chip-sm">
              <BookOpen size={12} aria-hidden="true" /> {activeModule.title}
            </span>
          </>
        }
      />

      <div className="dash">
        <div className="stack gap-4">
          <section className="plan-card" aria-labelledby="plan-title">
            <div className="plan-top">
              <div className="plan-intro">
                <div className="row spread gap-2">
                  <span className="eyebrow">
                    <Sparkles size={12} aria-hidden="true" /> Today’s plan
                  </span>
                  <span className="chip chip-sm plan-goal-chip">
                    {plan.minutesToday} / {plan.goalMinutes} min
                  </span>
                </div>
                <h2 className="plan-title" id="plan-title">
                  {plan.floorDone ? 'Today counts.' : 'One small thing is enough.'}
                </h2>
              </div>
            </div>

            <span className="sr-only" role="status" aria-live="polite">
              {plan.floorDone
                ? 'Floor met. Today counts as a study day.'
                : 'Floor not met yet. One real minute or one check is enough.'}
            </span>
            <div className={`floor-strip ${plan.floorDone ? 'is-met' : ''}`}>
              <span className="floor-strip-icon" aria-hidden="true">
                <FloorMark met={plan.floorDone} />
              </span>
              <div className="floor-strip-copy">
                <span className="eyebrow">The floor</span>
                <strong>One real minute. Or one check.</strong>
                <span className="tiny">{plan.floorDone ? 'Extra is optional.' : 'That is a full day.'}</span>
              </div>
              <a
                className={`btn btn-sm floor-strip-action ${plan.floorDone ? 'btn-ghost' : 'btn-primary'}`}
                href={floorHref}
              >
                {plan.floorDone ? 'One-breath' : 'Start the floor'}
                <ArrowRight size={13} aria-hidden="true" />
              </a>
            </div>

            <div className="plan-days" role="group" aria-label="Your last seven days">
              {week.map((cell) => (
                <span
                  key={cell.key}
                  className="plan-day"
                  data-level={cell.level}
                  role="img"
                  aria-label={`${cell.label}: ${cell.minutes} minutes, ${cell.checks} checks`}
                  title={`${cell.label}: ${cell.minutes} min · ${cell.checks} checks`}
                >
                  <span className="plan-day-bar" aria-hidden="true" />
                  <span className="plan-day-label">
                    {new Date(cell.date).toLocaleDateString(undefined, { weekday: 'narrow' })}
                  </span>
                </span>
              ))}
            </div>

            <ul className="plan-tasks">
              {plan.tasks.map((task, index) => (
                <li className="plan-task" key={task.id} data-done={task.done}>
                  <span className="plan-check" aria-hidden="true">
                    {task.done ? <Check size={14} strokeWidth={3} /> : index + 1}
                  </span>
                  <span className="plan-task-copy">
                    <span className="plan-task-title">{task.title}</span>
                    <span className="plan-task-detail">{task.detail}</span>
                  </span>
                  {task.done ? (
                    <span className="chip chip-sm chip-accent">Done</span>
                  ) : (
                    <button type="button" className="btn btn-sm" onClick={task.run}>
                      {task.label} <ArrowRight size={13} aria-hidden="true" />
                    </button>
                  )}
                </li>
              ))}
            </ul>

            <div className="plan-foot">
              <span>
                <Flame size={14} aria-hidden="true" />
                {plan.streak ? `${plan.streak} floor day${plan.streak === 1 ? '' : 's'} in a row` : 'Today can be day one'}
              </span>
              <span>
                <Clock3 size={14} aria-hidden="true" /> {formatMinutes(plan.minutesWeek)} this week
              </span>
              <span>
                <CheckCircle2 size={14} aria-hidden="true" /> {plan.checksToday} check
                {plan.checksToday === 1 ? '' : 's'} today
              </span>
            </div>
          </section>

          <ReviewQueue due={dueConcepts} forecast={study.forecast} />

          <section className="quick-grid" aria-label="Shortcuts">
            <button
              type="button"
              className="quick-card"
              onClick={() => (dueConcepts.length ? reviewDue() : missedIds.length ? study.reviewMissed() : openPractice('quiz'))}
            >
              <span className="quick-icon" aria-hidden="true">
                <Target size={17} />
              </span>
              <span className="quick-copy">
                <span className="quick-title">
                  {plan.dueCount ? `Review ${plan.dueCount}` : missedIds.length ? `Review ${missedIds.length}` : 'Check recall'}
                </span>
                <span className="quick-sub">
                  {plan.dueCount
                    ? 'From your schedule.'
                    : missedIds.length
                      ? 'Questions you missed.'
                      : 'Four quick questions.'}
                </span>
              </span>
              <ArrowRight size={15} className="faint" aria-hidden="true" />
            </button>

            <button type="button" className="quick-card" onClick={() => openPractice('feynman')}>
              <span className="quick-icon" aria-hidden="true">
                <Sparkles size={17} />
              </span>
              <span className="quick-copy">
                <span className="quick-title">Explain it back</span>
                <span className="quick-sub">One gap, not a grade.</span>
              </span>
              <ArrowRight size={15} className="faint" aria-hidden="true" />
            </button>

            <a className="quick-card" href={`#${ROUTES.reset}`}>
              <span className="quick-icon" aria-hidden="true">
                <Wind size={17} />
              </span>
              <span className="quick-copy">
                <span className="quick-title">60-second reset</span>
                <span className="quick-sub">One slow exhale.</span>
              </span>
              <ArrowRight size={15} className="faint" aria-hidden="true" />
            </a>
          </section>

          <section className="card card-pad stack gap-3" aria-labelledby="your-decks-title">
            <div className="row spread gap-3">
              <span className="eyebrow" id="your-decks-title">
                <BookOpen size={12} aria-hidden="true" /> Your decks
              </span>
              <a className="linklike" href={`#${ROUTES.decks}`}>
                All decks
              </a>
            </div>
            <div className="deck-grid">
              {modules.map((deck) => {
                const mastered = deck.nodes.filter((node) => mastery[node.id] === 'mastered').length;
                const percentOfDeck = deck.nodes.length ? mastered / deck.nodes.length : 0;
                const isActive = deck.id === activeModule.id;
                const due = study.deckStats(deck).due;
                return (
                  <button
                    key={deck.id}
                    type="button"
                    className="deck-card"
                    data-active={isActive}
                    onClick={() => openDeck(deck.id)}
                  >
                    <span className="row spread gap-2">
                      <span className="eyebrow">{deck.subject}</span>
                      {due ? (
                        <span className="chip chip-sm chip-accent">{due} due</span>
                      ) : isActive ? (
                        <span className="chip chip-sm chip-accent">Current</span>
                      ) : null}
                    </span>
                    <span className="deck-card-title">{deck.title}</span>
                    {deck.nodes[0] ? (
                      <span className="deck-card-mark" aria-hidden="true">
                        <ConceptGlyph node={deck.nodes[0]} deck={deck} />
                      </span>
                    ) : null}
                    <span className="tiny faint">
                      {deck.nodes.length} concepts · {mastered} mastered
                    </span>
                    <span
                      className="progress-track"
                      role="progressbar"
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={Math.round(percentOfDeck * 100)}
                      aria-label={`${deck.title} progress`}
                    >
                      <span className="progress-fill" style={{ width: `${percentOfDeck * 100}%` }} />
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="row row-wrap gap-2">
              <a className="btn btn-sm" href={`#${ROUTES.decks}`}>
                Manage decks <ArrowRight size={13} aria-hidden="true" />
              </a>
              <a className="btn btn-sm btn-ghost" href={`#${ROUTES.build}`}>
                Build from notes
              </a>
              <a className="btn btn-sm btn-ghost" href={`#${ROUTES.path}`}>
                <Compass size={13} aria-hidden="true" /> See the path
              </a>
            </div>
          </section>
        </div>

        <aside className="dash-rail" aria-label="Energy and focus">
          <EnergyCard />
          <SprintCard />
        </aside>
      </div>
    </>
  );
}

function ReviewQueue({
  due,
  forecast
}: {
  due: ReturnType<typeof useStudy>['dueConcepts'];
  forecast: ReturnType<typeof useStudy>['forecast'];
}) {
  const next = forecast.find((day, index) => index > 0 && day.count > 0);
  return (
    <section className="card card-pad stack gap-3 review-card" aria-labelledby="review-title">
      <div className="row spread gap-2">
        <span className="eyebrow" id="review-title">
          <RotateCcw size={12} aria-hidden="true" /> Review queue
        </span>
        <span className={due.length ? 'chip chip-sm chip-accent' : 'chip chip-sm'}>
          {due.length ? `${due.length} due · ~${Math.max(1, due.length)} min` : 'Nothing due'}
        </span>
      </div>

      {due.length ? (
        <>
          <ul className="due-list">
            {due.slice(0, 3).map((entry) => (
              <li key={`${entry.deck.id}-${entry.node.id}`}>
                <a
                  className="due-link"
                  href={hrefFor('learn', { deckId: entry.deck.id, conceptIndex: entry.index })}
                >
                  <span className="due-art">
                    <ConceptGlyph node={entry.node} deck={entry.deck} />
                  </span>
                  <span className="grow">
                    <span className="due-title">{entry.node.title.replace(/^\d+[.)]\s*/, '')}</span>
                    <span className="tiny faint">{entry.deck.subject}</span>
                  </span>
                  <ArrowRight size={14} className="faint" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </>
      ) : (
        <>
          <p className="tiny faint" style={{ marginTop: -2 }}>
            Nothing is due. A recall check starts the schedule for this deck.
          </p>
          {next ? <p className="tiny faint">Next review: {next.label} ({next.count})</p> : null}
          <a className="btn btn-sm" href={`#${ROUTES.practice}`}>
            <Target size={13} aria-hidden="true" /> Start a check
          </a>
        </>
      )}
    </section>
  );
}
