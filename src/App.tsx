import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Search, X } from 'lucide-react';
import { StudyProvider, useStudy } from './lib/store';
import { ROUTES, routeLabel, useRoute } from './lib/router';
import { TopBar, BottomNav } from './components/Header';
import { Sidebar } from './components/Sidebar';
import { EnergyPopover } from './components/EnergyPopover';
import { Onboarding } from './components/Onboarding';
import { CommandPalette } from './components/CommandPalette';
import { PageHeader } from './components/PageHeader';
import { useFocusTrap } from './lib/hooks';
import { TodayPage } from './pages/Today';
import { LearnPage } from './pages/Learn';
import { PathPage } from './pages/Path';
import { PracticePage } from './pages/PracticePage';
import { DecksPage } from './pages/Decks';
import { BuildPage } from './pages/BuildPage';
import { ProgressPage } from './pages/Progress';
import { ResetPage } from './pages/ResetPage';
import { SettingsPage } from './pages/SettingsPage';

export default function App() {
  return (
    <StudyProvider>
      <Shell />
    </StudyProvider>
  );
}

function Shell() {
  const route = useRoute();
  const study = useStudy();
  const [energyOpen, setEnergyOpen] = useState(false);
  const [moreOpen, setMoreOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const reduced = study.settings.reducedMotion;
  const mainRef = useRef<HTMLElement>(null);
  const lastPath = useRef(route.path);

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
    setEnergyOpen(false);
    setMoreOpen(false);
    if (lastPath.current !== route.path) {
      lastPath.current = route.path;
      mainRef.current?.focus({ preventScroll: true });
    }
  }, [route.path, reduced]);

  useEffect(() => {
    const concept = study.activeNode?.title.replace(/^\d+[.)]\s*/, '');
    const page = routeLabel(route.name);
    document.title = study.deckMissing
      ? 'Deck not found · CogniPace'
      : route.name === 'learn' && concept
        ? `${concept} · ${study.activeModule.title} · CogniPace`
        : `${page} · CogniPace`;
  }, [route.name, study.activeNode, study.activeModule.title, study.deckMissing]);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const typing =
        Boolean(target) &&
        (/^(INPUT|TEXTAREA|SELECT)$/.test(target!.tagName) || target!.isContentEditable === true);
      if (!study.onboarded) return;
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setMoreOpen(false);
        setEnergyOpen(false);
        setPaletteOpen((value) => !value);
        return;
      }
      if (event.key === '/' && !typing && !paletteOpen) {
        event.preventDefault();
        setMoreOpen(false);
        setEnergyOpen(false);
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [paletteOpen, study.onboarded]);

  useEffect(() => {
    if (!moreOpen && !energyOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMoreOpen(false);
      setEnergyOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [energyOpen, moreOpen]);

  const showContext = route.name === 'learn' || route.name === 'path' || route.name === 'practice';

  return (
    <div className="app">
      <a
        href="#main"
        className="skip-link"
        onClick={(event) => {
          event.preventDefault();
          mainRef.current?.focus();
        }}
      >
        Skip to content
      </a>

      <Sidebar route={route.name} />

      <div className="app-main">
        <TopBar
          route={route.name}
          context={showContext ? study.activeModule.title : undefined}
          bandwidth={study.bandwidth}
          tier={study.tier}
          energyOpen={energyOpen}
          onEnergy={() => {
            setPaletteOpen(false);
            setEnergyOpen((value) => !value);
          }}
          onSearch={() => {
            setMoreOpen(false);
            setEnergyOpen(false);
            setPaletteOpen(true);
          }}
        />

        <main className="app-content" id="main" tabIndex={-1} ref={mainRef}>
          <div className="page-wrap">
            {route.name === 'today' ? <TodayPage /> : null}
            {route.name === 'learn' && !study.deckMissing ? <LearnPage /> : null}
            {route.name === 'path' && !study.deckMissing ? <PathPage /> : null}
            {route.name === 'practice' && !study.deckMissing ? <PracticePage /> : null}
            {study.deckMissing ? <NotFoundPage deck /> : null}
            {route.name === 'decks' ? <DecksPage /> : null}
            {route.name === 'build' ? <BuildPage /> : null}
            {route.name === 'progress' ? <ProgressPage /> : null}
            {route.name === 'reset' ? <ResetPage /> : null}
            {route.name === 'settings' ? <SettingsPage /> : null}
            {route.name === 'notfound' ? <NotFoundPage /> : null}
          </div>
        </main>

        <footer className="app-foot">
          <span>CogniPace · Ryze Hacks 2026</span>
          <span className="foot-hint">
            Press <span className="kbd">/</span> to search
          </span>
          <span>Works offline · Your data stays in this browser</span>
        </footer>
      </div>

      <BottomNav
        route={route.name}
        moreOpen={moreOpen}
        onMore={() => {
          setEnergyOpen(false);
          setPaletteOpen(false);
          setMoreOpen(true);
        }}
      />

      {energyOpen ? (
        <EnergyPopover
          bandwidth={study.bandwidth}
          tier={study.tier}
          onChange={study.setBandwidth}
          onClose={() => setEnergyOpen(false)}
        />
      ) : null}

      {moreOpen ? (
        <MoreSheet
          onClose={() => setMoreOpen(false)}
          onSearch={() => {
            setMoreOpen(false);
            setPaletteOpen(true);
          }}
        />
      ) : null}

      {paletteOpen ? <CommandPalette onClose={() => setPaletteOpen(false)} /> : null}

      {!study.onboarded ? (
        <Onboarding
          settings={study.settings}
          onChange={study.updateSettings}
          onComplete={study.completeOnboarding}
          onSkip={study.skipOnboarding}
        />
      ) : null}

      {study.toast ? (
        <div className="toast" role="status" aria-live="polite">
          <Check size={15} aria-hidden="true" />
          <span>{study.toast.text}</span>
          {study.toast.action ? (
            <button
              type="button"
              className="toast-action"
              onClick={() => {
                const action = study.toast?.action;
                action?.run();
              }}
            >
              {study.toast.action.label}
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

function MoreSheet({ onClose, onSearch }: { onClose: () => void; onSearch: () => void }) {
  const dialogRef = useFocusTrap<HTMLDivElement>(true, onClose);
  const links = [
    { href: `#${ROUTES.decks}`, label: 'Decks', hint: 'Built-in decks and your own' },
    { href: `#${ROUTES.build}`, label: 'Build a deck', hint: 'Turn notes into cards' },
    { href: `#${ROUTES.progress}`, label: 'Progress', hint: 'Streak, minutes and weak spots' },
    { href: `#${ROUTES.reset}`, label: 'Reset', hint: 'One-minute breathing break' },
    { href: `#${ROUTES.settings}`, label: 'Settings', hint: 'Profile, reading aids, backup' }
  ];

  return (
    <div
      className="overlay overlay-bottom"
      role="presentation"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="menu-sheet" id="more-menu" role="dialog" aria-modal="true" aria-labelledby="more-title" ref={dialogRef}>
        <div className="row spread gap-2">
          <div className="stack" style={{ gap: 2 }}>
            <span className="eyebrow">Workspace</span>
            <h2 className="title-md" id="more-title">
              More
            </h2>
          </div>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onClose} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <button type="button" className="menu-search" onClick={onSearch}>
          <Search size={16} aria-hidden="true" />
          <span>Search concepts and pages</span>
        </button>

        <nav className="menu-list" aria-label="More pages">
          {links.map((link) => (
            <a key={link.href} href={link.href} className="menu-link" onClick={onClose}>
              <span>
                <span className="menu-link-title">{link.label}</span>
                <span className="tiny faint" style={{ display: 'block' }}>
                  {link.hint}
                </span>
              </span>
              <ArrowRight size={15} aria-hidden="true" />
            </a>
          ))}
        </nav>

        <p className="tiny faint">Progress stays in this browser. No account, no tracking.</p>
      </div>
    </div>
  );
}

function NotFoundPage({ deck = false }: { deck?: boolean }) {
  return (
    <>
      <PageHeader
        eyebrow="404"
        title={deck ? 'That deck is not here.' : 'That page is not here.'}
        lede="The link may be old, or the deck may have moved. Your progress is safe."
      />
      <div className="row row-wrap gap-2">
        <a className="btn btn-primary" href="#/">
          <ArrowLeft size={15} aria-hidden="true" /> Back to Today
        </a>
        <a className="btn btn-ghost" href={`#${ROUTES.decks}`}>
          See your decks
        </a>
      </div>
    </>
  );
}
