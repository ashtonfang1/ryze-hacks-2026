import { Check, Compass } from 'lucide-react';
import type { MasteryStatus, StudyModule } from '../types';

export function ConceptMap({
  module,
  activeIndex,
  mastery,
  onSelect
}: {
  module: StudyModule;
  activeIndex: number;
  mastery: Record<string, MasteryStatus>;
  onSelect: (index: number) => void;
}) {
  const mastered = module.nodes.filter((node) => mastery[node.id] === 'mastered').length;
  const percent = module.nodes.length ? mastered / module.nodes.length : 0;

  return (
    <section className="card card-pad stack gap-4" aria-labelledby="map-title">
      <div className="row spread row-wrap">
        <span className="eyebrow" id="map-title">
          <Compass size={12} aria-hidden="true" /> The path
        </span>
        <span className="tiny faint">
          {mastered} of {module.nodes.length} mastered
        </span>
      </div>

      <div className="map-scroll">
        <div className="stepper" role="group" aria-label="Concepts in this deck">
          {module.nodes.map((node, index) => {
            const status = mastery[node.id] ?? 'not_started';
            const label = node.title.replace(/^\d+[.)]\s*/, '');
            return (
              <button
                key={node.id}
                type="button"
                className="step"
                data-status={status}
                data-active={index === activeIndex}
                aria-current={index === activeIndex ? 'step' : undefined}
                onClick={() => onSelect(index)}
                title={label}
              >
                <span className="step-line" aria-hidden="true" />
                <span className="step-dot" aria-hidden="true">
                  {status === 'mastered' ? <Check size={14} strokeWidth={3} /> : index + 1}
                </span>
                <span className="step-label">{label}</span>
                <span className="step-meta">
                  {status === 'mastered' ? 'Mastered' : status === 'in_progress' ? 'In progress' : 'Not started'}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="stack gap-2">
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={Math.round(percent * 100)}
          aria-label="Deck progress"
        >
          <div className="progress-fill" style={{ width: `${percent * 100}%` }} />
        </div>
        <div className="row spread tiny faint">
          <span>{module.subject} · about {module.estimatedMinutes} min</span>
          <span>{Math.round(percent * 100)}%</span>
        </div>
      </div>
    </section>
  );
}
