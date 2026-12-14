import { BatteryFull, BatteryLow, BatteryMedium, BookOpen, Compass, Home, Menu, Search, Settings, Target } from 'lucide-react';
import type { Tier } from '../types';
import { TIER_META } from '../lib/engine';
import { ROUTES, type RouteName, routeLabel } from '../lib/router';

const isMac = typeof navigator !== 'undefined' && /mac|iphone|ipad/i.test(navigator.userAgent);

export function TopBar({
  route,
  context,
  bandwidth,
  tier,
  energyOpen,
  onEnergy,
  onSearch
}: {
  route: RouteName;
  context?: string;
  bandwidth: number;
  tier: Tier;
  energyOpen: boolean;
  onEnergy: () => void;
  onSearch: () => void;
}) {
  const BatteryIcon = tier === 'low' ? BatteryLow : tier === 'steady' ? BatteryMedium : BatteryFull;
  const label = routeLabel(route);

  return (
    <header className="topbar">
      <div className="topbar-inner">
        <nav className="crumbs" aria-label="Breadcrumb">
          <a href="#/" className="crumb-home">
            CogniPace
          </a>
          <span className="crumb-sep" aria-hidden="true">
            /
          </span>
          <span className="crumb-page" aria-current="page">
            {label}
          </span>
          {context ? (
            <>
              <span className="crumb-sep crumb-context" aria-hidden="true">
                /
              </span>
              <span className="crumb-context" title={context}>
                {context}
              </span>
            </>
          ) : null}
        </nav>

        <div className="topbar-grow" />

        <div className="topbar-actions">
          <button
            type="button"
            className="search-trigger"
            onClick={onSearch}
            aria-label="Search concepts and pages"
            aria-keyshortcuts={isMac ? 'Meta+K' : 'Control+K'}
          >
            <Search size={16} aria-hidden="true" />
            <span className="search-trigger-label">Search</span>
            <span className="kbd search-kbd">{isMac ? '⌘K' : 'Ctrl K'}</span>
          </button>
          <button
            type="button"
            id="energy-pill"
            className="energy-pill"
            onClick={onEnergy}
            aria-haspopup="dialog"
            aria-expanded={energyOpen}
            aria-controls="energy-popover"
            aria-label={`Mental energy ${bandwidth} percent, ${TIER_META[tier].name}. Change it.`}
          >
            <span
              className="energy-dot"
              style={{
                ['--dot' as string]: tier === 'low' ? 'var(--low)' : tier === 'deep' ? 'var(--deep)' : 'var(--accent)'
              }}
              aria-hidden="true"
            />
            <BatteryIcon size={15} strokeWidth={2} aria-hidden="true" />
            <span className="mono">{bandwidth}%</span>
            <span className="hide-sm faint" style={{ fontWeight: 500 }}>
              {TIER_META[tier].name}
            </span>
          </button>
          <a
            href={`#${ROUTES.settings}`}
            className="btn btn-icon btn-ghost"
            aria-label="Settings"
            title="Settings"
            aria-current={route === 'settings' ? 'page' : undefined}
          >
            <Settings size={18} />
          </a>
        </div>
      </div>
    </header>
  );
}

export function BottomNav({
  route,
  onMore,
  moreOpen
}: {
  route: RouteName;
  onMore: () => void;
  moreOpen: boolean;
}) {
  const items = [
    { id: 'today' as const, label: 'Today', Icon: Home, href: '#/' },
    { id: 'learn' as const, label: 'Learn', Icon: BookOpen, href: `#${ROUTES.learn}` },
    { id: 'path' as const, label: 'Path', Icon: Compass, href: `#${ROUTES.path}` },
    { id: 'practice' as const, label: 'Practice', Icon: Target, href: `#${ROUTES.practice}` }
  ];
  return (
    <nav className="bottom-nav" aria-label="Main">
      {items.map(({ id, label, Icon, href }) => (
        <a key={id} href={href} aria-current={route === id ? 'page' : undefined}>
          <Icon size={19} strokeWidth={1.9} aria-hidden="true" />
          {label}
        </a>
      ))}
      <button
        type="button"
        onClick={onMore}
        aria-haspopup="dialog"
        aria-expanded={moreOpen}
        aria-controls="more-menu"
      >
        <Menu size={19} strokeWidth={1.9} aria-hidden="true" />
        More
      </button>
    </nav>
  );
}
