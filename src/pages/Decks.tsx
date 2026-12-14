import { useState } from 'react';
import { ArrowRight, BookOpen, CalendarClock, Layers, Plus, Search, Trash2, X } from 'lucide-react';
import { PageHeader } from '../components/PageHeader';
import { relativeDay } from '../lib/plan';
import { ROUTES } from '../lib/router';
import { useStudy } from '../lib/store';
import type { DeckStats } from '../lib/store';
import type { StudyModule } from '../types';

type Filter = 'all' | 'due';

export function DecksPage() {
  const { modules, activeModule, deckStats, lastStudiedFor, openDeck, removeDeck } = useStudy();
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<Filter>('all');

  const dueTotal = modules.reduce((sum, deck) => sum + deckStats(deck).due, 0);
  const needle = query.trim().toLowerCase();
  const matches = (deck: StudyModule) =>
    (!needle || `${deck.title} ${deck.subject}`.toLowerCase().includes(needle)) &&
    (filter === 'all' || deckStats(deck).due > 0);

  const builtIn = modules.filter((deck) => (!deck.source || deck.source === 'preset') && matches(deck));
  const ownTotal = modules.filter((deck) => deck.source === 'notes' || deck.source === 'ai').length;
  const own = modules.filter((deck) => (deck.source === 'notes' || deck.source === 'ai') && matches(deck));
  const filtering = Boolean(needle) || filter !== 'all';

  return (
    <>
      <PageHeader
        eyebrow={
          <>
            <Layers size={12} aria-hidden="true" /> Library
          </>
        }
        title="Your decks"
        lede="Three built-in decks, plus every deck you make from your notes. Search, filter by what is due, and pick up where you left off."
        meta={
          <>
            <span className="chip chip-sm">
              <BookOpen size={12} aria-hidden="true" /> {modules.length} deck{modules.length === 1 ? '' : 's'}
            </span>
            <span className={dueTotal ? 'chip chip-sm chip-accent' : 'chip chip-sm'}>
              <CalendarClock size={12} aria-hidden="true" /> {dueTotal ? `${dueTotal} due today` : 'Nothing due'}
            </span>
          </>
        }
        actions={
          <a className="btn btn-primary" href={`#${ROUTES.build}`}>
            <Plus size={15} aria-hidden="true" /> Build a deck
          </a>
        }
      />

      <div className="library-bar">
        <div className="search-field">
          <Search size={16} aria-hidden="true" />
          <input
            className="input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by title or subject"
            aria-label="Search decks"
          />
          {query ? (
            <button type="button" className="btn btn-icon btn-ghost" onClick={() => setQuery('')} aria-label="Clear search">
              <X size={15} />
            </button>
          ) : null}
        </div>
        <div className="seg" role="group" aria-label="Filter decks">
          <button type="button" aria-pressed={filter === 'all'} onClick={() => setFilter('all')}>
            All decks
          </button>
          <button type="button" aria-pressed={filter === 'due'} onClick={() => setFilter('due')}>
            Due only {dueTotal ? `(${dueTotal})` : ''}
          </button>
        </div>
      </div>

      <div className="stack gap-5">
        {builtIn.length ? (
          <section className="stack gap-3" aria-labelledby="builtin-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="builtin-title">
                <BookOpen size={12} aria-hidden="true" /> Built-in decks
              </span>
              <span className="tiny faint">Ready offline</span>
            </div>
            <div className="deck-tiles">
              {builtIn.map((deck) => (
                <DeckTile
                  key={deck.id}
                  deck={deck}
                  active={deck.id === activeModule.id}
                  stats={deckStats(deck)}
                  lastStudied={lastStudiedFor(deck.id)}
                  onOpen={() => openDeck(deck.id)}
                />
              ))}
            </div>
          </section>
        ) : null}

        {own.length ? (
          <section className="stack gap-3" aria-labelledby="own-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="own-title">
                Your decks
              </span>
              <span className="tiny faint">Made from your notes</span>
            </div>
            <div className="deck-tiles">
              {own.map((deck) => (
                <DeckTile
                  key={deck.id}
                  deck={deck}
                  active={deck.id === activeModule.id}
                  stats={deckStats(deck)}
                  lastStudied={lastStudiedFor(deck.id)}
                  onOpen={() => openDeck(deck.id)}
                  pendingDelete={pendingDelete === deck.id}
                  onDelete={() => {
                    if (pendingDelete === deck.id) {
                      removeDeck(deck.id);
                      setPendingDelete(null);
                    } else {
                      setPendingDelete(deck.id);
                    }
                  }}
                />
              ))}
            </div>
          </section>
        ) : null}

        {!builtIn.length && !own.length ? (
          <div className="empty stack gap-3">
            <p className="small">
              {filtering ? 'No decks match that filter.' : 'No decks yet. Paste a page of notes to make one.'}
            </p>
            <div className="row row-wrap gap-2" style={{ justifyContent: 'center' }}>
              {filtering ? (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setQuery('');
                    setFilter('all');
                  }}
                >
                  Clear filters
                </button>
              ) : (
                <a className="btn btn-sm btn-primary" href={`#${ROUTES.build}`}>
                  <Plus size={14} aria-hidden="true" /> Build from notes
                </a>
              )}
            </div>
          </div>
        ) : null}

        {!filtering && ownTotal === 0 && builtIn.length ? (
          <div className="card card-pad stack gap-3" style={{ borderStyle: 'dashed' }}>
            <p className="small">
              No decks of your own yet. Paste a page of notes and CogniPace builds four concepts, key terms and a check.
            </p>
            <div className="row row-wrap gap-2">
              <a className="btn btn-primary" href={`#${ROUTES.build}`}>
                <Plus size={15} aria-hidden="true" /> Build from notes
              </a>
              <a className="btn btn-ghost" href={`#${ROUTES.learn}`}>
                Open a built-in deck <ArrowRight size={14} aria-hidden="true" />
              </a>
            </div>
          </div>
        ) : null}

        <div className="panel-grid">
          <section className="card card-pad stack gap-2" aria-labelledby="deck-help-title">
            <span className="eyebrow" id="deck-help-title">
              How decks work
            </span>
            <p className="small muted">
              Every deck gives you three depths of the same idea: a short card, a full card, and a deep card with traps
              and synthesis. Practice questions drop to two choices when energy is low.
            </p>
          </section>
          <section className="card card-pad stack gap-2" aria-labelledby="deck-data-title">
            <span className="eyebrow" id="deck-data-title">
              Your data
            </span>
            <p className="small muted">
              Decks, notes and progress stay on this device. There is no account and no server. A backup file keeps them
              safe if you clear site data.
            </p>
            <a className="linklike" href={`#${ROUTES.settings}`}>
              Backup or clear data
            </a>
          </section>
        </div>
      </div>
    </>
  );
}

