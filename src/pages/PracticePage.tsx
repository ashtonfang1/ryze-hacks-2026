import { Target } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DeckPicker } from '../components/DeckPicker';
import { Practice } from '../components/Practice';
import { TIER_META } from '../lib/engine';
import { ROUTES, navigate } from '../lib/router';
import { useStudy, useStudyClock } from '../lib/store';

export function PracticePage() {
  const {
    activeModule,
    activeNode,
    tier,
    settings,
    masteryOf,
    practiceTab,
    setPracticeTab,
    reviewSignal,
    missedIds,
    dueConcepts,
    markMastered,
    recordAttempt,
    openNode,
    shortenTo,
    notify,
    reviewDue
  } = useStudy();

  useStudyClock('practice', activeModule.id);

  if (!activeNode) {
    return (
      <>
        <PageHeader
          eyebrow="Practice"
          title="No questions yet"
          lede="Build a deck from your notes. Every deck comes with a recall check."
        />
        <div className="empty">
          <a className="btn btn-primary" href={`#${ROUTES.build}`}>
            Build a deck
          </a>
        </div>
      </>
    );
  }

  return (
    <>
      <PageHeader
        eyebrow={`${activeModule.subject} · Practice`}
        title="Pull it out of memory."
        lede={`${TIER_META[tier].name} mode: ${
          TIER_META[tier].options === 2 ? 'two choices per question' : 'four choices per question'
        }. Miss two in a row and the coach offers a reset instead of more questions.`}
        meta={
          <>
            <span className="chip chip-sm">{TIER_META[tier].minutes} min sprint</span>
            {dueConcepts.length ? (
              <button type="button" className="chip chip-sm chip-accent" onClick={reviewDue}>
                <Target size={12} aria-hidden="true" /> {dueConcepts.length} due · review first
              </button>
            ) : null}
            {missedIds.length ? (
              <span className="chip chip-sm chip-bad">
                <Target size={12} aria-hidden="true" /> {missedIds.length} to review
              </span>
            ) : null}
            <a className="chip chip-sm" href={`#${ROUTES.learn}`}>
              Back to the cards
            </a>
          </>
        }
        actions={<DeckPicker />}
      />

      <Practice
        module={activeModule}
        node={activeNode}
        tier={tier}
        settings={settings}
        mastery={masteryOf}
        tab={practiceTab}
        onTab={setPracticeTab}
        reviewSignal={reviewSignal}
        missedIds={missedIds}
        onMastered={markMastered}
        onAttempt={recordAttempt}
        onLearn={openNode}
        onShorten={shortenTo}
        onCalm={() => navigate('reset')}
        notify={notify}
      />
    </>
  );
}
