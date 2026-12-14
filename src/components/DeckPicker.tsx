import { Plus } from 'lucide-react';
import { useStudy } from '../lib/store';
import { ROUTES } from '../lib/router';

export function DeckPicker() {
  const { modules, activeModule, selectDeck } = useStudy();
  const preset = modules.filter((item) => !item.source || item.source === 'preset');
  const own = modules.filter((item) => item.source === 'notes' || item.source === 'ai');

  return (
    <div className="deck-pick">
      <label className="sr-only" htmlFor="deck-picker">
        Study deck
      </label>
      <select
        id="deck-picker"
        className="input deck-pick-select"
        value={activeModule.id}
        onChange={(event) => selectDeck(event.target.value)}
      >
        <optgroup label="Built-in decks">
          {preset.map((item) => (
            <option key={item.id} value={item.id}>
              {item.title}
            </option>
          ))}
        </optgroup>
        {own.length ? (
          <optgroup label="Your decks">
            {own.map((item) => (
              <option key={item.id} value={item.id}>
                {item.title}
              </option>
            ))}
          </optgroup>
        ) : null}
      </select>
      <a
        href={`#${ROUTES.build}`}
        className="btn btn-sm"
        title="Make a deck from your notes"
        aria-label="New deck"
      >
        <Plus size={14} aria-hidden="true" /> <span className="hide-sm">New deck</span>
      </a>
    </div>
  );
}
