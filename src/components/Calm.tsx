import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Leaf, Pause, Play, RotateCcw, Volume2, VolumeX, Wind } from 'lucide-react';
import { useStudy } from '../lib/store';
import { Switch } from './Bits';

type Pattern = 'sigh' | 'box';

function phaseFor(pattern: Pattern, elapsed: number) {
  if (pattern === 'sigh') {
    const step = elapsed % 12;
    if (step < 4) return { label: 'Breathe in through your nose', hint: '4 seconds', scale: 1.16, cue: 432 };
    if (step < 6) return { label: 'Small top-up sip of air', hint: '2 seconds', scale: 1.24, cue: 528 };
    return { label: 'Long, slow sigh out of your mouth', hint: '6 seconds', scale: 0.95, cue: 330 };
  }
  const step = elapsed % 16;
  if (step < 4) return { label: 'Breathe in for four', hint: '4 seconds', scale: 1.18, cue: 440 };
  if (step < 8) return { label: 'Hold it gently', hint: '4 seconds', scale: 1.18, cue: 494 };
  if (step < 12) return { label: 'Breathe out for four', hint: '4 seconds', scale: 0.95, cue: 392 };
  return { label: 'Rest empty', hint: '4 seconds', scale: 0.95, cue: 330 };
}

export function Calm() {
  const { settings, updateSettings, notify } = useStudy();
  const [pattern, setPattern] = useState<Pattern>('sigh');
  const [running, setRunning] = useState(false);
  const [seconds, setSeconds] = useState(60);
  const [elapsed, setElapsed] = useState(0);
  const [audioOn, setAudioOn] = useState(settings.audioCues);
  const audioRef = useRef<AudioContext | null>(null);
  const lastCue = useRef('');
  const notifyRef = useRef(notify);
  notifyRef.current = notify;

  const phase = useMemo(() => phaseFor(pattern, elapsed), [pattern, elapsed]);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setElapsed((value) => value + 1);
      setSeconds((value) => Math.max(0, value - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [running]);

  useEffect(() => {
    if (seconds === 0 && running) {
      setRunning(false);
      notifyRef.current('Reset complete. Your next card is ready when you are.');
    }
  }, [seconds, running]);

  const playTone = useCallback(
    (freq: number) => {
      if (!audioOn) return;
      try {
        const Ctx = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        if (!audioRef.current) audioRef.current = new Ctx();
        const ctx = audioRef.current;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.05, ctx.currentTime + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 1.4);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        osc.stop(ctx.currentTime + 1.5);
      } catch {
        /* audio is optional; silence is fine */
      }
    },
    [audioOn]
  );

  useEffect(() => {
    if (!running) return;
    if (lastCue.current === phase.label) return;
    lastCue.current = phase.label;
    playTone(phase.cue);
  }, [phase, running, playTone]);

  const start = () => {
    if (seconds === 0) {
      setSeconds(60);
      setElapsed(0);
    }
    setRunning(true);
  };

  const reset = () => {
    setRunning(false);
    setSeconds(60);
    setElapsed(0);
    lastCue.current = '';
  };

  const scale = running && !settings.reducedMotion ? phase.scale : 1;

  return (
    <div className="narrow stack gap-5">
      <section className="card card-pad stack gap-5" aria-label="Breathing exercise">
        <div className="row spread row-wrap gap-3">
          <div className="tabs" role="tablist" aria-label="Breathing pattern">
            <button
              type="button"
              role="tab"
              aria-selected={pattern === 'sigh'}
              onClick={() => {
                setPattern('sigh');
                setElapsed(0);
                lastCue.current = '';
              }}
            >
              Physiological sigh
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={pattern === 'box'}
              onClick={() => {
                setPattern('box');
                setElapsed(0);
                lastCue.current = '';
              }}
            >
              Box breathing
            </button>
          </div>
          <span className="chip chip-sm mono" aria-live="off">
            {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
          </span>
        </div>

        <div className="breath-wrap">
          <div
            className="breath-orb"
            data-running={running}
            style={{ transform: `scale(${scale})` }}
            role="img"
            aria-label={`${phase.label}. ${phase.hint}.`}
          >
            <span>
              <span style={{ display: 'block', fontSize: '0.95rem', color: 'var(--ink-2)' }}>
                {running ? phase.hint : seconds === 0 ? 'One minute done' : 'Ready when you are'}
              </span>
              <span style={{ display: 'block', marginTop: 6 }}>
                {running ? phase.label : seconds === 0 ? 'Notice your shoulders' : 'Press start'}
              </span>
            </span>
          </div>
          <p className="small muted center" style={{ maxWidth: '40ch' }} aria-live="polite">
            {running
              ? phase.label
              : seconds === 60
                ? 'Press start. Follow the circle. Nothing else needs your attention for one minute.'
                : 'Paused. Start again whenever you want.'}
          </p>
        </div>

        <div className="row gap-2" style={{ justifyContent: 'center' }} role="group" aria-label="Controls">
          <button type="button" className="btn btn-primary" onClick={running ? () => setRunning(false) : start}>
            {running ? <Pause size={15} /> : <Play size={15} />}
            {running ? 'Pause' : seconds === 0 ? 'Go again' : seconds === 60 ? 'Start the reset' : 'Resume'}
          </button>
          <button type="button" className="btn" onClick={reset}>
            <RotateCcw size={15} /> Reset
          </button>
          <button
            type="button"
            className="btn btn-icon"
            aria-pressed={audioOn}
            aria-label={audioOn ? 'Mute tone cues' : 'Turn on tone cues'}
            onClick={() => {
              const next = !audioOn;
              setAudioOn(next);
              updateSettings({ audioCues: next });
              if (next) playTone(396);
            }}
          >
            {audioOn ? <Volume2 size={16} /> : <VolumeX size={16} />}
          </button>
        </div>

        <p className="tiny faint center">
          Tone cues are soft and optional. They stay off if you use reduced motion or you are in a shared room.
        </p>
      </section>

      <div className="panel-grid">
        <section className="card card-pad stack gap-3" aria-labelledby="tips-title">
          <span className="eyebrow" id="tips-title">
            <Leaf size={12} aria-hidden="true" /> Before you start
          </span>
          <ul className="steps-list">
            <li>Drop your shoulders away from your ears.</li>
            <li>Unclench your jaw and let your tongue rest low.</li>
            <li>Feet flat. Screen a little further away.</li>
          </ul>
        </section>
        <section className="card card-pad stack gap-3" aria-labelledby="why-title">
          <span className="eyebrow" id="why-title">
            <Wind size={12} aria-hidden="true" /> Why one minute is enough
          </span>
          <p className="small muted">
            The goal is not to calm down completely. It is to get out of fight-or-flight enough to read one card. If you
            still feel loaded after the reset, put the deck down for ten minutes and come back at low energy.
          </p>
        </section>
      </div>

      <section className="card card-pad stack gap-3">
        <Switch
          checked={settings.reducedMotion}
          onChange={(next) => updateSettings({ reducedMotion: next })}
          label="Reduced motion"
          hint="The circle stays still. Count the seconds in your head instead."
        />
      </section>
    </div>
  );
}
