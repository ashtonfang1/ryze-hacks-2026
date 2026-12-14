import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Check,
  HelpCircle,
  Languages,
  Lightbulb,
  Loader2,
  Pause,
  Play,
  Sparkles,
  Square,
  Volume2,
  Wand2,
  X
} from 'lucide-react';
import type { ConceptNode, Interest, JargonTerm, MasteryStatus, Settings, StudyModule, Tier } from '../types';
import {
  BRIDGE_INTRO,
  INTERESTS,
  LANGUAGES,
  aiAnalogy,
  aiTranslate,
  analogyKit,
  cardFor,
  glossaryFor,
  simplify
} from '../lib/engine';
import { useFocusTrap, useSpeech } from '../lib/hooks';
import { RichText } from './Bits';
import { ConceptArt } from './ConceptArt';

interface LessonProps {
  module: StudyModule;
  node: ConceptNode;
  index: number;
  tier: Tier;
  settings: Settings;
  mastery: MasteryStatus;
  onSelectNode: (index: number) => void;
  onLanguage: (code: string) => void;
  onMastered: (nodeId: string) => void;
  onPractice: (tab: 'quiz' | 'feynman') => void;
  onSettings: () => void;
}

export function Lesson({
  module,
  node,
  index,
  tier,
  settings,
  mastery,
  onSelectNode,
  onLanguage,
  onMastered,
  onPractice,
  onSettings
}: LessonProps) {
  const card = cardFor(node, tier);
  const speech = useSpeech(settings.voiceRate);
  const nodeIdRef = useRef(node.id);
  nodeIdRef.current = node.id;

  const [plain, setPlain] = useState(false);
  const [term, setTerm] = useState<JargonTerm | null>(null);
  const [interest, setInterest] = useState<Interest>('Gaming');
  const [aiBusy, setAiBusy] = useState(false);
  const [aiError, setAiError] = useState('');
  const [aiAnalogyText, setAiAnalogyText] = useState('');
  const [bridge, setBridge] = useState<{ nativeExplanation: string; glossary: { term: string; native: string }[] } | null>(
    null
  );
  const [bridgeBusy, setBridgeBusy] = useState(false);
  const [bridgeError, setBridgeError] = useState('');

  const body = plain ? simplify(card.body) : card.body;
  const readText = useMemo(
    () =>
      `${node.title.replace(/^\d+[.)]\s*/, '')}. ${body}${card.takeaways.length ? ` ${card.takeaways.join('. ')}` : ''}`,
    [node.title, body, card.takeaways]
  );

  const kit = useMemo(() => analogyKit(node, interest), [node, interest]);
  const localGlossary = useMemo(() => glossaryFor(module.jargon, settings.language), [module.jargon, settings.language]);
  const language = LANGUAGES.find((item) => item.code === settings.language);

  useEffect(() => {
    setPlain(false);
    setAiAnalogyText('');
    setAiError('');
    setBridge(null);
    setBridgeError('');
    speech.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [node.id, tier]);

  useEffect(() => {
    setBridge(null);
    setBridgeError('');
  }, [settings.language]);

  const wordCount = body.split(/\s+/).filter(Boolean).length;

  const runAiAnalogy = async () => {
    const requestFor = node.id;
    setAiBusy(true);
    setAiError('');
    try {
      const text = await aiAnalogy({
        apiKey: settings.apiKey,
        concept: node.title,
        summary: node.steady.summary,
        interest
      });
      if (nodeIdRef.current !== requestFor) return;
      setAiAnalogyText(text.trim());
    } catch (error) {
      if (nodeIdRef.current !== requestFor) return;
      setAiAnalogyText('');
      setAiError((error as Error).message);
    } finally {
      setAiBusy(false);
    }
  };

  const runTranslate = async () => {
    const requestFor = node.id;
    const requestedLanguage = settings.language;
    setBridgeBusy(true);
    setBridgeError('');
    try {
      const result = await aiTranslate({
        apiKey: settings.apiKey,
        languageLabel: language?.label ?? 'Spanish',
        title: node.title,
        text: `${body} ${card.takeaways.join(' ')}`
      });
      if (nodeIdRef.current !== requestFor || settings.language !== requestedLanguage) return;
      setBridge(result);
    } catch (error) {
      if (nodeIdRef.current !== requestFor) return;
      setBridgeError((error as Error).message);
    } finally {
      setBridgeBusy(false);
    }
  };

  return (
    <article className="card lesson" aria-labelledby="lesson-title">
      <div className="lesson-visual">
        <ConceptArt node={node} deck={module} />
      </div>

      <div className="lesson-body stack gap-5">
        <div className="stack gap-3">
          <div className="row spread row-wrap gap-2">
            <span className="eyebrow">
              {module.subject} · Concept {index + 1} of {module.nodes.length}
            </span>
            {mastery === 'mastered' ? (
              <span className="chip chip-sm chip-accent">
                <Check size={12} aria-hidden="true" /> Mastered
              </span>
            ) : null}
          </div>
          <h2 className="title-xl" id="lesson-title">
            {node.title.replace(/^\d+[.)]\s*/, '')}
          </h2>
          <div className="row row-wrap gap-2">
            <button
              type="button"
              className="btn btn-sm"
              onClick={() => speech.toggle(readText)}
              disabled={!speech.supported}
              title={speech.supported ? 'Read this card aloud' : 'Your browser has no speech voice'}
            >
              {speech.state === 'playing' ? <Pause size={14} /> : <Play size={14} />}
              {speech.state === 'playing' ? 'Pause' : speech.state === 'paused' ? 'Resume' : 'Read aloud'}
            </button>
            {speech.state !== 'idle' ? (
              <button type="button" className="btn btn-sm btn-ghost" onClick={speech.stop} aria-label="Stop reading">
                <Square size={13} /> Stop
              </button>
            ) : null}
            <span className="row gap-2 tiny faint" aria-hidden="true">
              <Volume2 size={13} /> {settings.voiceRate.toFixed(2)}×
            </span>
            <span className="topbar-grow" />
            <span className="tiny faint">~{Math.max(1, Math.round(wordCount / 190))} min read</span>
          </div>
        </div>

        <div className="stack gap-3">
          <div className="row row-wrap spread">
            <span className="eyebrow">{card.label}</span>
            <div className="row gap-2">
              <button
                type="button"
                className="chip chip-sm"
                aria-pressed={plain}
                onClick={() => setPlain((value) => !value)}
                title="Swap long clauses for short, plain sentences"
              >
                <Wand2 size={12} aria-hidden="true" /> Plain words
              </button>
              <label className="chip chip-sm" style={{ cursor: 'pointer' }}>
                <Languages size={12} aria-hidden="true" />
                <span className="sr-only">Bridge language</span>
                <select
                  value={settings.language}
                  onChange={(event) => onLanguage(event.target.value)}
                  style={{
                    border: 0,
                    background: 'transparent',
                    fontSize: '0.72rem',
                    fontWeight: 600,
                    cursor: 'pointer',
                    maxWidth: 108
                  }}
                  aria-label="Bridge language"
                >
                  {LANGUAGES.map((item) => (
                    <option key={item.code} value={item.code}>
                      {item.native}
                    </option>
                  ))}
                </select>
              </label>
            </div>
          </div>

          <div className={`reading ${tier === 'low' ? 'reading-lg' : ''}`}>
            <RichText text={body} jargon={module.jargon} bionic={settings.bionic} onTerm={setTerm} />
          </div>

          {card.takeaways.length ? (
            <ul className="takeaways">
              {card.takeaways.map((takeaway) => (
                <li key={takeaway}>
                  <span className="tick" aria-hidden="true">
                    <Check size={11} strokeWidth={3} />
                  </span>
                  <span>
                    <RichText text={takeaway} jargon={module.jargon} bionic={settings.bionic} onTerm={setTerm} />
                  </span>
                </li>
              ))}
            </ul>
          ) : null}

          {card.analogy ? (
            <div className="callout">
              <div className="callout-title">
                <Lightbulb size={13} aria-hidden="true" /> Like this
              </div>
              <p>{card.analogy}</p>
            </div>
          ) : null}

          {card.trap ? (
            <div className="callout" data-tone="warn">
              <div className="callout-title">
                <HelpCircle size={13} aria-hidden="true" /> Where students lose marks
              </div>
              <p>{card.trap}</p>
            </div>
          ) : null}

          {card.prompt ? (
            <div className="callout" data-tone="deep">
              <div className="callout-title">
                <Sparkles size={13} aria-hidden="true" /> Try this in your head
              </div>
              <p>{card.prompt}</p>
              <button
                type="button"
                className="btn btn-sm btn-soft"
                style={{ marginTop: 10 }}
                onClick={() => onPractice('feynman')}
              >
                Explain it back <ArrowRight size={13} />
              </button>
            </div>
          ) : null}
        </div>

        <hr className="hr" />

        <div className="row row-wrap spread gap-3">
          <div className="row gap-2">
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => onSelectNode(index - 1)}
              disabled={index === 0}
              aria-label="Previous concept"
            >
              <ArrowLeft size={16} />
            </button>
            <button
              type="button"
              className="btn btn-icon"
              onClick={() => onSelectNode(index + 1)}
              disabled={index >= module.nodes.length - 1}
              aria-label="Next concept"
            >
              <ArrowRight size={16} />
            </button>
            <span className="tiny faint">Use ← → on your keyboard</span>
          </div>

          <div className="row row-wrap gap-2">
            {mastery !== 'mastered' ? (
              <button type="button" className="btn" onClick={() => onMastered(node.id)}>
                <Check size={15} /> Mark as mastered
              </button>
            ) : (
              <button type="button" className="btn btn-ghost" onClick={() => onPractice('quiz')}>
                <BookOpen size={15} /> Check yourself
              </button>
            )}
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onSelectNode(Math.min(index + 1, module.nodes.length - 1))}
              disabled={index >= module.nodes.length - 1}
            >
              Next concept <ArrowRight size={15} />
            </button>
          </div>
        </div>
      </div>

      <div className="lesson-body" style={{ borderTop: '1px solid var(--line)', background: 'var(--surface-2)', paddingTop: 18 }}>
        <div className="panel-grid">
          <section className="tool-card" aria-labelledby="rescue-title">
            <div className="tool-head">
              <span className="tool-title" id="rescue-title">
                <Lightbulb size={14} aria-hidden="true" /> Rescue kit
              </span>
              <span className="chip chip-sm">{settings.apiKey ? 'AI on' : 'Works offline'}</span>
            </div>
            <p className="tiny faint" style={{ marginTop: -4 }}>
              Stuck? Same idea, your world.
            </p>
            <div className="row row-wrap gap-2" role="group" aria-label="Pick an interest">
              {INTERESTS.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="chip chip-sm"
                  aria-pressed={interest === item}
                  onClick={() => {
                    setInterest(item);
                    setAiAnalogyText('');
                  }}
                >
                  {item}
                </button>
              ))}
            </div>
            {aiAnalogyText ? (
              <div className="callout">
                <div className="callout-title">
                  <Sparkles size={12} aria-hidden="true" /> AI take, through {interest}
                </div>
                <p>{aiAnalogyText}</p>
              </div>
            ) : (
              <div className="stack gap-2">
                <p className="tool-body">{kit.lead}</p>
                <ul className="glossary">
                  {kit.beats.map((beat) => (
                    <li key={beat.label}>
                      <span className="faint" style={{ flex: '0 0 34%' }}>
                        {beat.label}
                      </span>
                      <span style={{ textAlign: 'left' }}>{beat.text}</span>
                    </li>
                  ))}
                </ul>
                <p className="tiny faint">{kit.close}</p>
              </div>
            )}
            {aiError ? <p className="tiny" style={{ color: 'var(--bad)' }}>{aiError}</p> : null}
            <div className="row gap-2">
              <button
                type="button"
                className="btn btn-sm btn-soft"
                onClick={runAiAnalogy}
                disabled={aiBusy || !settings.apiKey}
                title={settings.apiKey ? 'Write a fresh analogy with Gemini' : 'Add a Gemini key in Settings'}
              >
                {aiBusy ? <Loader2 size={13} className="spin" /> : <Sparkles size={13} />}
                {aiBusy ? 'Writing…' : 'Fresh AI analogy'}
              </button>
              {!settings.apiKey ? (
                <button type="button" className="linklike" onClick={onSettings}>
                  Add a key
                </button>
              ) : null}
            </div>
          </section>

          <section className="tool-card" aria-labelledby="bridge-title">
            <div className="tool-head">
              <span className="tool-title" id="bridge-title">
                <Languages size={14} aria-hidden="true" /> Language bridge
              </span>
              <span className="chip chip-sm">{language?.native ?? 'English'}</span>
            </div>
            {settings.language === 'en' ? (
              <>
                <p className="tool-body">Tap a word for a plain meaning. English exam terms stay.</p>
                <div className="row row-wrap gap-2">
                  {module.jargon.slice(0, 5).map((item) => (
                    <button key={item.term} type="button" className="chip chip-sm" onClick={() => setTerm(item)}>
                      {item.term}
                    </button>
                  ))}
                </div>
              </>
            ) : (
              <>
                <p className="tool-body">{BRIDGE_INTRO[settings.language] ?? BRIDGE_INTRO.es}</p>
                {localGlossary.length || bridge?.glossary.length ? (
                  <div className="translate-box">
                    <ul className="glossary">
                      {(bridge?.glossary.length ? bridge.glossary : localGlossary).map((item) => (
                        <li key={item.term}>
                          <span>{item.term}</span>
                          <span className="native">{item.native}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : (
                  <p className="tiny faint">No translated key words yet. Add a Gemini key for a full translation.</p>
                )}
                {bridge?.nativeExplanation ? (
                  <div className="callout">
                    <div className="callout-title">
                      <Languages size={12} aria-hidden="true" /> {language?.native}
                    </div>
                    <p dir={settings.language === 'ar' ? 'rtl' : 'ltr'}>{bridge.nativeExplanation}</p>
                  </div>
                ) : null}
                {bridgeError ? (
                  <p className="tiny" style={{ color: 'var(--bad)' }}>
                    {bridgeError}
                  </p>
                ) : null}
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={runTranslate}
                  disabled={bridgeBusy || !settings.apiKey}
                  title={settings.apiKey ? 'Translate this card with Gemini' : 'Add a Gemini key in Settings'}
                >
                  {bridgeBusy ? <Loader2 size={13} className="spin" /> : <Languages size={13} />}
                  {bridgeBusy ? 'Translating…' : 'Translate this card'}
                </button>
                {!settings.apiKey ? <p className="tiny faint">Needs a Gemini key in Settings.</p> : null}
              </>
            )}
          </section>
        </div>

        {settings.bionic || settings.dyslexia ? (
          <p className="tiny faint" style={{ marginTop: 12 }}>
            Reading aids are on. Change them any time in Settings.
          </p>
        ) : null}
      </div>

      {term ? <TermDialog term={term} onClose={() => setTerm(null)} /> : null}
    </article>
  );
}

function TermDialog({ term, onClose }: { term: JargonTerm; onClose: () => void }) {
  const dialogRef = useFocusTrap<HTMLDivElement>(true, onClose);
  return (
    <div
      className="overlay"
      data-align="center"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal" role="dialog" aria-modal="true" aria-labelledby="term-name" ref={dialogRef} style={{ padding: 22 }}>
        <div className="row spread gap-3">
          <div className="stack" style={{ gap: 2 }}>
            <span className="eyebrow">
              <HelpCircle size={12} aria-hidden="true" /> Word decoder
            </span>
            <h3 className="title-md" id="term-name">
              {term.term}
            </h3>
          </div>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close">
            <X size={18} />
          </button>
        </div>
        <div className="stack gap-4" style={{ marginTop: 14 }}>
          <p className="reading" style={{ fontSize: '0.98rem' }}>
            {term.definition}
          </p>
          {term.analogy ? (
            <div className="callout">
              <div className="callout-title">
                <Lightbulb size={12} aria-hidden="true" /> In plain terms
              </div>
              <p>{term.analogy}</p>
            </div>
          ) : null}
          <div className="hint">
            <BookOpen size={15} aria-hidden="true" />
            <span>
              Say the definition out loud once, then close this and finish the card. Recall beats rereading.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
