import { ArrowRight, Pause, Play, Plus, Minus, RotateCcw, Timer, Wind } from 'lucide-react';
import { formatClock } from './Bits';
import { ROUTES } from '../lib/router';
import { useStudy } from '../lib/store';

export function SprintCard() {
  const { sprint, sprintStart, sprintPause, sprintReset, sprintAdd } = useStudy();
  const progress = sprint.length ? 1 - sprint.remaining / sprint.length : 0;
  const size = 128;
  const stroke = 7;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const minutes = Math.max(1, Math.round(sprint.length / 60));

  return (
    <section className="card card-pad stack gap-3" aria-labelledby="sprint-title">
      <div className="row spread">
        <span className="eyebrow" id="sprint-title">
          <Timer size={12} aria-hidden="true" /> Focus sprint
        </span>
        <span className="chip chip-sm">{minutes} min</span>
      </div>

      <div className="timer-ring">
        <svg width={size} height={size} role="img" aria-label={`${formatClock(sprint.remaining)} left in this sprint`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="var(--line)" strokeWidth={stroke} />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={sprint.remaining === 0 ? 'var(--good)' : 'var(--accent)'}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={circumference * (1 - progress)}
            style={{ transition: 'stroke-dashoffset 0.9s linear' }}
          />
        </svg>
        <div className="timer-ring-label">
          <span className="timer-time">{formatClock(sprint.remaining)}</span>
          <span className="timer-sub">{sprint.remaining === 0 ? 'done' : sprint.running ? 'focus' : 'ready'}</span>
        </div>
      </div>

      <div className="row gap-2" style={{ justifyContent: 'center' }}>
        <button
          type="button"
          className="btn btn-sm btn-primary"
          onClick={sprint.running ? sprintPause : sprintStart}
          aria-label={sprint.running ? 'Pause sprint' : 'Start sprint'}
        >
          {sprint.running ? <Pause size={14} /> : <Play size={14} />}
          {sprint.running ? 'Pause' : sprint.remaining === 0 ? 'Again' : 'Start'}
        </button>
        <button
          type="button"
          className="btn btn-sm btn-icon"
          onClick={() => sprintAdd(5)}
          aria-label="Add five minutes"
          title="Add 5 minutes"
        >
          <Plus size={14} />
        </button>
        {sprint.remaining < sprint.length ? (
          <button type="button" className="btn btn-sm btn-icon" onClick={sprintReset} aria-label="Reset sprint" title="Reset sprint">
            <RotateCcw size={14} />
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-sm btn-icon"
            onClick={() => sprintAdd(-5)}
            aria-label="Remove five minutes"
            title="Remove 5 minutes"
          >
            <Minus size={14} />
          </button>
        )}
      </div>
    </section>
  );
}

export function NextStepCard() {
  const { nextStep } = useStudy();
  return (
    <section className="next-step" aria-labelledby="next-title">
      <span className="eyebrow" id="next-title">
        <ArrowRight size={12} aria-hidden="true" /> Next best step
      </span>
      <div className="strong" style={{ fontSize: '1rem' }}>
        {nextStep.title}
      </div>
      <p>{nextStep.body}</p>
      <button type="button" className="btn btn-sm" onClick={nextStep.action}>
        {nextStep.label}
      </button>
    </section>
  );
}

export function CoachRail() {
  const { masteredCount, activeModule, wins } = useStudy();
  return (
    <div className="rail-sticky">
      <SprintCard />
      <NextStepCard />

      <section className="card card-pad stack gap-2" aria-label="Progress">
        <div className="stat-row">
          <span className="stat-label">Concepts mastered</span>
          <span className="stat-value">
            {masteredCount}
            <span className="tiny faint"> / {activeModule.nodes.length}</span>
          </span>
        </div>
        <div className="stat-row">
          <span className="stat-label">Recall wins</span>
          <span className="stat-value">{wins}</span>
        </div>
      </section>

      <section className="card card-pad stack gap-2">
        <span className="eyebrow">
          <Wind size={12} aria-hidden="true" /> Regulate
        </span>
        <a className="btn btn-sm" href={`#${ROUTES.reset}`}>
          <Wind size={14} aria-hidden="true" /> 60-second reset
        </a>
      </section>
    </div>
  );
}
