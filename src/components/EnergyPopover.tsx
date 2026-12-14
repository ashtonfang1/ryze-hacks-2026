import { useEffect, useRef } from 'react';
import { BatteryFull, BatteryLow, BatteryMedium, Clock, X } from 'lucide-react';
import { TIER_META } from '../lib/engine';
import type { Tier } from '../types';

const CHOICES: { id: Tier; value: number; Icon: typeof BatteryLow; tone: string; copy: string }[] = [
  { id: 'low', value: 25, Icon: BatteryLow, tone: 'low', copy: 'One sentence, two choices' },
  { id: 'steady', value: 58, Icon: BatteryMedium, tone: 'steady', copy: 'Full card, four choices' },
  { id: 'deep', value: 88, Icon: BatteryFull, tone: 'deep', copy: 'Nuance, traps, synthesis' }
];

export function EnergyPopover({
  bandwidth,
  tier,
  onChange,
  onClose
}: {
  bandwidth: number;
  tier: Tier;
  onChange: (value: number) => void;
  onClose: () => void;
}) {
  const panel = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const closeRef = useRef(onClose);
  closeRef.current = onClose;

  useEffect(() => {
    const previous = document.activeElement as HTMLElement | null;
    const trigger = document.getElementById('energy-pill');
    slider.current?.focus();

    const onKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.stopPropagation();
        closeRef.current();
      }
    };
    const onPointerDown = (event: MouseEvent) => {
      const target = event.target as Element | null;
      if (!panel.current || !target) return;
      if (panel.current.contains(target)) return;
      if (target.closest('#energy-pill')) return;
      closeRef.current();
    };

    document.addEventListener('keydown', onKey, true);
    document.addEventListener('mousedown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKey, true);
      document.removeEventListener('mousedown', onPointerDown);
      (trigger ?? previous)?.focus?.();
    };
  }, []);

  return (
    <div
      className="popover"
      id="energy-popover"
      role="dialog"
      aria-modal="false"
      aria-labelledby="energy-popover-title"
      ref={panel}
    >
      <div className="row spread gap-3">
        <div className="stack" style={{ gap: 2 }}>
          <span className="eyebrow" id="energy-popover-title">
            Energy right now
          </span>
          <span className="energy-value" style={{ fontSize: '1.9rem' }}>
            {bandwidth}
            <span>%</span>
          </span>
        </div>
        <div className="row gap-2">
          <span className="chip chip-sm">
            <Clock size={12} aria-hidden="true" /> {TIER_META[tier].minutes} min
          </span>
          <button type="button" className="btn btn-icon btn-ghost btn-sm" onClick={onClose} aria-label="Close energy panel">
            <X size={16} />
          </button>
        </div>
      </div>

      <input
        ref={slider}
        className="range"
        type="range"
        min={10}
        max={100}
        value={bandwidth}
        onChange={(event) => onChange(Number(event.target.value))}
        aria-label="Mental energy, from 10 to 100 percent"
        style={{ ['--fill' as string]: `${((bandwidth - 10) / 90) * 100}%`, marginTop: 10 }}
      />
      <p className="help" style={{ marginTop: 4 }}>
        {TIER_META[tier].blurb}
      </p>

      <div className="tier-list" role="group" aria-label="Energy presets" style={{ marginTop: 6 }}>
        {CHOICES.map(({ id, value, Icon, tone, copy }) => (
          <button
            key={id}
            type="button"
            className="tier-row"
            aria-pressed={tier === id}
            onClick={() => onChange(value)}
          >
            <span className="tier-glyph" data-tone={tone} aria-hidden="true">
              <Icon size={15} />
            </span>
            <span className="grow">
              <span className="tier-name">{TIER_META[id].name}</span>
              <span className="tier-window">
                {TIER_META[id].window} · {copy}
              </span>
            </span>
          </button>
        ))}
      </div>

      <p className="tiny faint" style={{ marginTop: 8 }}>
        Changes the card, the check and the sprint length. Your place in the quiz stays put.
      </p>
    </div>
  );
}
