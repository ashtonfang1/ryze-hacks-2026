import { ArrowRight, CalendarClock, Check, Compass } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DeckPicker } from '../components/DeckPicker';
import { ConceptMap } from '../components/ConceptMap';
import { TIER_META } from '../lib/engine';
import { dueIn, isDue } from '../lib/plan';
import { useStudy } from '../lib/store';

export function PathPage() {
  const { activeModule, activeNode, nodeIndex, mastery, masteredCount, openNode, tier, reviewFor, deckStats } =
    useStudy();
  const total = activeModule.nodes.length;
  const stats = deckStats(activeModule);

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Compass size={12} aria-hidden="true" /> Concept path
          </>
        }
        title={activeModule.title}
        lede="See the whole deck before you start. Each concept builds on the one above it, and the schedule shows what is due."
        meta={
          <>
            <span className="chip chip-sm">
              {masteredCount} of {total} mastered
            </span>
            <span className={stats.due ? 'chip chip-sm chip-accent' : 'chip chip-sm'}>
              <CalendarClock size={12} aria-hidden="true" /> {stats.due ? `${stats.due} due` : 'Nothing due'}
            </span>
            <span className="chip chip-sm">{TIER_META[tier].name} depth</span>
            <span className="chip chip-sm">{activeModule.quiz.length} recall questions</span>
          </>
        }
        actions={<DeckPicker />}
      />

      <div className="stack gap-4">
        <ConceptMap
          module={activeModule}
          activeIndex={nodeIndex}
          mastery={mastery}
          onSelect={openNode}
        />

        <section className="card card-pad stack gap-2" aria-labelledby="concept-list-title">
          <div className="row spread gap-2">
            <span className="eyebrow" id="concept-list-title">
              Concepts in order
            </span>
            <span className="tiny faint">{activeNode ? 'Pick any card to open it' : 'No cards yet'}</span>
          </div>

          <ol className="path-list">
            {activeModule.nodes.map((node, index) => {
              const status = mastery[node.id] ?? 'not_started';
              const review = reviewFor(node.id);
              const reviewDays = dueIn(review);
              const reviewLabel = !review
                ? 'New'
                : isDue(review)
                  ? 'Due now'
                  : reviewDays === 0
                    ? 'Due today'
                    : `Review in ${reviewDays} day${reviewDays === 1 ? '' : 's'}`;
              const prerequisites = node.prerequisites
                .map((id) => activeModule.nodes.find((item) => item.id === id)?.title.replace(/^\d+[.)]\s*/, ''))
                .filter(Boolean);
              return (
                <li className="path-row" key={node.id} data-active={index === nodeIndex}>
                  <span className="path-num" data-status={status} aria-hidden="true">
                    {status === 'mastered' ? <Check size={14} strokeWidth={3} /> : index + 1}
                  </span>
                  <span className="path-copy">
                    <span className="path-title">{node.title.replace(/^\d+[.)]\s*/, '')}</span>
                    <span className="path-summary">{node.steady.summary}</span>
                    <span className="path-meta">
                      {status === 'mastered' ? 'Mastered' : status === 'in_progress' ? 'In progress' : 'Not started'}
                      {' · '}
                      <span className={isDue(review) || reviewDays === 0 ? 'due-now' : undefined}>{reviewLabel}</span>
                      {prerequisites.length ? ` · builds on ${prerequisites.join(', ')}` : ''}
                    </span>
                  </span>
                  <button type="button" className="btn btn-sm" onClick={() => openNode(index)}>
                    Read card <ArrowRight size={13} aria-hidden="true" />
                  </button>
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </>
  );
}
