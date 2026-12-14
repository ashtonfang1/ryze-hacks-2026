import { useRef, useState } from 'react';
import {
  Brain,
  CalendarDays,
  Download,
  Eye,
  Keyboard,
  ShieldCheck,
  Sparkles,
  Type,
  Upload,
  UserRound
} from 'lucide-react';
import type { PaletteId } from '../types';
import { LANGUAGES } from '../lib/engine';
import { useStudy } from '../lib/store';
import { formatMinutes, validateBackup, type BackupPayload } from '../lib/plan';
import { useInstallPrompt } from '../lib/hooks';
import { Switch } from '../components/Bits';
import { PageHeader } from '../components/PageHeader';

const PALETTE_INFO: { id: PaletteId; label: string; bg: string; accent: string }[] = [
  { id: 'daylight', label: 'Daylight', bg: '#f5f3ee', accent: '#1f6b58' },
  { id: 'paper', label: 'Warm paper', bg: '#f2eadd', accent: '#8c4a1c' },
  { id: 'sage', label: 'Sage', bg: '#e9f0eb', accent: '#24684e' },
  { id: 'midnight', label: 'Midnight', bg: '#0c1118', accent: '#7fe0bc' }
];

const TARGETS = ['Final exams', 'AP exam', 'College entrance', 'Just learning'];
const GOALS = [10, 20, 30, 45];

const SECTIONS = [
  { id: 'you', label: 'You' },
  { id: 'appearance', label: 'Appearance' },
  { id: 'reading', label: 'Reading aids' },
  { id: 'language', label: 'Language' },
  { id: 'ai', label: 'Gemini key' },
  { id: 'data', label: 'Your data' },
  { id: 'install', label: 'Install and offline' },
  { id: 'keyboard', label: 'Keyboard and about' }
];

interface PendingImport {
  fileName: string;
  payload: unknown;
  summary: string;
}

