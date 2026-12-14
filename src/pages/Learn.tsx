import { useEffect, useMemo, useRef } from 'react';
import { ArrowRight, BookOpen, CalendarClock, Compass, Pause, Plus, Volume2, Wind } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { DeckPicker } from '../components/DeckPicker';
import { Lesson } from '../components/Lesson';
import { CoachRail } from '../components/CoachRail';
import { ConceptGlyph } from '../components/ConceptArt';
import { StudyNotes } from '../components/StudyNotes';
import { TIER_META } from '../lib/engine';
import { dueIn, isDue } from '../lib/plan';
import { ROUTES, useRoute, navigate } from '../lib/router';
import { useStudy, useStudyClock } from '../lib/store';
import { useSpeech } from '../lib/hooks';

export function LearnPage() {
  const {
    activeModule,
    activeNode,
    nodeIndex,
    tier,
    settings,
    masteryOf,
    mastery,
    selectNode,
    updateSettings,
    markMastered,
    openPractice,
    reviewFor
  } = useStudy();
  const route = useRoute();
  const oneBreath = route.view === 'breath';
  const breathTitle = useRef<HTMLHeadingElement>(null);
  const learnToggle = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const speech = useSpeech(settings.voiceRate);

  useStudyClock('read', activeModule.id);

  const breathText = useMemo(
    () =>
      activeNode
        ? `${activeNode.title.replace(/^\d+[.)]\s*/, '')}. ${activeNode.lowBattery}`
        : '',
    [activeNode]
  );

  useEffect(() => {
    if (oneBreath) breathTitle.current?.focus({ preventScroll: true });
  }, [oneBreath, activeNode?.id]);

  useEffect(() => {
    if (!oneBreath && returnFocus.current) {
      returnFocus.current = false;
      learnToggle.current?.focus({ preventScroll: true });
    }
  }, [oneBreath]);

  // Speech must not keep reading a card after the student unfolds or moves on.
  useEffect(() => {
    speech.stop();
  }, [activeNode?.id, oneBreath, speech.stop]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName) || target.isContentEditable) return;
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      if (document.querySelector('[role="dialog"]')) return;
      if (oneBreath) return; // Keep the quiet view still.
      if (event.key === 'ArrowRight') selectNode(nodeIndex + 1);
      if (event.key === 'ArrowLeft') selectNode(nodeIndex - 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [nodeIndex, oneBreath, selectNode]);

  if (!activeNode) {
    return (
      <>
        <PageHeader
          eyebrow="Learn"
          title="This deck has no cards"
          lede="Make a deck from your notes. CogniPace finds the ideas and writes the cards for you."
        />
        <div className="empty stack gap-3">
          <p className="small">Nothing to read here yet.</p>
          <a className="btn btn-primary" href={`#${ROUTES.build}`} style={{ alignSelf: 'center' }}>
            <Plus size={15} aria-hidden="true" /> Build a deck
          </a>
        </div>
      </>
    );
  }

  const review = reviewFor(activeNode.id);
  const reviewDays = dueIn(review);
  const reviewChip = !review
    ? 'New card'
    : isDue(review)
      ? 'Due for review'
      : reviewDays === 0
        ? 'Due today'
        : `Review in ${reviewDays} day${reviewDays === 1 ? '' : 's'}`;

  const setBreath = (next: boolean, restoreFocus = false) => {
    returnFocus.current = restoreFocus;
    navigate('learn', {
      deckId: activeModule.id,
      conceptIndex: nodeIndex,
      view: next ? 'breath' : undefined
    });
  };

  return (
    <>
      <PageHeader
        eyebrow={
          oneBreath ? (
            <>
              <Wind size={12} aria-hidden="true" /> One-breath view
            </>
          ) : (
            <>
              {activeModule.subject} · Concept {nodeIndex + 1} of {activeModule.nodes.length}
            </>
          )
        }
        title={oneBreath ? 'Just this one idea.' : activeModule.title}
        lede={oneBreath ? undefined : `${TIER_META[tier].name} cards, matched to your energy.`}
        meta={
          oneBreath ? (
            <span className="chip chip-sm breath-meta">
              {activeModule.subject} · concept {nodeIndex + 1} of {activeModule.nodes.length}
            </span>
          ) : (
            <>
              <span className="chip chip-sm">{TIER_META[tier].minutes} min sprint</span>
              <span className="chip chip-sm">
                <CalendarClock size={12} aria-hidden="true" /> {reviewChip}
              </span>
              <a className="chip chip-sm" href={`#${ROUTES.path}`}>
                <Compass size={12} aria-hidden="true" /> See the full path
              </a>
            </>
          )
        }
        actions={
          <div className={`learn-actions ${oneBreath ? 'breath-actions' : ''}`}>
            <button
              ref={learnToggle}
              type="button"
              className={`btn btn-sm ${oneBreath ? 'btn-primary' : 'btn-ghost'}`}
              onClick={() => setBreath(!oneBreath)}
            >
              <Wind size={14} aria-hidden="true" /> {oneBreath ? 'Full card' : 'One-breath'}
            </button>
            <DeckPicker />
          </div>
        }
      />

      {oneBreath ? (
        <section className="one-breath-wrap" aria-labelledby="one-breath-title">
          <div className="one-breath-card">
            <div className="one-breath-top">
              <ConceptGlyph node={activeNode} deck={activeModule} className="one-breath-glyph" />
              <span className="eyebrow">The whole idea</span>
              {speech.supported ? (
                <button
                  type="button"
                  className="btn btn-icon btn-ghost one-breath-speech"
                  onClick={() => speech.toggle(breathText)}
                  aria-label={
                    speech.state === 'playing'
                      ? 'Pause reading'
                      : speech.state === 'paused'
                        ? 'Resume reading'
                        : 'Read this card aloud'
                  }
                  title={speech.state === 'playing' ? 'Pause reading' : 'Read aloud'}
                >
                  {speech.state === 'playing' ? <Pause size={16} /> : <Volume2 size={16} />}
                </button>
              ) : null}
            </div>
            <h2
              className="one-breath-title"
              id="one-breath-title"
              ref={breathTitle}
              tabIndex={-1}
            >
              {activeNode.title.replace(/^\d+[.)]\s*/, '')}
            </h2>
            <p className="one-breath-text">{activeNode.lowBattery}</p>
            <div className="one-breath-rule" aria-hidden="true" />
            <p className="one-breath-note">One real minute. Your place stays.</p>
            <div className="one-breath-actions">
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => setBreath(false, true)}
              >
                <BookOpen size={15} aria-hidden="true" /> Unfold card
              </button>
              <a className="btn btn-ghost" href="#/">
                Done <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        </section>
      ) : (
        <div className="learn-layout">
          <Lesson
            module={activeModule}
            node={activeNode}
            index={nodeIndex}
            tier={tier}
            settings={settings}
            mastery={masteryOf}
            onSelectNode={selectNode}
            onLanguage={(code) => updateSettings({ language: code })}
            onMastered={markMastered}
            onPractice={openPractice}
            onSettings={() => navigate('settings')}
          />
          <aside className="learn-rail">
            <StudyNotes nodeId={activeNode.id} />
            <CoachRail />
          </aside>
        </div>
      )}

      <p className="sr-only" aria-live="polite">
        Concept {nodeIndex + 1} of {activeModule.nodes.length}: {activeNode.title}
        {mastery[activeNode.id] === 'mastered' ? ', mastered' : ''}
      </p>
    </>
  );
}
