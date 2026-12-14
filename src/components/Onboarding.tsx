import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BatteryFull,
  BatteryLow,
  BatteryMedium,
  CalendarDays,
  Check,
  Clock,
  Sparkles,
  Target,
  X
} from 'lucide-react';
import type { OnboardingInput } from '../lib/store';
import type { Settings, Tier } from '../types';
import { TIER_META } from '../lib/engine';
import { useFocusTrap } from '../lib/hooks';
import { Switch } from './Bits';
import { FloorPath } from './FloorArt';

const TARGETS = ['Final exams', 'AP exam', 'College entrance', 'Just learning'];
const MINUTES = [10, 20, 30, 45];

const ENERGY: { tier: Tier; value: number; Icon: typeof BatteryLow; copy: string }[] = [
  { tier: 'low', value: 25, Icon: BatteryLow, copy: 'Short cards. Two choices. No pressure.' },
  { tier: 'steady', value: 58, Icon: BatteryMedium, copy: 'Normal class energy. Full cards.' },
  { tier: 'deep', value: 88, Icon: BatteryFull, copy: 'Wide awake. Hard edges and traps.' }
];

const STEPS = ['About you', 'Your pace', 'Reading aids'];

export function Onboarding({
  settings,
  onChange,
  onComplete,
  onSkip
}: {
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onComplete: (input: OnboardingInput) => void;
  onSkip: () => void;
}) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [target, setTarget] = useState(TARGETS[0]);
  const [dailyMinutes, setDailyMinutes] = useState(20);
  const [bandwidth, setBandwidth] = useState(58);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const firstRender = useRef(true);
  const dialogRef = useFocusTrap<HTMLDivElement>(true, () => undefined);

  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    headingRef.current?.focus({ preventScroll: true });
  }, [step]);

  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;
  const examDays = examDate
    ? Math.round(
        (new Date(`${examDate}T00:00:00`).getTime() - new Date(`${minDate}T00:00:00`).getTime()) / 86_400_000
      )
    : null;

  const finish = () => {
    onComplete({
      name: name.trim(),
      examDate,
      target,
      dailyMinutes,
      bandwidth
    });
  };

  return (
    <div className="overlay" data-align="center" role="presentation">
      <div className="modal modal-wide onboard" role="dialog" aria-modal="true" aria-labelledby="ob-title" ref={dialogRef}>
        <div className="onboard-head">
          <div className="stack gap-2">
            <span className="eyebrow">
              <Sparkles size={12} aria-hidden="true" /> Welcome to CogniPace
            </span>
            <h1 className="title-xl" id="ob-title" ref={headingRef} tabIndex={-1}>
              {step === 0 ? 'Start where you are.' : step === 1 ? 'How much can you give?' : 'Make the page fit you.'}
            </h1>
          </div>
          <button type="button" className="btn btn-icon btn-ghost" onClick={onSkip} aria-label="Skip setup">
            <X size={18} />
          </button>
        </div>

        <ol className="ob-progress" aria-label={`Step ${step + 1} of ${STEPS.length}: ${STEPS[step]}`}>
          {STEPS.map((label, index) => (
            <li key={label} data-done={index < step} data-active={index === step}>
              <span className="ob-dot" aria-hidden="true">
                {index < step ? <Check size={11} strokeWidth={3} /> : index + 1}
              </span>
              <span className="ob-label">{label}</span>
            </li>
          ))}
        </ol>

        <form
          className="onboard-body"
          onSubmit={(event) => {
            event.preventDefault();
            if (step < 2) {
              setStep(step + 1);
              return;
            }
            finish();
          }}
        >
          {step === 0 ? (
            <div className="stack gap-5">
              <label className="field">
                <span className="field-label">What should I call you?</span>
                <input
                  className="input"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your first name (optional)"
                  autoComplete="given-name"
                  maxLength={40}
                  data-autofocus
                />
              </label>

              <div className="stack gap-3">
                <span className="field-label" id="target-label">
                  What are you working toward?
                </span>
                <div className="pick-grid" role="group" aria-labelledby="target-label">
                  {TARGETS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      className="pick"
                      aria-pressed={target === item}
                      onClick={() => setTarget(item)}
                    >
                      <Target size={15} aria-hidden="true" />
                      {item}
                    </button>
                  ))}
                </div>
              </div>

              <label className="field">
                <span className="field-label">
                  <CalendarDays size={12} aria-hidden="true" /> Exam or deadline date (optional)
                </span>
                <input
                  className="input"
                  type="date"
                  value={examDate}
                  min={minDate}
                  onChange={(event) => setExamDate(event.target.value)}
                />
                <span className="help">
                  {examDays !== null && examDays >= 0
                    ? `${examDays} day${examDays === 1 ? '' : 's'} from today.`
                    : 'Optional. You can add it later.'}
                </span>
              </label>
              <p className="tiny faint">No account. Answers stay in this browser.</p>
            </div>
          ) : null}

          {step === 1 ? (
            <div className="stack gap-5">
              <div className="stack gap-3">
                <span className="field-label" id="minutes-label">
                  <Clock size={12} aria-hidden="true" /> Minutes a day that feel doable
                </span>
                <div className="pick-grid" role="group" aria-labelledby="minutes-label">
                  {MINUTES.map((minutes) => (
                    <button
                      key={minutes}
                      type="button"
                      className="pick pick-number"
                      aria-pressed={dailyMinutes === minutes}
                      onClick={() => setDailyMinutes(minutes)}
                    >
                      <span className="pick-value">{minutes}</span>
                      <span className="tiny faint">min / day</span>
                    </button>
                  ))}
                </div>
                <div className="ob-floor-art">
                  <FloorPath />
                </div>
                <p className="help">Your minutes are an aim. The floor is enough.</p>
              </div>

              <div className="stack gap-3">
                <span className="field-label" id="energy-label">
                  How much energy do you have right now?
                </span>
                <div className="stack gap-2" role="group" aria-labelledby="energy-label">
                  {ENERGY.map(({ tier, value, Icon, copy }) => (
                    <button
                      key={tier}
                      type="button"
                      className="option option-compact"
                      aria-pressed={bandwidth === value}
                      data-state={bandwidth === value ? 'selected' : 'idle'}
                      onClick={() => setBandwidth(value)}
                    >
                      <span className="tier-glyph" data-tone={tier} aria-hidden="true">
                        <Icon size={16} />
                      </span>
                      <span className="grow" style={{ textAlign: 'left' }}>
                        <span className="strong" style={{ display: 'block', fontSize: '0.9rem' }}>
                          {TIER_META[tier].name} · {TIER_META[tier].window}
                        </span>
                        <span className="tiny faint">{copy}</span>
                      </span>
                      {bandwidth === value ? <Check size={16} aria-label="Selected" /> : null}
                    </button>
                  ))}
                </div>
                <p className="help">Change it any time from the top bar.</p>
              </div>
            </div>
          ) : null}

          {step === 2 ? (
            <div className="stack gap-5">
              <div className="panel-grid">
                <div className="card card-pad stack gap-4" style={{ boxShadow: 'none', background: 'var(--surface-2)' }}>
                  <Switch
                    checked={settings.bionic}
                    onChange={(next) => onChange({ bionic: next })}
                    label="Bionic reading"
                    hint="Bolds the start of each word to anchor your eyes."
                  />
                  <Switch
                    checked={settings.dyslexia}
                    onChange={(next) => onChange({ dyslexia: next })}
                    label="Dyslexia-friendly text"
                    hint="Uses Atkinson Hyperlegible with wider spacing."
                  />
                </div>
                <div className="card card-pad stack gap-4" style={{ boxShadow: 'none', background: 'var(--surface-2)' }}>
                  <Switch
                    checked={settings.reducedMotion}
                    onChange={(next) => onChange({ reducedMotion: next })}
                    label="Reduced motion"
                    hint="Stops movement, including the breathing circle."
                  />
                  <p className="tiny faint">
                    You can change every aid later in Settings. Nothing is locked in.
                  </p>
                </div>
              </div>

              <div className="ob-summary" aria-label="Your setup">
                <div>
                  <span className="eyebrow">Name</span>
                  <span className="strong">{name.trim() || 'No name yet'}</span>
                </div>
                <div>
                  <span className="eyebrow">Working toward</span>
                  <span className="strong">{target}</span>
                </div>
                <div>
                  <span className="eyebrow">Daily goal</span>
                  <span className="strong">{dailyMinutes} min</span>
                </div>
                <div>
                  <span className="eyebrow">Exam</span>
                  <span className="strong">
                    {examDate
                      ? new Date(`${examDate}T00:00:00`).toLocaleDateString(undefined, {
                          month: 'short',
                          day: 'numeric'
                        })
                      : 'Not set'}
                  </span>
                </div>
                <div>
                  <span className="eyebrow">Today’s depth</span>
                  <span className="strong">{TIER_META[bandwidth === 88 ? 'deep' : bandwidth === 25 ? 'low' : 'steady'].name}</span>
                </div>
              </div>
            </div>
          ) : null}

          <div className="onboard-foot">
            {step > 0 ? (
              <button type="button" className="btn btn-ghost" onClick={() => setStep(step - 1)}>
                <ArrowLeft size={15} aria-hidden="true" /> Back
              </button>
            ) : (
              <button type="button" className="linklike" onClick={onSkip}>
                Skip and look around
              </button>
            )}
            <div className="row gap-2">
              <span className="tiny faint ob-step-count">
                Step {step + 1} of {STEPS.length}
              </span>
              <button type="submit" className="btn btn-primary">
                {step === 2 ? 'Start my plan' : 'Continue'} <ArrowRight size={15} aria-hidden="true" />
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
