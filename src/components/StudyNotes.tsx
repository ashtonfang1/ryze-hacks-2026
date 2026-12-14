import { useEffect, useRef, useState } from 'react';
import { Check, NotebookPen } from 'lucide-react';
import { useStudy } from '../lib/store';

/**
 * A private note for the current concept. Saves on a short delay and on blur.
 * Notes are stored per concept, so moving between cards never mixes them up.
 */
export function StudyNotes({ nodeId }: { nodeId: string }) {
  const { noteFor, saveNote } = useStudy();
  const [draft, setDraft] = useState(() => noteFor(nodeId));
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const loadedFor = useRef(nodeId);
  const savedRef = useRef(noteFor(nodeId));
  const snapshot = useRef({ id: nodeId, text: draft });

  useEffect(() => {
    loadedFor.current = nodeId;
    const next = noteFor(nodeId);
    savedRef.current = next;
    setDraft(next);
    setStatus('idle');
  }, [nodeId, noteFor]);

  useEffect(() => {
    if (loadedFor.current !== nodeId) return;
    if (draft === savedRef.current) return;
    setStatus('saving');
    const id = window.setTimeout(() => {
      saveNote(nodeId, draft);
      savedRef.current = draft;
      setStatus('saved');
    }, 700);
    return () => window.clearTimeout(id);
  }, [draft, nodeId, saveNote]);

  // Copy the draft during render, so even an instant Back keeps the last keystroke.
  if (loadedFor.current === nodeId) snapshot.current = { id: nodeId, text: draft };

  // Leaving the page or closing the tab must not throw away the last seconds of typing.
  useEffect(() => {
    const flush = () => {
      const { id, text } = snapshot.current;
      if (text === savedRef.current) return;
      saveNote(id, text);
      savedRef.current = text;
    };
    window.addEventListener('pagehide', flush);
    return () => {
      window.removeEventListener('pagehide', flush);
      flush();
    };
  }, [saveNote]);

  const flush = () => {
    if (loadedFor.current !== nodeId) return;
    if (draft === savedRef.current) return;
    saveNote(nodeId, draft);
    savedRef.current = draft;
    setStatus('saved');
  };

  return (
    <section className="card card-pad stack gap-3 notes-card" aria-labelledby="notes-title">
      <div className="row spread gap-2">
        <span className="eyebrow" id="notes-title">
          <NotebookPen size={12} aria-hidden="true" /> My note
        </span>
        <span className="tiny faint note-status" role="status">
          {status === 'saved' ? (
            <>
              <Check size={11} aria-hidden="true" /> Saved
            </>
          ) : status === 'saving' ? (
            'Saving…'
          ) : (
            'Private'
          )}
        </span>
      </div>
      <label className="sr-only" htmlFor={`note-${nodeId}`}>
        Your note for this concept
      </label>
      <textarea
        id={`note-${nodeId}`}
        className="textarea note-area"
        value={draft}
        onChange={(event) => setDraft(event.target.value.slice(0, 600))}
        onBlur={flush}
        placeholder="Write the idea in your own words, or a question to ask in class."
        rows={4}
        maxLength={600}
      />
      <div className="row spread gap-2">
        <span className="tiny faint">Saved on this device. Only you can see it.</span>
        <span className="tiny faint mono">{draft.length}/600</span>
      </div>
    </section>
  );
}
