import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  CircleAlert,
  HelpCircle,
  Lightbulb,
  Loader2,
  Mic,
  RotateCcw,
  Sparkles,
  Target,
  Wind
} from 'lucide-react';
import type { ConceptNode, FeynmanFeedback, MasteryStatus, QuizAttempt, QuizItem, Settings, StudyModule, Tier } from '../types';
import { cardFor, evaluateExplanation } from '../lib/engine';
import { useSpeechRecognition } from '../lib/hooks';
import { Ring } from './Bits';

const LETTERS = ['A', 'B', 'C', 'D'];

interface PracticeProps {
  module: StudyModule;
  node: ConceptNode;
  tier: Tier;
  settings: Settings;
  mastery: MasteryStatus;
  tab: 'quiz' | 'feynman';
  onTab: (tab: 'quiz' | 'feynman') => void;
  reviewSignal: number;
  missedIds: string[];
  onMastered: (nodeId: string) => void;
  onAttempt: (attempt: QuizAttempt) => void;
  onLearn: (index: number) => void;
  onShorten: (nodeId?: string) => void;
  onCalm: () => void;
  notify: (message: string) => void;
}

export function Practice({
  module,
  node,
  tier,
  settings,
  mastery,
  tab,
  onTab,
  reviewSignal,
  missedIds,
  onMastered,
  onAttempt,
  onLearn,
  onShorten,
  onCalm,
  notify
}: PracticeProps) {
  const missedQuestions = useMemo(
    () => module.quiz.filter((item) => missedIds.includes(item.id)),
    [module.quiz, missedIds]
  );

  const selectTab = (next: 'quiz' | 'feynman') => {
    onTab(next);
    window.requestAnimationFrame(() =>
      document.getElementById(next === 'quiz' ? 'tab-quiz' : 'tab-feynman')?.focus()
    );
  };

  const onTabKey = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!['ArrowRight', 'ArrowLeft', 'Home', 'End'].includes(event.key)) return;
    event.preventDefault();
    selectTab(event.key === 'ArrowRight' || event.key === 'End' ? 'feynman' : 'quiz');
  };

  return (
    <div className="narrow stack gap-5">
      <div className="row row-wrap gap-3">
        <div className="tabs" role="tablist" aria-label="Practice mode" onKeyDown={onTabKey}>
          <button
            type="button"
            role="tab"
            id="tab-quiz"
            aria-selected={tab === 'quiz'}
            aria-controls="panel-quiz"
            tabIndex={tab === 'quiz' ? 0 : -1}
            onClick={() => selectTab('quiz')}
          >
            Recall check
          </button>
          <button
            type="button"
            role="tab"
            id="tab-feynman"
            aria-selected={tab === 'feynman'}
            aria-controls="panel-feynman"
            tabIndex={tab === 'feynman' ? 0 : -1}
            onClick={() => selectTab('feynman')}
          >
            Explain it back
          </button>
        </div>
        {missedQuestions.length ? (
          <span className="chip chip-sm chip-bad">
            <Target size={12} aria-hidden="true" /> {missedQuestions.length} to review
          </span>
        ) : null}
      </div>

      {tab === 'quiz' ? (
        <QuizPanel
          key={module.id}
          module={module}
          tier={tier}
          missedQuestions={missedQuestions}
          reviewSignal={reviewSignal}
          onAttempt={onAttempt}
          onLearn={onLearn}
          onShorten={onShorten}
          onCalm={onCalm}
          notify={notify}
        />
      ) : (
        <FeynmanPanel
          key={`${module.id}-${node.id}`}
          module={module}
          node={node}
          settings={settings}
          mastery={mastery}
          onMastered={onMastered}
          notify={notify}
        />
      )}

      <section className="card card-pad stack gap-3" aria-labelledby="how-title">
        <span className="eyebrow" id="how-title">
          <Lightbulb size={12} aria-hidden="true" /> Why this works
        </span>
        <p className="small muted">
          Retrieval practice beats rereading. Each check asks you to pull the idea out of memory, then shows the card
          again if you miss it. At low energy the check drops to two options so the task still fits your working memory.
        </p>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */

function QuizPanel({
  module,
  tier,
  missedQuestions,
  reviewSignal,
  onAttempt,
  onLearn,
  onShorten,
  onCalm,
  notify
}: {
  module: StudyModule;
  tier: Tier;
  missedQuestions: QuizItem[];
  reviewSignal: number;
  onAttempt: (attempt: QuizAttempt) => void;
  onLearn: (index: number) => void;
  onShorten: (nodeId?: string) => void;
  onCalm: () => void;
  notify: (message: string) => void;
}) {
  const [queue, setQueue] = useState<QuizItem[]>(module.quiz);
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<number | null>(null);
  const [submitted, setSubmitted] = useState(false);
  const [results, setResults] = useState<{ id: string; correct: boolean; seconds: number; chosen: number }[]>([]);
  const [finished, setFinished] = useState(false);
  const [streakMiss, setStreakMiss] = useState(0);
  const [showFour, setShowFour] = useState(tier !== 'low');
  const [reviewUsed, setReviewUsed] = useState(0);
  const startedAt = useRef(Date.now());

  useEffect(() => {
    setShowFour(tier !== 'low');
    setSelected(null);
    setSubmitted(false);
    startedAt.current = Date.now();
  }, [tier]);

  useEffect(() => {
    if (reviewSignal === 0 || reviewSignal === reviewUsed) return;
    setReviewUsed(reviewSignal);
    if (missedQuestions.length) {
      setQueue(missedQuestions);
      setIndex(0);
      setSelected(null);
      setSubmitted(false);
      setResults([]);
      setFinished(false);
      setStreakMiss(0);
      startedAt.current = Date.now();
    }
  }, [reviewSignal, reviewUsed, missedQuestions]);

  const item = queue[index];
  const useTwo = !showFour && item?.options2?.length === 2;
  const options = useTwo ? item.options2 : item.options4;
  const correctIndex = useTwo ? item.correct2 : item.correct4;
  const correctSoFar = results.filter((result) => result.correct).length;
  const nodeTitle = item ? module.nodes.find((n) => n.id === item.nodeId)?.title.replace(/^\d+[.)]\s*/, '') : '';

  if (finished) {
    const total = results.length;
    const score = total ? correctSoFar / total : 0;
    const missed = results.filter((r) => !r.correct);
    const avg = total ? Math.round(results.reduce((sum, r) => sum + r.seconds, 0) / total) : 0;
    return (
      <section className="card card-pad stack gap-5" aria-labelledby="recap-title">
        <div className="row row-wrap gap-4">
          <Ring value={score} size={92} stroke={7} label={`${Math.round(score * 100)} percent correct`}>
            {Math.round(score * 100)}%
          </Ring>
          <div className="stack" style={{ gap: 3 }}>
            <span className="eyebrow">Session recap</span>
            <h2 className="title-md" id="recap-title">
              {score >= 0.75 ? 'That is solid recall.' : score >= 0.5 ? 'Half of it stuck.' : 'Good data, not a bad student.'}
            </h2>
            <p className="small muted">
              {correctSoFar} of {total} correct · {avg}s per question
              {score < 0.5 ? ' · try the low-energy card before the next round.' : ''}
            </p>
          </div>
        </div>

        {missed.length ? (
          <div className="stack gap-1">
            <span className="eyebrow">
              <CircleAlert size={12} aria-hidden="true" /> Pull these back up
            </span>
            <p className="tiny faint">Each miss returns in ten minutes. A correct retry moves it further out.</p>
            {missed.map((result) => {
              const question = queue.find((q) => q.id === result.id);
              if (!question) return null;
              return (
                <div className="review-item" key={result.id}>
                  <HelpCircle size={15} className="faint" aria-hidden="true" style={{ marginTop: 2, flex: 'none' }} />
                  <div>
                    <div style={{ color: 'var(--ink)' }}>{question.question}</div>
                    <div className="tiny faint" style={{ marginTop: 3 }}>
                      Answer: {question.options4[question.correct4]}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="hint">
            <CheckCircle2 size={16} aria-hidden="true" />
            <span>Every question correct. Move to Explain it back to lock the idea in.</span>
          </div>
        )}

        <div className="row row-wrap gap-2">
          {missed.length ? (
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => {
                setQueue(missed.map((r) => queue.find((q) => q.id === r.id)!).filter(Boolean));
                setIndex(0);
                setResults([]);
                setFinished(false);
                setSelected(null);
                setSubmitted(false);
                setStreakMiss(0);
                startedAt.current = Date.now();
              }}
            >
              <RotateCcw size={15} /> Retry the {missed.length} I missed
            </button>
          ) : null}
          <button
            type="button"
            className="btn"
            onClick={() => {
              setQueue(module.quiz);
              setIndex(0);
              setResults([]);
              setFinished(false);
              setSelected(null);
              setSubmitted(false);
              setStreakMiss(0);
              startedAt.current = Date.now();
            }}
          >
            Start the whole check again
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => onLearn(0)}>
            <ArrowLeft size={15} /> Back to the cards
          </button>
        </div>
      </section>
    );
  }

  if (!item) {
    return (
      <section className="card card-pad">
        <p className="muted">This deck has no questions yet.</p>
      </section>
    );
  }

  const submit = () => {
    if (selected === null || submitted) return;
    const seconds = Math.max(1, Math.round((Date.now() - startedAt.current) / 1000));
    const correct = selected === correctIndex;
    setSubmitted(true);
    setResults((prev) => [...prev, { id: item.id, correct, seconds, chosen: selected }]);
    onAttempt({
      quizId: item.id,
      moduleId: module.id,
      nodeId: item.nodeId,
      correct,
      seconds,
      at: Date.now()
    });
    if (correct) {
      setStreakMiss(0);
      notify('Recall win. Say the reason out loud before you move on.');
    } else {
      setStreakMiss((value) => value + 1);
      notify('Not yet. Read the why below, then try it again later.');
    }
  };

  const next = () => {
    if (index + 1 >= queue.length) {
      setFinished(true);
      return;
    }
    setIndex(index + 1);
    setSelected(null);
    setSubmitted(false);
    startedAt.current = Date.now();
  };

  const chosenIsCorrect = selected === correctIndex;

  return (
    <section className="card card-pad stack gap-5" role="tabpanel" id="panel-quiz" aria-labelledby="tab-quiz">
      <div className="row spread row-wrap gap-3">
        <div className="quiz-dots" aria-hidden="true">
          {queue.map((q, i) => {
            const result = results.find((r) => r.id === q.id);
            const state = result ? (result.correct ? 'correct' : 'wrong') : i === index ? 'current' : 'todo';
            return <span className="quiz-dot" data-state={state} key={q.id} />;
          })}
        </div>
        <span className="tiny faint">
          Question {index + 1} of {queue.length} · {tier === 'low' ? '2-option mode' : '4-option mode'}
        </span>
      </div>

      <div className="stack gap-2">
        <span className="eyebrow">{nodeTitle || module.title}</span>
        <h2 className="title-md" id="quiz-heading">
          {item.question}
        </h2>
      </div>

      <form
        className="stack gap-4"
        onSubmit={(event) => {
          event.preventDefault();
          submitted ? next() : submit();
        }}
      >
        <div className="options" role="radiogroup" aria-labelledby="quiz-heading">
          {options.map((option, optionIndex) => {
            let state = selected === optionIndex ? 'selected' : 'idle';
            if (submitted) {
              if (optionIndex === correctIndex) state = 'correct';
              else if (optionIndex === selected) state = 'wrong';
              else state = 'idle';
            }
            return (
              <label className="option" data-state={state} key={option + optionIndex}>
                <input
                  className="sr-only"
                  type="radio"
                  name={`q-${item.id}`}
                  value={optionIndex}
                  checked={selected === optionIndex}
                  disabled={submitted}
                  onChange={() => setSelected(optionIndex)}
                />
                <span className="option-key" aria-hidden="true">
                  {LETTERS[optionIndex]}
                </span>
                <span>{option}</span>
                {submitted && optionIndex === correctIndex ? (
                  <Check size={17} style={{ marginLeft: 'auto', flex: 'none', color: 'var(--good)' }} aria-hidden="true" />
                ) : null}
              </label>
            );
          })}
        </div>

        {tier === 'low' ? (
          <button
            type="button"
            className="linklike"
            style={{ alignSelf: 'flex-start' }}
            onClick={() => setShowFour((value) => !value)}
          >
            {showFour ? 'Use two choices (easier on working memory)' : 'Show all four choices'}
          </button>
        ) : null}

        {submitted ? (
          <div className="feedback" data-tone={chosenIsCorrect ? 'good' : 'bad'}>
            <div className="feedback-head">
              {chosenIsCorrect ? (
                <>
                  <CheckCircle2 size={17} style={{ color: 'var(--good)' }} aria-hidden="true" /> Correct
                </>
              ) : (
                <>
                  <CircleAlert size={17} style={{ color: 'var(--bad)' }} aria-hidden="true" /> Not this time
                </>
              )}
            </div>
            <p className="small" aria-live="polite">
              {item.explanation}
            </p>
            <p className="tiny faint" style={{ marginTop: 6 }}>
              Correct answer: {options[correctIndex]}
            </p>
          </div>
        ) : null}

        {streakMiss >= 2 && !chosenIsCorrect && submitted ? (
          <div className="hint" style={{ borderColor: 'var(--accent-line)', background: 'var(--accent-soft)' }}>
            <Wind size={16} aria-hidden="true" />
            <span>
              Two misses in a row is a load signal, not a knowledge signal.{' '}
              <button type="button" className="linklike" onClick={onCalm}>
                Take the 60-second reset
              </button>{' '}
              or{' '}
              <button type="button" className="linklike" onClick={() => onShorten(item.nodeId)}>
                drop to the short card
              </button>
              .
            </span>
          </div>
        ) : null}

        <div className="row gap-2">
          {!submitted ? (
            <button type="submit" className="btn btn-primary" disabled={selected === null}>
              Check answer <ArrowRight size={15} />
            </button>
          ) : (
            <button type="submit" className="btn btn-primary">
              {index + 1 >= queue.length ? 'See results' : 'Next question'} <ArrowRight size={15} />
            </button>
          )}
          <span className="tiny faint">Pick with Tab, then press Enter to check.</span>
        </div>
      </form>
    </section>
  );
}

/* -------------------------------------------------------------------------- */

function FeynmanPanel({
  module,
  node,
  settings,
  mastery,
  onMastered,
  notify
}: {
  module: StudyModule;
  node: ConceptNode;
  settings: Settings;
  mastery: MasteryStatus;
  onMastered: (nodeId: string) => void;
  notify: (message: string) => void;
}) {
  const [text, setText] = useState('');
  const [feedback, setFeedback] = useState<FeynmanFeedback | null>(null);
  const [busy, setBusy] = useState(false);
  const mic = useSpeechRecognition((transcript) =>
    setText((prev) => (prev ? `${prev} ${transcript}` : transcript))
  );
  const card = cardFor(node, 'steady');
  const words = text.trim().split(/\s+/).filter(Boolean).length;

  const check = () => {
    if (words < 4) return;
    setBusy(true);
    window.setTimeout(() => {
      const result = evaluateExplanation(node, text, module.jargon);
      setFeedback(result);
      setBusy(false);
      notify(result.score >= 75 ? 'Strong explanation. Save it as mastered?' : 'One gap found. Read the tip, then try again.');
    }, 420);
  };

  return (
    <section className="card card-pad stack gap-5" role="tabpanel" id="panel-feynman" aria-labelledby="tab-feynman">
      <div className="stack gap-2">
        <span className="eyebrow">
          <Sparkles size={12} aria-hidden="true" /> Explain it back
        </span>
        <h2 className="title-md" id="feynman-heading">
          Teach “{node.title.replace(/^\d+[.)]\s*/, '')}” to a friend in your own words
        </h2>
        <p className="small muted">
          Write it from memory. The check looks for the key moves on this card, not perfect wording. It runs on your
          device, so nothing is sent anywhere.
        </p>
      </div>

      <div className="callout" data-tone="deep">
        <div className="callout-title">
          <Lightbulb size={12} aria-hidden="true" /> Keep these in mind
        </div>
        <p>{card.takeaways[0]}</p>
      </div>

      <div className="field">
        <label className="field-label" htmlFor="explain">
          Your explanation
        </label>
        <textarea
          id="explain"
          className="textarea"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="Start with: “This is basically…”"
          aria-describedby="explain-help"
        />
        <div className="row spread row-wrap gap-2" id="explain-help">
          <span className="help">{words} words · aim for 40–80</span>
          {mic.supported ? (
            <button type="button" className="btn btn-sm btn-ghost" onClick={mic.toggle} aria-pressed={mic.listening}>
              <Mic size={14} /> {mic.listening ? 'Listening…' : 'Speak instead'}
            </button>
          ) : null}
        </div>
      </div>

      <div className="row gap-2">
        <button type="button" className="btn btn-primary" onClick={check} disabled={words < 4 || busy}>
          {busy ? <Loader2 size={15} className="spin" /> : <Target size={15} />}
          {busy ? 'Reading…' : 'Check my explanation'}
        </button>
        <button type="button" className="btn btn-ghost" onClick={() => { setText(''); setFeedback(null); }}>
          <RotateCcw size={14} /> Clear
        </button>
      </div>

      {feedback ? (
        <div className="stack gap-4">
          <hr className="hr" />
          <div className="row row-wrap gap-4">
            <Ring value={feedback.score / 100} size={84} stroke={7} label={`${feedback.score} out of 100`}>
              {feedback.score}
            </Ring>
            <div className="stack" style={{ gap: 4 }}>
              <span className="eyebrow">Coach feedback</span>
              <p className="small" style={{ color: 'var(--ink)' }}>
                {feedback.nailed}
              </p>
            </div>
          </div>

          <div className="stack gap-3">
            <div className="feedback" data-tone={feedback.score >= 75 ? 'good' : 'bad'}>
              <div className="feedback-head">
                <CircleAlert size={16} aria-hidden="true" /> The missing piece
              </div>
              <p className="small">{feedback.gap}</p>
            </div>

            <div className="callout">
              <div className="callout-title">
                <HelpCircle size={12} aria-hidden="true" /> One question for you
              </div>
              <p>{feedback.question}</p>
            </div>

            <div className="row row-wrap gap-2">
              {feedback.covered.length ? (
                <div className="row row-wrap gap-2">
                  <span className="tiny faint">Used:</span>
                  {feedback.covered.map((word) => (
                    <span className="chip chip-sm chip-accent" key={word}>
                      {word}
                    </span>
                  ))}
                </div>
              ) : null}
            </div>
            {feedback.missed.length ? (
              <div className="row row-wrap gap-2">
                <span className="tiny faint">Missing:</span>
                {feedback.missed.map((word) => (
                  <span className="chip chip-sm" key={word}>
                    {word}
                  </span>
                ))}
              </div>
            ) : null}
          </div>

          <div className="row row-wrap gap-2">
            <button
              type="button"
              className="btn btn-primary"
              onClick={() => onMastered(node.id)}
              disabled={mastery === 'mastered'}
            >
              <Check size={15} /> {mastery === 'mastered' ? 'Already mastered' : 'Save as mastered'}
            </button>
            <button
              type="button"
              className="btn"
              onClick={() => {
                setFeedback(null);
                setText('');
              }}
            >
              Try again from memory
            </button>
          </div>
        </div>
      ) : null}

      {settings.apiKey ? (
        <p className="tiny faint">
          Coaching runs offline, so it works on a school laptop with no key. Gemini powers the analogy and translation
          tools.
        </p>
      ) : null}
    </section>
  );
}