export function SettingsPage() {
  const {
    settings,
    updateSettings,
    resetAll,
    modules,
    mastery,
    attempts,
    sessions,
    decks,
    profile,
    saveProfile,
    plan,
    exportPayload,
    importPayload,
    notify
  } = useStudy();
  const [keyDraft, setKeyDraft] = useState(settings.apiKey);
  const [confirmReset, setConfirmReset] = useState(false);
  const [importError, setImportError] = useState('');
  const [pendingImport, setPendingImport] = useState<PendingImport | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const install = useInstallPrompt();

  const mastered = modules.reduce(
    (sum, deck) => sum + deck.nodes.filter((node) => mastery[node.id] === 'mastered').length,
    0
  );
  const totalMinutes = sessions.reduce((sum, session) => sum + session.minutes, 0);
  const nowDate = new Date();
  const todayIso = `${nowDate.getFullYear()}-${String(nowDate.getMonth() + 1).padStart(2, '0')}-${String(nowDate.getDate()).padStart(2, '0')}`;
  const examLine =
    plan.examDays === null
      ? 'No date yet. A countdown makes the daily goal feel real.'
      : plan.examDays > 0
        ? `${plan.examDays} days to ${profile.target.toLowerCase()}.`
        : plan.examDays === 0
          ? 'Your exam is today. Keep the plan light.'
          : 'That date has passed. Pick a new one when you are ready.';

  const downloadBackup = () => {
    const payload = exportPayload();
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `cognipace-backup-${todayIso}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    notify('Backup downloaded. Keep it somewhere safe.');
  };

  const chooseBackup = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    if (file.size > 5_000_000) {
      setImportError('That file is larger than 5 MB. Check that it is a CogniPace backup.');
      return;
    }
    try {
      const parsed: unknown = JSON.parse(await file.text());
      const error = validateBackup(parsed);
      if (error) {
        setPendingImport(null);
        setImportError(error);
        return;
      }
      const data = (parsed as BackupPayload).data;
      const deckCount = Array.isArray(data.decks) ? data.decks.length : 0;
      const checkCount = Array.isArray(data.attempts) ? data.attempts.length : 0;
      const sessionCount = Array.isArray(data.sessions) ? data.sessions.length : 0;
      setPendingImport({
        fileName: file.name,
        payload: parsed,
        summary: `${deckCount} deck${deckCount === 1 ? '' : 's'} · ${checkCount} check${checkCount === 1 ? '' : 's'} · ${sessionCount} time block${sessionCount === 1 ? '' : 's'}`
      });
      setImportError('');
    } catch {
      setPendingImport(null);
      setImportError('That file could not be read as JSON.');
    }
  };

  return (
    <>
      <PageHeader
        eyebrow="Preferences"
        title="Settings"
        lede="Make the app fit how you read, think and focus. Every change applies right away and stays on this device."
        meta={
          <>
            <span className="chip chip-sm">{plan.streak} day streak</span>
            <span className="chip chip-sm">{formatMinutes(plan.minutesWeek)} this week</span>
          </>
        }
      />

      <div className="settings-layout">
        <div className="stack gap-4">
          <section className="card card-pad stack gap-4" id="you" aria-labelledby="you-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="you-title">
                <UserRound size={12} aria-hidden="true" /> You
              </span>
              <span className="tiny faint">Used on Today and in your plan</span>
            </div>

            <div className="profile-grid">
              <label className="field">
                <span className="field-label">Your name</span>
                <input
                  className="input"
                  value={profile.name}
                  onChange={(event) => saveProfile({ name: event.target.value.slice(0, 40) })}
                  placeholder="First name"
                  autoComplete="given-name"
                  maxLength={40}
                />
                <span className="help">Only used for the greeting. Leave it blank if you prefer.</span>
              </label>

              <label className="field">
                <span className="field-label">
                  <CalendarDays size={12} aria-hidden="true" /> Exam or deadline
                </span>
                <input
                  className="input"
                  type="date"
                  value={profile.examDate}
                  min={todayIso}
                  onChange={(event) => saveProfile({ examDate: event.target.value })}
                />
                <span className="help">{examLine}</span>
              </label>

              <label className="field">
                <span className="field-label">Working toward</span>
                <select
                  className="input"
                  value={profile.target}
                  onChange={(event) => saveProfile({ target: event.target.value })}
                >
                  {profile.target && !TARGETS.includes(profile.target) ? (
                    <option value={profile.target}>{profile.target}</option>
                  ) : null}
                  {TARGETS.map((target) => (
                    <option key={target} value={target}>
                      {target}
                    </option>
                  ))}
                </select>
              </label>

              <div className="field">
                <span className="field-label" id="goal-label">
                  Daily goal
                </span>
                <div className="seg" role="group" aria-labelledby="goal-label">
                  {GOALS.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      aria-pressed={profile.dailyMinutes === minutes}
                      onClick={() => saveProfile({ dailyMinutes: minutes })}
                    >
                      {minutes} min
                    </button>
                  ))}
                </div>
                <span className="help">The plan on Today fills this goal. Ten honest minutes count.</span>
              </div>
            </div>
          </section>

          <section className="card card-pad stack gap-4" id="appearance" aria-labelledby="appearance-title">
            <span className="eyebrow" id="appearance-title">
              <Brain size={12} aria-hidden="true" /> Appearance
            </span>

            <div className="stack gap-3">
              <span className="setting-name">Colour surface</span>
              <div className="swatches" role="group" aria-label="Colour surface">
                {PALETTE_INFO.map((item) => (
                  <span className="swatch-item" key={item.id}>
                    <button
                      type="button"
                      className="swatch"
                      aria-pressed={settings.palette === item.id}
                      aria-label={item.label}
                      title={item.label}
                      onClick={() => updateSettings({ palette: item.id })}
                      style={{
                        background: `linear-gradient(135deg, ${item.bg} 55%, ${item.accent} 55%)`,
                        borderColor: settings.palette === item.id ? 'var(--ink)' : 'var(--line)'
                      }}
                    />
                    <span className="swatch-caption">{item.label}</span>
                  </span>
                ))}
              </div>
              <p className="setting-desc">
                Midnight lowers glare for late sessions. Warm paper lowers blue light. Every surface passes text
                contrast checks for normal text.
              </p>
            </div>

            <hr className="hr" />

            <div className="setting-row">
              <div className="setting-copy">
                <span className="setting-name">Text size</span>
                <span className="setting-desc">Applies to cards and controls across the app.</span>
              </div>
              <div className="seg" role="group" aria-label="Text size">
                {(['sm', 'md', 'lg'] as const).map((size) => (
                  <button
                    key={size}
                    type="button"
                    aria-pressed={settings.textSize === size}
                    onClick={() => updateSettings({ textSize: size })}
                  >
                    {size === 'sm' ? 'S' : size === 'md' ? 'M' : 'L'}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="card card-pad stack gap-4" id="reading" aria-labelledby="reading-title">
            <span className="eyebrow" id="reading-title">
              <Type size={12} aria-hidden="true" /> Reading aids
            </span>

            <div className="setting-row">
              <div className="setting-copy">
                <span className="setting-name">Bionic reading</span>
                <span className="setting-desc">Bolds the start of each word to anchor your eyes.</span>
              </div>
              <Switch
                checked={settings.bionic}
                onChange={(next) => updateSettings({ bionic: next })}
                label=""
                ariaLabel="Bionic reading"
              />
            </div>

            <div className="setting-row">
              <div className="setting-copy">
                <span className="setting-name">Dyslexia-friendly text</span>
                <span className="setting-desc">Atkinson Hyperlegible with wider spacing in the reading area.</span>
              </div>
              <Switch
                checked={settings.dyslexia}
                onChange={(next) => updateSettings({ dyslexia: next })}
                label=""
                ariaLabel="Dyslexia-friendly text"
              />
            </div>

            <div className="setting-row">
              <div className="setting-copy">
                <span className="setting-name">Reduced motion</span>
                <span className="setting-desc">Stops animations, including the breathing circle.</span>
              </div>
              <Switch
                checked={settings.reducedMotion}
                onChange={(next) => updateSettings({ reducedMotion: next })}
                label=""
                ariaLabel="Reduced motion"
              />
            </div>

            <hr className="hr" />

            <div className="setting-row">
              <div className="setting-copy">
                <span className="setting-name">Read-aloud speed</span>
                <span className="setting-desc">{settings.voiceRate.toFixed(2)}× — slow enough to follow.</span>
              </div>
            </div>
            <input
              className="range"
              type="range"
              min={0.6}
              max={1.4}
              step={0.05}
              value={settings.voiceRate}
              onChange={(event) => updateSettings({ voiceRate: Number(event.target.value) })}
              aria-label="Read-aloud speed"
              style={{ ['--fill' as string]: `${((settings.voiceRate - 0.6) / 0.8) * 100}%` }}
            />
          </section>

          <section className="card card-pad stack gap-3" id="language" aria-labelledby="language-title">
            <span className="eyebrow" id="language-title">
              <Eye size={12} aria-hidden="true" /> Language bridge
            </span>
            <label className="field">
              <span className="field-label">Your first language</span>
              <select
                className="input"
                value={settings.language}
                onChange={(event) => updateSettings({ language: event.target.value })}
              >
                {LANGUAGES.map((language) => (
                  <option key={language.code} value={language.code}>
                    {language.label} ({language.native})
                  </option>
                ))}
              </select>
            </label>
            <p className="setting-desc">
              Key terms appear side by side with your language. English exam words never disappear. Full sentence
              translation needs a Gemini key.
            </p>
          </section>

          <section className="card card-pad stack gap-3" id="ai" aria-labelledby="ai-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="ai-title">
                <Sparkles size={12} aria-hidden="true" /> Gemini (optional)
              </span>
              <span className="chip chip-sm">{settings.apiKey ? 'Connected' : 'Not connected'}</span>
            </div>
            <label className="field">
              <span className="field-label">API key</span>
              <input
                className="input"
                type="password"
                value={keyDraft}
                onChange={(event) => setKeyDraft(event.target.value)}
                placeholder="Paste a Google AI Studio key"
                autoComplete="off"
                spellCheck={false}
              />
            </label>
            <div className="row row-wrap gap-2">
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  updateSettings({ apiKey: keyDraft.trim() });
                  setKeyDraft(keyDraft.trim());
                }}
              >
                Save key
              </button>
              {settings.apiKey ? (
                <button
                  type="button"
                  className="btn btn-sm btn-ghost"
                  onClick={() => {
                    updateSettings({ apiKey: '' });
                    setKeyDraft('');
                  }}
                >
                  Remove key
                </button>
              ) : null}
              <a className="linklike" href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer">
                Get a free key
              </a>
            </div>
            <p className="setting-desc">
              The key stays in this browser and is sent only to Google’s API. Everything else, including the coach check
              and note-to-deck builder, runs on your device. Keys are never put in a backup file.
            </p>
          </section>

          <section className="card card-pad stack gap-3" id="data" aria-labelledby="data-title">
            <span className="eyebrow" id="data-title">
              <ShieldCheck size={12} aria-hidden="true" /> Your data
            </span>
            <div className="data-summary">
              <span>
                <span className="stat-value">{decks.length}</span>
                <span className="tiny faint">decks you made</span>
              </span>
              <span>
                <span className="stat-value">{mastered}</span>
                <span className="tiny faint">concepts mastered</span>
              </span>
              <span>
                <span className="stat-value">{attempts.length}</span>
                <span className="tiny faint">recall checks</span>
              </span>
              <span>
                <span className="stat-value">{formatMinutes(totalMinutes)}</span>
                <span className="tiny faint">study time</span>
              </span>
            </div>
            <p className="setting-desc">
              Progress, notes and settings live in this browser only. There is no account, no server and no analytics.
              Download a backup before you clear site data or change laptop. The file includes decks, notes, review
              dates and settings, but not your Gemini key.
            </p>

            <div className="data-actions">
              <button type="button" className="btn btn-sm" onClick={downloadBackup}>
                <Download size={14} aria-hidden="true" /> Download backup
              </button>
              <button type="button" className="btn btn-sm btn-ghost" onClick={() => fileRef.current?.click()}>
                <Upload size={14} aria-hidden="true" /> Restore backup
              </button>
              <input
                ref={fileRef}
                type="file"
                accept="application/json,.json"
                className="sr-only"
                onChange={chooseBackup}
                aria-label="Choose a CogniPace backup file"
              />
            </div>

            {importError ? (
              <p className="import-error" role="alert">
                {importError}
              </p>
            ) : null}

            {pendingImport ? (
              <div className="import-panel">
                <p className="small">
                  <strong>{pendingImport.fileName}</strong>
                </p>
                <p className="tiny faint">{pendingImport.summary}</p>
                <p className="tiny faint">
                  This replaces your decks, notes, review schedule and progress on this device. Your Gemini key stays.
                </p>
                <div className="row row-wrap gap-2">
                  <button
                    type="button"
                    className="btn btn-sm btn-primary"
                    onClick={() => {
                      const error = importPayload(pendingImport.payload);
                      if (error) {
                        setImportError(error);
                        return;
                      }
                      setPendingImport(null);
                      setImportError('');
                    }}
                  >
                    Replace my data
                  </button>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setPendingImport(null)}>
                    Cancel
                  </button>
                </div>
              </div>
            ) : null}

            <hr className="hr" />

            <div className="row row-wrap gap-2">
              <button
                type="button"
                className={`btn btn-sm ${confirmReset ? 'btn-danger' : 'btn-ghost'}`}
                onClick={() => {
                  if (!confirmReset) {
                    setConfirmReset(true);
                    return;
                  }
                  resetAll();
                  setConfirmReset(false);
                  setPendingImport(null);
                }}
              >
                {confirmReset ? 'Yes, erase everything' : 'Erase all data'}
              </button>
              {confirmReset ? (
                <>
                  <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirmReset(false)}>
                    Cancel
                  </button>
                  <span className="tiny" style={{ color: 'var(--bad)' }}>
                    This removes your profile, settings, decks, notes and progress. A backup is the only way back.
                  </span>
                </>
              ) : null}
            </div>
          </section>

          <section className="card card-pad stack gap-3" id="install" aria-labelledby="install-title">
            <div className="row spread gap-2">
              <span className="eyebrow" id="install-title">
                <Download size={12} aria-hidden="true" /> Install and offline
              </span>
              {install.installed ? <span className="chip chip-sm chip-accent">Installed</span> : null}
            </div>
            <p className="setting-desc">
              CogniPace works without a network after the first visit. Install it like an app to get its own window and
              a home-screen icon. Your data stays on the device.
            </p>
            {install.installed ? (
              <p className="small muted">You are using the installed app. Everything is already offline-ready.</p>
            ) : install.available ? (
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={async () => {
                  const accepted = await install.install();
                  notify(accepted ? 'CogniPace is installed.' : 'Install cancelled. You can try again any time.');
                }}
              >
                <Download size={14} aria-hidden="true" /> Install CogniPace
              </button>
            ) : (
              <div className="hint">
                <Download size={15} aria-hidden="true" />
                <span>
                  Open your browser menu and choose <strong>Install app</strong> or <strong>Add to Home Screen</strong>.
                  On iPhone, use Share → Add to Home Screen.
                </span>
              </div>
            )}
          </section>

          <section className="card card-pad stack gap-3" id="keyboard" aria-labelledby="keyboard-title">
            <span className="eyebrow" id="keyboard-title">
              <Keyboard size={12} aria-hidden="true" /> Keyboard and about
            </span>
            <dl className="shortcut-list">
              <div>
                <dt>
                  <span className="kbd">⌘K</span> / <span className="kbd">Ctrl K</span>
                </dt>
                <dd>Search concepts, pages and actions from anywhere</dd>
              </div>
              <div>
                <dt>
                  <span className="kbd">/</span>
                </dt>
                <dd>Open search when you are not typing in a field</dd>
              </div>
              <div>
                <dt>
                  <span className="kbd">←</span> <span className="kbd">→</span>
                </dt>
                <dd>Move between concepts on the Learn page</dd>
              </div>
              <div>
                <dt>
                  <span className="kbd">Tab</span>
                </dt>
                <dd>Move through every control, including the skip link</dd>
              </div>
              <div>
                <dt>
                  <span className="kbd">Esc</span>
                </dt>
                <dd>Close search, a panel or a menu</dd>
              </div>
            </dl>
            <hr className="hr" />
            <p className="tiny faint">
              CogniPace was built for Ryze Hacks 2026 in the Accessible Education and Student Wellbeing tracks. It runs
              offline, needs no account and keeps your work on your device. Cards save as you type. Review dates are
              local to this browser.
            </p>
          </section>
        </div>

        <aside className="settings-index" aria-label="On this page">
          <span className="eyebrow">On this page</span>
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              className="settings-index-link"
              onClick={() => document.getElementById(section.id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
            >
              {section.label}
            </button>
          ))}
          <p className="tiny faint">All changes save as you go.</p>
        </aside>
      </div>
    </>
  );
}
