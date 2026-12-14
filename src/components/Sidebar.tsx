import {
  BookOpen,
  CheckCircle2,
  Compass,
  Home,
  Layers,
  Plus,
  Settings,
  Target,
  Wind,
  Brain
} from 'lucide-react';
import { ROUTES, type RouteName } from '../lib/router';
import { useStudy } from '../lib/store';

type NavRoute = keyof typeof ROUTES;

const GROUPS: { label: string; items: { id: NavRoute; label: string; Icon: typeof BookOpen }[] }[] = [
  {
    label: 'Study',
    items: [
      { id: 'today', label: 'Today', Icon: Home },
      { id: 'learn', label: 'Learn', Icon: BookOpen },
      { id: 'path', label: 'Path', Icon: Compass },
      { id: 'practice', label: 'Practice', Icon: Target }
    ]
  },
  {
    label: 'Library',
    items: [
      { id: 'decks', label: 'Decks', Icon: Layers },
      { id: 'build', label: 'Build a deck', Icon: Plus }
    ]
  },
  {
    label: 'Wellbeing',
    items: [
      { id: 'progress', label: 'Progress', Icon: CheckCircle2 },
      { id: 'reset', label: 'Reset', Icon: Wind }
    ]
  }
];

export function Sidebar({ route }: { route: RouteName }) {
  const { activeModule, masteredCount, missedIds } = useStudy();
  const total = activeModule.nodes.length;
  const percent = total ? Math.round((masteredCount / total) * 100) : 0;

  return (
    <aside className="sidebar">
      <a className="brand" href="#/" aria-label="CogniPace home">
        <span className="brand-mark" aria-hidden="true">
          <Brain size={20} strokeWidth={1.8} />
        </span>
        <span className="stack" style={{ gap: 0 }}>
          <span className="brand-name">CogniPace</span>
          <span className="brand-tag">Pace over pressure</span>
        </span>
      </a>

      <nav className="side-nav" aria-label="Main">
        {GROUPS.map((group) => (
          <div className="side-group" key={group.label}>
            <span className="side-label">{group.label}</span>
            {group.items.map(({ id, label, Icon }) => (
              <a
                key={id}
                href={`#${ROUTES[id]}`}
                className="side-link"
                aria-label={label}
                title={label}
                aria-current={route === id ? 'page' : undefined}
              >
                <Icon size={17} strokeWidth={1.9} aria-hidden="true" />
                <span>{label}</span>
                {id === 'practice' && missedIds.length ? <span className="side-badge">{missedIds.length}</span> : null}
              </a>
            ))}
          </div>
        ))}
      </nav>

      <div className="side-deck">
        <div className="row spread gap-2">
          <span className="eyebrow">This deck</span>
          <span className="tiny faint">
            {masteredCount}/{total}
          </span>
        </div>
        <span className="side-deck-name">{activeModule.title}</span>
        <div
          className="progress-track"
          role="progressbar"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={percent}
          aria-label="Deck progress"
        >
          <div className="progress-fill" style={{ width: `${percent}%` }} />
        </div>
      </div>

      <div className="side-foot">
        <a
          href={`#${ROUTES.settings}`}
          className="side-link"
          aria-label="Settings"
          title="Settings"
          aria-current={route === 'settings' ? 'page' : undefined}
        >
          <Settings size={17} strokeWidth={1.9} aria-hidden="true" />
          <span>Settings</span>
        </a>
        <p className="tiny faint">Progress stays in this browser. No account, no tracking.</p>
      </div>
    </aside>
  );
}
