/** A small, quiet drawing of the floor: three steps, one of them enough. */
export function FloorMark({ met = false }: { met?: boolean }) {
  return (
    <svg className="floor-mark" viewBox="0 0 48 48" role="img" aria-label={met ? 'Floor met today' : 'The floor'}>
      <path className="floor-mark-base" d="M4 42h40" />
      <path className="floor-mark-stair" d="M5 42V34h10v-8h10v-8h9V6h9v36z" />
      <path className={`floor-mark-top ${met ? 'is-met' : ''}`} d="M34 6h9v12h-9z" />
      <path className="floor-mark-flag" d="M38 6h8l-3 4 3 4h-8z" />
      {met ? (
        <path className="floor-mark-check" d="m36 12 2 2 4-5" />
      ) : (
        <circle className="floor-mark-dot" cx="12" cy="38" r="2" />
      )}
    </svg>
  );
}

/** The same idea, wide enough to carry the onboarding step without a paragraph. */
export function FloorPath() {
  return (
    <svg
      className="floor-path"
      viewBox="0 0 520 104"
      role="img"
      aria-label="The floor: one minute or one check is a complete day"
    >
      <path className="floor-path-route" d="M24 78c55-4 58-22 118-24s67-22 132-22 88-12 122-16" />
      <path className="floor-path-dot" d="M30 78h1" />
      <g className="floor-path-step">
        <rect x="40" y="66" width="92" height="13" rx="5" />
        <rect x="156" y="55" width="112" height="13" rx="5" />
        <rect x="292" y="42" width="148" height="13" rx="5" className="is-top" />
      </g>
      <circle className="floor-path-pin" cx="74" cy="58" r="4" />
      <circle className="floor-path-pin" cx="202" cy="47" r="4" />
      <circle className="floor-path-pin" cx="358" cy="34" r="4" />
      <path className="floor-path-flag" d="M358 34V14l22 7-22 7" />
      <text className="floor-path-label" x="86" y="96" textAnchor="middle">
        1 min
      </text>
      <text className="floor-path-label" x="212" y="85" textAnchor="middle">
        or 1 check
      </text>
      <text className="floor-path-label" x="366" y="72" textAnchor="middle">
        a full day
      </text>
    </svg>
  );
}