function DeckTile({
  deck,
  active,
  stats,
  lastStudied,
  onOpen,
  onDelete,
  pendingDelete
}: {
  deck: StudyModule;
  active: boolean;
  stats: DeckStats;
  lastStudied: number;
  onOpen: () => void;
  onDelete?: () => void;
  pendingDelete?: boolean;
}) {
  const action = stats.due ? 'Review' : stats.progress > 0 ? 'Continue' : 'Study';
  return (
    <article className="deck-tile" data-active={active}>
      <div className="row spread gap-2">
        <span className="eyebrow">{deck.subject}</span>
        <span className="row gap-2">
          {stats.due ? <span className="chip chip-sm chip-accent">{stats.due} due</span> : null}
          {active ? <span className="chip chip-sm">Current deck</span> : null}
        </span>
      </div>
      <h2 className="deck-tile-title">{deck.title}</h2>
      <p className="tiny faint">
        {deck.nodes.length} concepts · {deck.quiz.length} questions · about {deck.estimatedMinutes} min
      </p>
      <div
        className="progress-track"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={Math.round(stats.progress * 100)}
        aria-label={`${deck.title} progress`}
      >
        <div className="progress-fill" style={{ width: `${stats.progress * 100}%` }} />
      </div>
      <div className="row spread gap-2">
        <span className="tiny faint">
          {stats.mastered} of {stats.total} mastered ·{' '}
          {lastStudied ? `last studied ${relativeDay(lastStudied).toLowerCase()}` : 'not studied yet'}
        </span>
        <div className="row gap-2">
          {onDelete ? (
            <button
              type="button"
              className={`btn btn-sm btn-icon ${pendingDelete ? 'btn-danger' : 'btn-ghost'}`}
              onClick={onDelete}
              aria-label={pendingDelete ? `Confirm delete ${deck.title}` : `Delete ${deck.title}`}
              title={pendingDelete ? 'Click again to delete' : 'Delete deck'}
            >
              <Trash2 size={14} aria-hidden="true" />
            </button>
          ) : null}
          <button type="button" className="btn btn-sm" onClick={onOpen}>
            {action} <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>
      </div>
      {pendingDelete ? (
        <p className="tiny" style={{ color: 'var(--bad)' }}>
          Click the bin again to delete. You can undo it right after.
        </p>
      ) : null}
    </article>
  );
}
