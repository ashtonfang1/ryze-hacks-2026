import { Layers, Plus } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { Builder } from '../components/Builder';
import { ROUTES } from '../lib/router';
import { useStudy } from '../lib/store';

export function BuildPage() {
  const { decks } = useStudy();
  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Plus size={12} aria-hidden="true" /> New deck
          </>
        }
        title="Turn notes into a study deck."
        lede="Paste a page of notes. CogniPace finds four ideas in order, writes three depths of card for each one, pulls out the key terms, and makes a check."
        meta={
          <>
            <span className="chip chip-sm">Works offline</span>
            <span className="chip chip-sm">Gemini optional</span>
            <span className="chip chip-sm">
              <Layers size={12} aria-hidden="true" /> {decks.length} of your decks
            </span>
          </>
        }
        actions={
          <a className="btn btn-ghost" href={`#${ROUTES.decks}`}>
            Back to decks
          </a>
        }
      />

      <div className="narrow">
        <Builder />
      </div>
    </>
  );
}
