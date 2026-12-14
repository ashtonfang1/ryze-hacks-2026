import React, { useMemo } from 'react';
import type { JargonTerm } from '../types';

function escapeRegExp(text: string) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function Bionic({ text }: { text: string }) {
  const tokens = text.split(/(\s+)/);
  return (
    <>
      {tokens.map((token, index) => {
        if (/^\s+$/.test(token) || !token) return <React.Fragment key={index}>{token}</React.Fragment>;
        const match = token.match(/^([^\p{L}\p{N}]*)([\p{L}\p{N}]+)([^\p{L}\p{N}]*)$/u);
        if (!match) return <React.Fragment key={index}>{token}</React.Fragment>;
        const [, prefix, core, suffix] = match;
        const bold = Math.max(1, Math.ceil(core.length * 0.42));
        return (
          <React.Fragment key={index}>
            {prefix}
            <b>{core.slice(0, bold)}</b>
            {core.slice(bold)}
            {suffix}
          </React.Fragment>
        );
      })}
    </>
  );
}

export function RichText({
  text,
  jargon,
  bionic = false,
  onTerm
}: {
  text: string;
  jargon?: JargonTerm[];
  bionic?: boolean;
  onTerm?: (term: JargonTerm) => void;
}) {
  const terms = useMemo(
    () =>
      (jargon ?? [])
        .map((item) => item.term)
        .filter(Boolean)
        .sort((a, b) => b.length - a.length),
    [jargon]
  );

  const regex = useMemo(() => {
    if (!terms.length) return null;
    return new RegExp(`(?<![\\p{L}\\p{N}])(${terms.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  }, [terms]);

  const render = (value: string) => (bionic ? <Bionic text={value} /> : <>{value}</>);

  if (!regex) return <span className={bionic ? 'bionic' : undefined}>{render(text)}</span>;

  const parts = text.split(regex);
  return (
    <span className={bionic ? 'bionic' : undefined}>
      {parts.map((part, index) => {
        if (!part) return null;
        const hit = jargon?.find((item) => item.term.toLowerCase() === part.toLowerCase());
        if (hit && onTerm) {
          return (
            <button
              key={index}
              type="button"
              className="term"
              onClick={() => onTerm(hit)}
              title={`What does “${hit.term}” mean?`}
            >
              {part}
            </button>
          );
        }
        return <React.Fragment key={index}>{render(part)}</React.Fragment>;
      })}
    </span>
  );
}

export function Ring({
  value,
  size = 76,
  stroke = 6,
  track = 'var(--line)',
  color = 'var(--accent)',
  children,
  label
}: {
  value: number;
  size?: number;
  stroke?: number;
  track?: string;
  color?: string;
  children?: React.ReactNode;
  label?: string;
}) {
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(1, value));
  return (
    <div className="score-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} role="img" aria-label={label ?? `${Math.round(clamped * 100)} percent`}>
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={track} strokeWidth={stroke} />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={color}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - clamped)}
          style={{ transition: 'stroke-dashoffset 0.5s var(--ease)' }}
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </svg>
      <span aria-hidden="true">{children}</span>
    </div>
  );
}

export function Switch({
  checked,
  onChange,
  label,
  hint,
  ariaLabel
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
  ariaLabel?: string;
}) {
  return (
    <button
      type="button"
      className="switch"
      role="switch"
      aria-checked={checked}
      aria-label={ariaLabel || label || undefined}
      onClick={() => onChange(!checked)}
    >
      <span className="switch-track" aria-hidden="true" />
      <span>
        <span className="switch-label">{label}</span>
        {hint ? <span className="switch-hint">{hint}</span> : null}
      </span>
    </button>
  );
}

export function formatClock(seconds: number) {
  const m = Math.floor(Math.max(0, seconds) / 60);
  const s = Math.max(0, seconds) % 60;
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

