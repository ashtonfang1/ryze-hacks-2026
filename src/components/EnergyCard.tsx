import { BatteryFull, BatteryLow, BatteryMedium, Clock, Sliders } from 'lucide-react';
import { TIER_META } from '../lib/engine';
import { useStudy } from '../lib/store';
import type { Tier } from '../types';

const TIERS: { id: Tier; value: number; Icon: typeof BatteryLow; tone: 'low' | 'steady' | 'deep' }[] = [
  { id: 'low', value: 25, Icon: BatteryLow, tone: 'low' },
  { id: 'steady', value: 58, Icon: BatteryMedium, tone: 'steady' },
  { id: 'deep', value: 88, Icon: BatteryFull, tone: 'deep' }
];

export function EnergyCard() {
  const { bandwidth, setBandwidth: onChange, tier } = useStudy();
  const meta = TIER_META[tier];
  return (
    <section className="card card-pad stack gap-4" aria-labelledby="energy-title" id="energy-card">
      <div className="energy-head">
        <div className="stack" style={{ gap: 4 }}>
          <span className="eyebrow" id="energy-title">
            <Sliders size={12} aria-hidden="true" /> Energy
          </span>
          <div className="energy-value" aria-hidden="true">
            {bandwidth}
            <span>%</span>
          </div>
        </div>
        <span className={`chip ${tier === 'low' ? 'chip-low' : tier === 'deep' ? 'chip-deep' : 'chip-accent'}`}>
          <Clock size={12} aria-hidden="true" /> {meta.minutes} min sprint
        </span>
      </div>

      <div>
        <label className="sr-only" htmlFor="bandwidth">
          Mental energy, from 10 to 100 percent
        </label>
        <input
          id="bandwidth"
          className="range"
          type="range"
          min={10}
          max={100}
          step={1}
          value={bandwidth}
          onChange={(event) => onChange(Number(event.target.value))}
          style={{ ['--fill' as string]: `${((bandwidth - 10) / 90) * 100}%` }}
        />
      </div>

      <div className="tier-list" role="group" aria-label="Pick an energy level">
        {TIERS.map(({ id, value, Icon, tone }) => (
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
                {TIER_META[id].window} · {TIER_META[id].options} choices
              </span>
            </span>
          </button>
        ))}
      </div>
    </section>
  );
}
