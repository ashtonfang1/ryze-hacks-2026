import { useRef, useState } from 'react';
import { CheckCircle2, FileText, Loader2, Sparkles, Upload } from 'lucide-react';
import { aiLesson, notesToModule } from '../lib/engine';
import { ROUTES } from '../lib/router';
import { useStudy } from '../lib/store';

const SAMPLE = `# How a vaccine trains the immune system

## 1. Showing the body a harmless preview
A vaccine contains an antigen: a dead, weakened or partial piece of a pathogen. The antigen is too small to cause disease, but the immune system treats it as a real threat and starts an adaptive response within days.

## 2. Antigen-presenting cells raise the alarm
Dendritic cells swallow the antigen and display fragments of it on their surface. They travel to a lymph node and present the fragment to helper T cells. Helper T cells then release cytokines that activate the rest of the immune response.

## 3. B cells make antibodies
B cells whose receptors happen to fit the antigen are selected and cloned. They become plasma cells that release antibodies. Antibodies bind the pathogen and stop it entering cells, and mark it for destruction by other immune cells.

## 4. Memory cells make the response faster next time
Some cloned B and T cells become memory cells instead of dying. If the real pathogen arrives later, memory cells respond in hours instead of days. This is why a second dose works so well: it multiplies the memory pool without needing the full infection.`;

export function Builder() {
  const { settings, addDeck, notify } = useStudy();
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('');
  const [notes, setNotes] = useState('');
  const [useAi, setUseAi] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);

  const words = notes.trim().split(/\s+/).filter(Boolean).length;
  const aiReady = Boolean(settings.apiKey);

  const reset = () => {
    setTitle('');
    setSubject('');
    setNotes('');
    setUseAi(false);
  };

  const build = async (event: React.FormEvent) => {
    event.preventDefault();
    setError('');
    const cleanNotes = notes.trim();
    const cleanTitle = title.trim() || 'My notes';

    if (words < 40 && !(useAi && aiReady)) {
      setError(
        words === 0
          ? 'Paste at least a paragraph of notes, or open an example to see what works.'
          : `Add a little more: ${words} words is too thin. Aim for 40 or more so four concepts fit.`
      );
      return;
    }

    setBusy(true);
    try {
      if (useAi && aiReady) {
        try {
          const deck = await aiLesson({ apiKey: settings.apiKey, title: cleanTitle, notes: cleanNotes || cleanTitle });
          addDeck(deck);
          notify('Gemini built your deck. Cards, glossary and check are ready.');
          reset();
          return;
        } catch (aiError) {
          if (words < 40) {
            setError(
              `${(aiError as Error).message} Add a few more sentences, or turn off AI polish to build from what you have.`
            );
            return;
          }
          notify(`${(aiError as Error).message} Built the offline deck instead.`);
        }
      }
      const deck = notesToModule({ title: cleanTitle, subject, notes: cleanNotes || cleanTitle });
      if (!deck.nodes.length) {
        setError('I could not find a clear idea in those notes. Try pasting full sentences, or add headings.');
        return;
      }
      addDeck(deck);
      notify('Deck ready. It works offline with no key.');
      reset();
    } catch {
      setError('Something broke while building the deck. Shorten the notes and try again.');
    } finally {
      setBusy(false);
    }
  };

  const upload = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = String(event.target?.result ?? '');
      setNotes(text.slice(0, 20000));
      if (!title) setTitle(file.name.replace(/\.(txt|md|markdown)$/i, ''));
      notify(`Read ${file.name}. Check the text, then build.`);
    };
    reader.onerror = () => setError('That file would not open. Try a .txt or .md file.');
    reader.readAsText(file);
  };

  return (
    <div className="stack gap-4">
      <form className="card card-pad stack gap-5" onSubmit={build}>
        <div className="panel-grid">
          <div className="field">
            <label className="field-label" htmlFor="deck-title">
              Deck title
            </label>
            <input
              id="deck-title"
              className="input"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="e.g. Cell respiration, week 3"
              maxLength={90}
            />
          </div>
          <div className="field">
            <label className="field-label" htmlFor="deck-subject">
              Subject <span className="faint">(optional)</span>
            </label>
            <input
              id="deck-subject"
              className="input"
              value={subject}
              onChange={(event) => setSubject(event.target.value)}
              placeholder="Biology"
              maxLength={40}
            />
          </div>
        </div>

        <div className="field">
          <label className="field-label" htmlFor="deck-notes">
            Your notes
          </label>
          <textarea
            id="deck-notes"
            className="textarea"
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            placeholder={'Paste notes here.\n\nHeadings work best:\n# Topic\nA few sentences about the first idea.'}
          />
          <div className="row spread row-wrap gap-2">
            <span className="help">{words} words · 40+ recommended</span>
            <div className="row gap-2">
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => fileRef.current?.click()}>
                <Upload size={14} aria-hidden="true" /> Upload .txt or .md
              </button>
              <button
                type="button"
                className="btn btn-sm btn-ghost"
                onClick={() => {
                  setTitle('How a vaccine trains the immune system');
                  setSubject('Biology');
                  setNotes(SAMPLE);
                }}
              >
                <FileText size={14} aria-hidden="true" /> Use an example
              </button>
            </div>
          </div>
          <input
            ref={fileRef}
            type="file"
            accept=".txt,.md,.markdown,text/plain,text/markdown"
            className="sr-only"
            onChange={(event) => upload(event.target.files?.[0])}
          />
        </div>

        <div className="hint">
          <Sparkles size={15} aria-hidden="true" />
          <span>
            {aiReady ? (
              <>
                <strong>Gemini is connected.</strong> Turn on AI polish to rewrite the cards in warmer language. If the
                call fails, the offline deck is built instead and you keep working.
              </>
            ) : (
              <>
                <strong>No key needed.</strong> The deck is built offline from your words. Add a Gemini key in Settings
                to also get an AI-polished version.
              </>
            )}
          </span>
        </div>

        <div className="row spread row-wrap gap-3">
          <div className="row gap-3 row-wrap">
            <label className="row gap-2 small" style={{ cursor: aiReady ? 'pointer' : 'not-allowed' }}>
              <input
                type="checkbox"
                checked={useAi}
                disabled={!aiReady}
                onChange={(event) => setUseAi(event.target.checked)}
              />
              AI polish
            </label>
            {!aiReady ? (
              <a className="linklike" href={`#${ROUTES.settings}`}>
                Add a Gemini key
              </a>
            ) : null}
          </div>
          <button type="submit" className="btn btn-primary" disabled={busy}>
            {busy ? <Loader2 size={15} className="spin" /> : <Sparkles size={15} />}
            {busy ? 'Building…' : 'Build my deck'}
          </button>
        </div>

        {error ? (
          <p className="small" role="alert" style={{ color: 'var(--bad)' }}>
            {error}
          </p>
        ) : null}
      </form>

      <section className="card card-pad stack gap-3" aria-labelledby="built-title">
        <span className="eyebrow" id="built-title">
          <CheckCircle2 size={12} aria-hidden="true" /> What you get
        </span>
        <ol className="steps-list">
          <li>Four concepts in the order your notes give them.</li>
          <li>One short card, one full card and one deep card for each concept.</li>
          <li>Key terms you can tap for a definition in the middle of reading.</li>
          <li>A recall check with two-choice and four-choice versions.</li>
        </ol>
        <p className="tiny faint">
          Notes stay in this browser. Nothing is uploaded unless you turn on AI polish for that deck.
        </p>
      </section>
    </div>
  );
}
