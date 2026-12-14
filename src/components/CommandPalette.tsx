import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Compass,
  CornerDownLeft,
  Layers,
  NotebookPen,
  Plus,
  Search,
  Settings,
  Sparkles,
  Target,
  Timer,
  Wind,
  X
} from 'lucide-react';
import { navigate } from '../lib/router';
import { useStudy } from '../lib/store';
import { useFocusTrap } from '../lib/hooks';

type Group = 'Concepts' | 'Notes' | 'Pages' | 'Actions';

interface PaletteItem {
  id: string;
  group: Group;
  label: string;
  hint: string;
  icon: typeof Search;
  run: () => void;
}

const isMac = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.userAgent);
const groups: Group[] = ['Concepts', 'Notes', 'Pages', 'Actions'];

export function CommandPalette({ onClose }: { onClose: () => void }) {
  const { modules, activeModule, notes, nextStep, reviewDue, openPractice, plan } = useStudy();
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const dialogRef = useFocusTrap<HTMLDivElement>(true, onClose);

  const items = useMemo<PaletteItem[]>(() => {
    const pages: PaletteItem[] = [
      { id: 'p-today', group: 'Pages', label: 'Today', hint: 'Your plan and next step', icon: CheckCircle2, run: () => navigate('today') },
      { id: 'p-learn', group: 'Pages', label: 'Learn', hint: 'Read a card', icon: BookOpen, run: () => navigate('learn') },
      { id: 'p-path', group: 'Pages', label: 'Path', hint: 'The whole deck in order', icon: Compass, run: () => navigate('path') },
      { id: 'p-practice', group: 'Pages', label: 'Practice', hint: 'Recall checks and explain-back', icon: Target, run: () => navigate('practice') },
      { id: 'p-decks', group: 'Pages', label: 'Decks', hint: 'Library and due counts', icon: Layers, run: () => navigate('decks') },
      { id: 'p-build', group: 'Pages', label: 'Build a deck', hint: 'Turn notes into cards', icon: Plus, run: () => navigate('build') },
      { id: 'p-progress', group: 'Pages', label: 'Progress', hint: 'Streak, minutes, weak spots', icon: Timer, run: () => navigate('progress') },
      { id: 'p-reset', group: 'Pages', label: 'Reset', hint: 'One-minute breathing break', icon: Wind, run: () => navigate('reset') },
      { id: 'p-settings', group: 'Pages', label: 'Settings', hint: 'Profile, aids, backup, keys', icon: Settings, run: () => navigate('settings') }
    ];

    const actions: PaletteItem[] = [
      {
        id: 'a-check',
        group: 'Actions',
        label: 'Start a recall check',
        hint: `${activeModule.quiz.length} questions in ${activeModule.title}`,
        icon: Target,
        run: () => openPractice('quiz')
      },
      {
        id: 'a-review',
        group: 'Actions',
        label: plan.dueCount ? `Review ${plan.dueCount} due card${plan.dueCount > 1 ? 's' : ''}` : 'Review due cards',
        hint: plan.dueCount ? 'The spaced schedule picked these' : 'Nothing due right now',
        icon: Sparkles,
        run: reviewDue
      },
      {
        id: 'a-next',
        group: 'Actions',
        label: nextStep.title,
        hint: 'Next best step',
        icon: ArrowRight,
        run: nextStep.action
      },
      {
        id: 'a-explain',
        group: 'Actions',
        label: 'Explain a concept from memory',
        hint: 'Get one gap, not a grade',
        icon: Sparkles,
        run: () => openPractice('feynman')
      }
    ];

    const concepts: PaletteItem[] = modules.flatMap((deck) =>
      deck.nodes.map((node, index) => ({
        id: `c-${deck.id}-${node.id}`,
        group: 'Concepts' as const,
        label: node.title.replace(/^\d+[.)]\s*/, ''),
        hint: `${deck.title} · card ${index + 1}`,
        icon: BookOpen,
        run: () => navigate('learn', { deckId: deck.id, conceptIndex: index })
      }))
    );

    const noteItems: PaletteItem[] = Object.entries(notes).flatMap(([nodeId, text]) => {
      for (const deck of modules) {
        const index = deck.nodes.findIndex((node) => node.id === nodeId);
        if (index < 0) continue;
        const node = deck.nodes[index];
        return [
          {
            id: `n-${nodeId}`,
            group: 'Notes' as const,
            label: text.replace(/\s+/g, ' ').trim().slice(0, 64),
            hint: `My note · ${node.title.replace(/^\d+[.)]\s*/, '')}`,
            icon: NotebookPen,
            run: () => navigate('learn', { deckId: deck.id, conceptIndex: index })
          }
        ];
      }
      return [];
    });

    const pool = [...concepts, ...noteItems, ...pages, ...actions];
    const needle = query.trim().toLowerCase();
    const matched = needle
      ? pool.filter((item) => `${item.label} ${item.hint}`.toLowerCase().includes(needle)).slice(0, 30)
      : [...pages, ...actions, ...noteItems.slice(0, 2), ...concepts.slice(0, 4)];
    // Keep the list in the same order as the groups below, so arrow-key
    // selection and the visible highlight cannot drift apart.
    const rank = (group: Group) => groups.indexOf(group);
    return matched.sort((a, b) => rank(a.group) - rank(b.group));
  }, [query, modules, notes, activeModule, nextStep, plan.dueCount, reviewDue, openPractice]);

  useEffect(() => setActive(0), [query]);

  useEffect(() => {
    const node = listRef.current?.querySelector<HTMLElement>('[data-active="true"]');
    node?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  const run = (item: PaletteItem) => {
    onClose();
    item.run();
  };

  let flatIndex = -1;

  return (
    <div
      className="overlay overlay-palette"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="palette"
        role="dialog"
        aria-modal="true"
        aria-labelledby="palette-title"
        ref={dialogRef}
      >
        <div className="palette-search">
          <Search size={18} aria-hidden="true" />
          <input
            className="palette-input"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === 'ArrowDown') {
                event.preventDefault();
                setActive((value) => (items.length ? (value + 1) % items.length : 0));
              } else if (event.key === 'ArrowUp') {
                event.preventDefault();
                setActive((value) => (items.length ? (value - 1 + items.length) % items.length : 0));
              } else if (event.key === 'Home') {
                event.preventDefault();
                setActive(0);
              } else if (event.key === 'End') {
                event.preventDefault();
                setActive(Math.max(0, items.length - 1));
              } else if (event.key === 'Enter' && items[active]) {
                event.preventDefault();
                run(items[active]);
              }
            }}
            placeholder="Search concepts, notes and pages…"
            aria-label="Search"
            aria-controls="palette-list"
            aria-activedescendant={items[active] ? `palette-${items[active].id}` : undefined}
            data-autofocus
            autoComplete="off"
            spellCheck={false}
          />
          <h2 className="sr-only" id="palette-title">
            Search CogniPace
          </h2>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close search">
            <X size={17} />
          </button>
        </div>

        <div className="palette-list" id="palette-list" role="listbox" aria-label="Search results" ref={listRef}>
          {items.length ? (
            groups.map((group) => {
              const groupItems = items.filter((item) => item.group === group);
              if (!groupItems.length) return null;
              return (
                <div className="palette-group" key={group}>
                  <span className="palette-group-label">{group}</span>
                  {groupItems.map((item) => {
                    flatIndex += 1;
                    const index = flatIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        id={`palette-${item.id}`}
                        role="option"
                        aria-selected={active === index}
                        data-active={active === index ? 'true' : undefined}
                        className="palette-item"
                        onMouseEnter={() => setActive(index)}
                        onClick={() => run(item)}
                      >
                        <span className="palette-icon" aria-hidden="true">
                          <Icon size={16} />
                        </span>
                        <span className="palette-copy">
                          <span className="palette-label">{item.label}</span>
                          <span className="palette-hint">{item.hint}</span>
                        </span>
                        <CornerDownLeft size={13} className="palette-enter" aria-hidden="true" />
                      </button>
                    );
                  })}
                </div>
              );
            })
          ) : (
            <div className="palette-empty">
              <Sparkles size={18} aria-hidden="true" />
              <p className="small">No match for “{query}”.</p>
              <p className="tiny faint">Try a concept name, “review”, “notes” or “settings”.</p>
            </div>
          )}
        </div>

        <div className="palette-foot">
          <span>
            <span className="kbd">↑</span> <span className="kbd">↓</span> move
          </span>
          <span>
            <span className="kbd">Enter</span> open
          </span>
          <span>
            <span className="kbd">Esc</span> close
          </span>
          <span className="palette-foot-brand">{isMac ? '⌘K' : 'Ctrl K'} anywhere</span>
        </div>
      </div>
    </div>
  );
}
