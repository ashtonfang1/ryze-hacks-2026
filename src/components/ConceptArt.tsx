import { useId } from 'react';
import type { ReactNode } from 'react';
import type { ConceptNode, StudyModule } from '../types';
import { motifFor, type ArtMotif } from '../lib/art';

const VISUAL_LABEL: Record<ArtMotif, string> = {
  glycolysis: 'Diagram: glucose splits into two pyruvate, with two ATP and two NADH as the quick payoff.',
  krebs: 'Diagram: a carbon cycle loads electron carriers and releases carbon dioxide.',
  etc: 'Diagram: electrons fall along the inner membrane while protons are pumped uphill.',
  synthase: 'Diagram: protons flow through a rotor and turn ADP into ATP.',
  recursion: 'Diagram: nested copies of the same problem shrink toward a base case.',
  stack: 'Diagram: call frames pile up on a last-in, first-out stack.',
  unwind: 'Diagram: a recursive path goes down, then answers return in the opposite order.',
  memo: 'Diagram: a repeated branch is saved in a cache and reused.',
  estates: 'Diagram: two small privileged groups tower over the vast third estate under a tax burden.',
  ideas: 'Diagram: an open book, a lightbulb and a crown: consent challenges divine right.',
  debt: 'Diagram: war debt bars climb while bread becomes scarce and costly.',
  assembly: 'Diagram: the third estate leaves its block and gathers around a new constitution on a tennis court.',
  abstract: 'Diagram: a dotted path connects three ideas and ends in a bright ring.'
};

export function ConceptArt({
  node,
  deck,
  className = ''
}: {
  node: ConceptNode;
  deck: StudyModule;
  className?: string;
}) {
  const motif = motifFor(node, deck);
  const raw = useId().replace(/[^a-zA-Z0-9_-]/g, '');
  const dots = `ca-dots-${raw}`;
  const arrow = `ca-arrow-${raw}`;
  return (
    <div className={`concept-art ${className}`} data-motif={motif}>
      <svg viewBox="0 0 640 190" role="img" aria-label={VISUAL_LABEL[motif]}>
        <defs>
          <pattern id={dots} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="1" className="ca-dot" />
          </pattern>
          <marker id={arrow} markerWidth="7" markerHeight="7" refX="5.5" refY="3.5" orient="auto">
            <path d="M0 0 7 3.5 0 7Z" className="ca-accent-fill" />
          </marker>
        </defs>
        <rect x="0.5" y="0.5" width="639" height="189" rx="19" className="ca-bg" />
        <rect x="0.5" y="0.5" width="639" height="189" rx="19" fill={`url(#${dots})`} />
        <Art motif={motif} arrow={`url(#${arrow})`} />
      </svg>
    </div>
  );
}

function Art({ motif, arrow }: { motif: ArtMotif; arrow: string }) {
  switch (motif) {
    case 'glycolysis':
      return (
        <g>
          <rect x="28" y="28" width="226" height="126" rx="28" className="ca-line-soft" strokeDasharray="4 7" />
          <text x="44" y="49" className="ca-label">
            CYTOSOL
          </text>
          <polygon points="141,56 171,74 171,108 141,126 111,108 111,74" className="ca-soft" />
          <circle cx="141" cy="91" r="6" className="ca-accent-fill" />
          <text x="141" y="149" textAnchor="middle" className="ca-label">
            GLUCOSE
          </text>
          <path d="M183 91h48c20 0 17-23 37-23h31" className="ca-accent" markerEnd={arrow} />
          <path d="M231 91c20 0 17 23 37 23h31" className="ca-accent" markerEnd={arrow} />
          <g className="ca-line">
            <path d="M330 63h34M330 117h34" />
            <circle cx="332" cy="63" r="6" className="ca-soft" />
            <circle cx="350" cy="63" r="6" className="ca-soft" />
            <circle cx="368" cy="63" r="6" className="ca-soft" />
            <circle cx="332" cy="117" r="6" className="ca-soft" />
            <circle cx="350" cy="117" r="6" className="ca-soft" />
            <circle cx="368" cy="117" r="6" className="ca-soft" />
          </g>
          <text x="350" y="149" textAnchor="middle" className="ca-label">
            PYRUVATE ×2
          </text>
          <Token x="482" y="42" width="84" label="2 ATP" />
          <Token x="482" y="78" width="100" label="2 NADH" />
          <path d="M392 77c24 0 36-14 60-16" className="ca-line-soft" strokeDasharray="3 5" />
        </g>
      );
    case 'krebs':
      return (
        <g>
          <text x="34" y="92" className="ca-label">
            PYRUVATE
          </text>
          <path d="M44 108h76" className="ca-line" strokeDasharray="4 5" />
          <path d="M110 108h66" className="ca-accent" markerEnd={arrow} />
          <ellipse cx="292" cy="101" rx="92" ry="56" className="ca-line-soft" strokeDasharray="4 7" />
          <path d="M218 72c19-27 79-33 116-9s44 62 10 83" className="ca-accent" markerEnd={arrow} />
          <polygon points="292,71 316,85 316,113 292,127 268,113 268,85" className="ca-soft" />
          <circle cx="292" cy="99" r="6" className="ca-accent-fill" />
          <text x="292" y="158" textAnchor="middle" className="ca-label">
            2 TURNS
          </text>
          <g className="ca-warm-line">
            <circle cx="244" cy="40" r="8" />
            <circle cx="282" cy="24" r="5" />
            <circle cx="321" cy="38" r="7" />
            <path d="M244 49v8M282 30v4M321 46v5" />
          </g>
          <text x="332" y="31" className="ca-label">
            CO₂
          </text>
          <Token x="480" y="42" width="88" label="NADH ×3" />
          <Token x="480" y="82" width="88" label="FADH₂" />
          <Token x="480" y="122" width="88" label="2 ATP" />
          <path d="M388 84c24 0 30 4 58 4M388 106c22 0 42 16 58 22" className="ca-line-soft" strokeDasharray="3 5" />
        </g>
      );
    case 'etc':
      return (
        <g>
          <rect x="22" y="86" width="596" height="46" rx="10" className="ca-soft-wash" />
          <path d="M22 86h596M22 132h596" className="ca-line" />
          <text x="24" y="160" className="ca-label">
            INNER MEMBRANE
          </text>
          <g className="ca-soft">
            <rect x="150" y="80" width="38" height="56" rx="9" />
            <rect x="298" y="80" width="38" height="56" rx="9" />
            <rect x="446" y="80" width="38" height="56" rx="9" />
          </g>
          <path d="M169 80V54M169 54l-5 9M169 54l5 9" className="ca-accent" />
          <path d="M317 80V54M317 54l-5 9M317 54l5 9" className="ca-accent" />
          <path d="M465 80V54M465 54l-5 9M465 54l5 9" className="ca-accent" />
          <path
            d="M48 108h78c14 0 18-10 31-10h30c14 0 18 10 31 10h54c14 0 18-10 31-10h30c14 0 18 10 31 10h63c15 0 19-12 33-12h38"
            className="ca-accent"
            markerEnd={arrow}
          />
          <circle cx="112" cy="108" r="3.5" className="ca-accent-fill" />
          <circle cx="254" cy="98" r="3.5" className="ca-accent-fill" />
          <circle cx="385" cy="108" r="3.5" className="ca-accent-fill" />
          <circle cx="514" cy="96" r="3.5" className="ca-accent-fill" />
          <text x="76" y="86" className="ca-label">
            e⁻
          </text>
          <g className="ca-accent">
            <circle cx="214" cy="42" r="4" />
            <circle cx="238" cy="36" r="4" />
            <circle cx="262" cy="45" r="4" />
            <circle cx="362" cy="40" r="4" />
            <circle cx="386" cy="47" r="4" />
            <circle cx="506" cy="38" r="4" />
            <circle cx="530" cy="46" r="4" />
          </g>
          <text x="226" y="27" className="ca-label">
            H⁺
          </text>
          <circle cx="560" cy="56" r="12" className="ca-warm" />
          <text x="560" y="60" textAnchor="middle" className="ca-token-text">
            O₂
          </text>
          <text x="560" y="154" textAnchor="middle" className="ca-note">
            H₂O
          </text>
          <path d="M560 70v68" className="ca-line-soft" strokeDasharray="3 5" />
        </g>
      );
    case 'synthase':
      return (
        <g>
          <rect x="24" y="76" width="590" height="46" rx="10" className="ca-soft-wash" />
          <path d="M24 76h590M24 122h590" className="ca-line" />
          <text x="26" y="150" className="ca-label">
            MEMBRANE
          </text>
          <path d="M278 40h72l-20 23h-32z" className="ca-soft" />
          <path d="M300 63v34M328 63v34" className="ca-line" />
          <circle cx="314" cy="112" r="27" className="ca-soft" />
          <g className="ca-line">
            <path d="M314 87v50M289 112h50M296 94l36 36M332 94l-36 36" />
          </g>
          <circle cx="314" cy="112" r="7" className="ca-accent-fill" />
          <path d="M342 96c16-16 14-40 2-48" className="ca-accent" strokeDasharray="4 5" markerEnd={arrow} />
          <path d="M300 36V18M314 34V14M328 36V18" className="ca-accent" markerEnd={arrow} />
          <g className="ca-accent">
            <circle cx="238" cy="42" r="4" />
            <circle cx="260" cy="32" r="4" />
            <circle cx="366" cy="30" r="4" />
            <circle cx="390" cy="42" r="4" />
          </g>
          <text x="260" y="66" className="ca-label">
            H⁺ FLOW
          </text>
          <path d="M342 112h54" className="ca-accent" markerEnd={arrow} />
          <Token x="438" y="98" width="84" label="ATP" />
          <text x="480" y="152" className="ca-note">
            ~28 a turn
          </text>
          <path d="M314 146v20" className="ca-line-soft" strokeDasharray="3 5" />
        </g>
      );
    case 'recursion':
      return (
        <g>
          <rect x="48" y="26" width="210" height="132" rx="20" className="ca-line" />
          <rect x="70" y="41" width="166" height="102" rx="16" className="ca-line-soft" />
          <rect x="92" y="56" width="122" height="72" rx="13" className="ca-soft" />
          <rect x="114" y="70" width="78" height="44" rx="10" className="ca-surface" />
          <circle cx="153" cy="92" r="6" className="ca-accent-fill" />
          <text x="153" y="112" textAnchor="middle" className="ca-label">
            BASE
          </text>
          <path d="M270 136c44 0 60-29 60-56" className="ca-accent" strokeDasharray="4 6" markerEnd={arrow} />
          <g className="ca-line">
            <rect x="346" y="46" width="76" height="30" rx="15" />
            <rect x="450" y="46" width="100" height="30" rx="15" />
            <rect x="506" y="102" width="80" height="30" rx="15" className="ca-soft" />
            <path d="M422 61h18M492 61l14 36h-16" markerEnd={arrow} />
          </g>
          <text x="384" y="65" textAnchor="middle" className="ca-token-text">
            f(n)
          </text>
          <text x="500" y="65" textAnchor="middle" className="ca-token-text">
            f(n − 1)
          </text>
          <text x="546" y="121" textAnchor="middle" className="ca-token-text">
            f(0)
          </text>
          <path d="M596 102h-70" className="ca-line-soft" strokeDasharray="3 5" />
          <text x="346" y="156" className="ca-label">
            NO CALL LEFT
          </text>
        </g>
      );
    case 'stack':
      return (
        <g>
          <path d="M94 24v148" className="ca-line-soft" strokeDasharray="4 6" />
          <g>
            <rect x="102" y="28" width="186" height="28" rx="9" className="ca-soft" />
            <rect x="102" y="65" width="186" height="28" rx="9" className="ca-line" />
            <rect x="102" y="102" width="186" height="28" rx="9" className="ca-line" />
            <rect x="102" y="139" width="186" height="28" rx="9" className="ca-surface" />
          </g>
          <text x="195" y="47" textAnchor="middle" className="ca-token-text">
            f(1)
          </text>
          <text x="195" y="84" textAnchor="middle" className="ca-token-text">
            f(2)
          </text>
          <text x="195" y="121" textAnchor="middle" className="ca-token-text">
            f(3)
          </text>
          <text x="195" y="158" textAnchor="middle" className="ca-token-text">
            base
          </text>
          <path d="M330 28v88" className="ca-accent" markerEnd={arrow} />
          <text x="338" y="24" className="ca-label">
            PUSH
          </text>
          <path d="M396 148V62" className="ca-accent" markerEnd={arrow} />
          <text x="404" y="156" className="ca-label">
            POP
          </text>
          <path d="M324 130c22 15 38 15 58 1" className="ca-line-soft" strokeDasharray="4 5" />
          <text x="454" y="52" className="ca-label">
            ONE FRAME
          </text>
          <text x="454" y="76" className="ca-note">
            per call
          </text>
          <circle cx="462" cy="54" r="5" className="ca-accent-fill" />
        </g>
      );
    case 'unwind':
      return (
        <g>
          <path d="M124 34v88c0 20 16 32 38 32h232c22 0 38-12 38-32V34" className="ca-line" />
          <path d="M432 44V30" className="ca-accent" markerEnd={arrow} />
          <text x="106" y="26" className="ca-label">
            PRE
          </text>
          <text x="416" y="26" textAnchor="end" className="ca-label">
            POST
          </text>
          <g className="ca-accent">
            <circle cx="124" cy="58" r="4" />
            <circle cx="124" cy="88" r="4" />
            <circle cx="124" cy="118" r="4" />
            <circle cx="408" cy="118" r="4" />
            <circle cx="408" cy="88" r="4" />
            <circle cx="408" cy="58" r="4" />
          </g>
          <text x="94" y="62" className="ca-token-text">
            3
          </text>
          <text x="94" y="92" className="ca-token-text">
            2
          </text>
          <text x="94" y="122" className="ca-token-text">
            1
          </text>
          <text x="422" y="122" className="ca-token-text">
            1
          </text>
          <text x="422" y="92" className="ca-token-text">
            2
          </text>
          <text x="422" y="62" className="ca-token-text">
            3
          </text>
          <g className="ca-warm-line">
            <path d="M254 138l6 6 6-6-6-6z" />
            <path d="M274 138l6 6 6-6-6-6z" />
            <path d="M294 138l6 6 6-6-6-6z" />
          </g>
        </g>
      );
    case 'memo':
      return (
        <g>
          <g className="ca-line">
            <path d="M70 38v34M70 38h48M70 72h48M70 72v34M70 38v34" />
            <path d="M48 106v32M94 106v32" />
          </g>
          <circle cx="70" cy="38" r="9" className="ca-soft" />
          <circle cx="48" cy="106" r="7" className="ca-surface" />
          <circle cx="94" cy="106" r="7" className="ca-surface" />
          <circle cx="94" cy="146" r="7" className="ca-accent-fill" />
          <circle cx="48" cy="146" r="7" className="ca-accent-fill" />
          <path d="M48 106v32M94 106v32" className="ca-line-soft" strokeDasharray="3 4" />
          <path d="M110 140c36 0 44-20 74-20" className="ca-accent" strokeDasharray="4 5" markerEnd={arrow} />
          <rect x="286" y="38" width="148" height="102" rx="16" className="ca-surface" />
          <g className="ca-line">
            <rect x="304" y="58" width="24" height="24" rx="5" />
            <rect x="336" y="58" width="24" height="24" rx="5" />
            <rect x="368" y="58" width="24" height="24" rx="5" />
            <rect x="400" y="58" width="24" height="24" rx="5" />
            <rect x="304" y="90" width="24" height="24" rx="5" />
            <rect x="336" y="90" width="24" height="24" rx="5" className="ca-soft" />
            <rect x="368" y="90" width="24" height="24" rx="5" />
            <rect x="400" y="90" width="24" height="24" rx="5" />
          </g>
          <text x="360" y="132" textAnchor="middle" className="ca-label">
            CACHE
          </text>
          <path d="M452 88h34" className="ca-accent" markerEnd={arrow} />
          <circle cx="522" cy="88" r="24" className="ca-warm" />
          <path d="M522 76v14h10" className="ca-warm-line" />
          <text x="522" y="154" textAnchor="middle" className="ca-label">
            REUSE
          </text>
          <circle cx="108" cy="38" r="3" className="ca-accent-fill" />
        </g>
      );
    case 'estates':
      return (
        <g>
          <path d="M60 156h520" className="ca-line" />
          <rect x="103" y="100" width="76" height="56" rx="8" className="ca-warm" />
          <rect x="199" y="88" width="76" height="68" rx="8" className="ca-warm" />
          <rect x="295" y="64" width="244" height="92" rx="10" className="ca-soft" />
          <text x="141" y="94" textAnchor="middle" className="ca-label">
            1st
          </text>
          <text x="237" y="82" textAnchor="middle" className="ca-label">
            2nd
          </text>
          <text x="417" y="88" textAnchor="middle" className="ca-label">
            3rd
          </text>
          <text x="417" y="132" textAnchor="middle" className="ca-number">
            98%
          </text>
          <g className="ca-ink-dot">
            <circle cx="326" cy="78" r="2.5" />
            <circle cx="343" cy="73" r="2.5" />
            <circle cx="360" cy="80" r="2.5" />
            <circle cx="377" cy="72" r="2.5" />
            <circle cx="394" cy="79" r="2.5" />
            <circle cx="411" cy="72" r="2.5" />
            <circle cx="428" cy="80" r="2.5" />
            <circle cx="445" cy="73" r="2.5" />
            <circle cx="462" cy="79" r="2.5" />
            <circle cx="479" cy="73" r="2.5" />
            <circle cx="512" cy="79" r="2.5" />
          </g>
          <path d="M376 58c-26-22-84-26-130-4" className="ca-accent" markerEnd={arrow} />
          <text x="280" y="42" textAnchor="middle" className="ca-label">
            TAX
          </text>
          <path d="M130 64l16-15 16 15v18h-32z" className="ca-surface" />
          <path d="M138 80h16M146 68v14" className="ca-line" />
          <text x="146" y="112" textAnchor="middle" className="ca-token-text ca-secondary">
            CLERGY
          </text>
          <text x="237" y="168" textAnchor="middle" className="ca-label ca-secondary">
            NO TAX
          </text>
        </g>
      );
    case 'ideas':
      return (
        <g>
          <path d="M176 136c45-20 91-20 144 0 53-20 99-20 144 0l-16 22H192z" className="ca-surface" />
          <path d="M320 136v22M206 144c36-13 74-13 114 0M320 144c40-13 78-13 114 0" className="ca-line" />
          <path d="M320 54c-9 11-16 20-16 31a16 16 0 0 0 32 0c0-11-7-20-16-31z" className="ca-warm" />
          <circle cx="320" cy="84" r="4" className="ca-warm-line" />
          <path d="M320 38v-14M276 48l-10-10M364 48l10-10M256 80h-15M384 80h15" className="ca-accent" />
          <path d="M96 92l24-17 24 17v20H96zM110 88h20" className="ca-line" />
          <path d="M82 73c26-14 50-14 76 0" className="ca-line-soft" strokeDasharray="3 5" />
          <path d="M126 72V55M116 59l10-8 10 8" className="ca-accent" />
          <rect x="448" y="69" width="112" height="48" rx="7" className="ca-soft" />
          <path d="M465 84h76M465 96h58" className="ca-line" />
          <text x="504" y="108" textAnchor="middle" className="ca-token-text">
            CONSENT
          </text>
          <path d="M390 82c20-15 34-17 52-13" className="ca-line-soft" strokeDasharray="4 5" markerEnd={arrow} />
        </g>
      );
    case 'debt':
      return (
        <g>
          <path d="M56 156h236" className="ca-line" />
          <g className="ca-soft">
            <rect x="72" y="132" width="24" height="24" rx="5" />
            <rect x="112" y="112" width="24" height="44" rx="5" />
            <rect x="152" y="90" width="24" height="66" rx="5" />
            <rect x="192" y="58" width="24" height="98" rx="5" />
            <rect x="232" y="72" width="24" height="84" rx="5" className="ca-warm" />
          </g>
          <path d="M84 122l40-22 40-18 40-22 54-14" className="ca-accent" markerEnd={arrow} />
          <text x="62" y="174" className="ca-label">
            WAR DEBT
          </text>
          <path d="M404 154V48" className="ca-line" />
          <path d="M390 80c12-14 30-14 42 0M390 104c12-14 30-14 42 0M390 128c12-14 30-14 42 0" className="ca-warm-line" />
          <path d="M404 154c-15-7-26-20-28-38M404 154c15-7 26-20 28-38" className="ca-warm-line" />
          <path d="M486 138c18-17 60-20 80 0l-9 18h-62z" className="ca-warm" />
          <path d="M508 142l5 10M530 142l5 10" className="ca-line" />
          <path d="M484 106l18-16 18 16" className="ca-accent" markerEnd={arrow} />
          <circle cx="530" cy="66" r="23" className="ca-surface" />
          <text x="530" y="72" textAnchor="middle" className="ca-token-text">
            1788
          </text>
          <text x="432" y="174" className="ca-label">
            BREAD
          </text>
        </g>
      );
    case 'assembly':
      return (
        <g>
          <rect x="298" y="28" width="298" height="124" rx="7" className="ca-line" />
          <path d="M447 28v124" className="ca-line-soft" strokeDasharray="5 6" />
          <path d="M438 28v124M456 28v124" className="ca-line" />
          <rect x="386" y="56" width="74" height="84" rx="5" className="ca-surface" />
          <path d="M446 56v16h14" className="ca-line" />
          <path d="M402 82h40M402 94h34M402 106h40M402 118h26" className="ca-line-soft" />
          <circle cx="434" cy="126" r="7" className="ca-soft" />
          <path d="M246 88h42" className="ca-accent" markerEnd={arrow} />
          <rect x="64" y="90" width="56" height="52" rx="7" className="ca-warm" />
          <rect x="132" y="90" width="56" height="52" rx="7" className="ca-warm" />
          <rect x="200" y="90" width="56" height="52" rx="7" className="ca-soft" />
          <text x="92" y="120" textAnchor="middle" className="ca-label">
            1
          </text>
          <text x="160" y="120" textAnchor="middle" className="ca-label">
            2
          </text>
          <text x="228" y="120" textAnchor="middle" className="ca-label">
            3
          </text>
          <g className="ca-accent">
            <circle cx="212" cy="70" r="3" />
            <circle cx="228" cy="62" r="3" />
            <circle cx="244" cy="70" r="3" />
            <circle cx="260" cy="62" r="3" />
            <circle cx="276" cy="70" r="3" />
          </g>
          <path d="M198 160c52-10 98-10 148 0" className="ca-line-soft" strokeDasharray="4 6" />
          <text x="550" y="170" textAnchor="end" className="ca-label">
            1789
          </text>
        </g>
      );
    default:
      return (
        <g>
          <path
            d="M54 144c78-10 82-64 156-70s92 34 158 16 82-52 140-58"
            className="ca-accent"
            strokeDasharray="4 7"
          />
          <circle cx="132" cy="123" r="12" className="ca-soft" />
          <circle cx="300" cy="82" r="15" className="ca-surface" />
          <circle cx="470" cy="70" r="18" className="ca-line" />
          <circle cx="540" cy="34" r="25" className="ca-soft" />
          <circle cx="540" cy="34" r="7" className="ca-accent-fill" />
          <path d="M504 66c16-20 40-24 54-8" className="ca-line-soft" />
          <g className="ca-ink-dot">
            <circle cx="132" cy="123" r="3" />
            <circle cx="300" cy="82" r="4" />
            <circle cx="470" cy="70" r="4" />
          </g>
        </g>
      );
  }
}

function Token({ x, y, width, label }: { x: string; y: string; width: string; label: string }) {
  return (
    <g>
      <rect x={x} y={y} width={width} height="26" rx="13" className="ca-token" />
      <text x={Number(x) + Number(width) / 2} y={Number(y) + 17} textAnchor="middle" className="ca-token-text">
        {label}
      </text>
    </g>
  );
}

const GLYPH: Record<ArtMotif, ReactNode> = {
  glycolysis: (
    <>
      <polygon points="24,8 39,16 39,32 24,40 9,32 9,16" className="glyph-soft" />
      <path d="M17 24h14M24 17v14" className="glyph-line" />
    </>
  ),
  krebs: (
    <>
      <path d="M24 9a15 15 0 1 0 15 15" className="glyph-line" />
      <path d="M36 13l3 11-11-1" className="glyph-line" />
      <circle cx="24" cy="24" r="5" className="glyph-soft" />
    </>
  ),
  etc: (
    <>
      <path d="M6 17h36M6 33h36" className="glyph-ink" />
      <path d="M9 25h7c4 0 3-6 8-6h6c4 0 3 6 8 6h5" className="glyph-line" />
      <circle cx="19" cy="24" r="2" className="glyph-dot" />
    </>
  ),
  synthase: (
    <>
      <path d="M9 14h30M9 34h30" className="glyph-ink" />
      <circle cx="24" cy="24" r="8" className="glyph-soft" />
      <path d="M24 16v16M16 24h16M18 18l12 12M30 18L18 30" className="glyph-line" />
    </>
  ),
  recursion: (
    <>
      <rect x="8" y="8" width="32" height="32" rx="6" className="glyph-ink" />
      <rect x="15" y="15" width="18" height="18" rx="4" className="glyph-line" />
      <circle cx="24" cy="24" r="2.5" className="glyph-dot" />
    </>
  ),
  stack: (
    <>
      <rect x="10" y="9" width="28" height="7" rx="2" className="glyph-soft" />
      <rect x="10" y="20" width="28" height="7" rx="2" className="glyph-ink" />
      <rect x="10" y="31" width="28" height="7" rx="2" className="glyph-ink" />
      <path d="M41 10v26" className="glyph-line" />
    </>
  ),
  unwind: (
    <>
      <path d="M12 9v22c0 6 4 8 9 8h6c5 0 9-2 9-8V9" className="glyph-line" />
      <path d="M36 14V9M36 9l-4 4" className="glyph-dot" />
      <circle cx="12" cy="16" r="2" className="glyph-dot" />
      <circle cx="36" cy="30" r="2" className="glyph-dot" />
    </>
  ),
  memo: (
    <>
      <rect x="8" y="8" width="13" height="13" rx="3" className="glyph-ink" />
      <rect x="27" y="8" width="13" height="13" rx="3" className="glyph-soft" />
      <rect x="8" y="27" width="13" height="13" rx="3" className="glyph-soft" />
      <rect x="27" y="27" width="13" height="13" rx="3" className="glyph-ink" />
      <path d="M21 21l6 6" className="glyph-line" />
    </>
  ),
  estates: (
    <>
      <rect x="8" y="24" width="9" height="16" rx="2" className="glyph-soft" />
      <rect x="19" y="18" width="9" height="22" rx="2" className="glyph-soft" />
      <rect x="30" y="10" width="12" height="30" rx="2" className="glyph-ink" />
      <circle cx="36" cy="17" r="1.6" className="glyph-dot" />
      <circle cx="36" cy="24" r="1.6" className="glyph-dot" />
    </>
  ),
  ideas: (
    <>
      <path d="M7 31c7-4 13-4 17 0 4-4 10-4 17 0" className="glyph-ink" />
      <path d="M24 11c-5 7-7 9-7 13a7 7 0 0 0 14 0c0-4-2-6-7-13z" className="glyph-soft" />
      <path d="M24 7V3M14 11l-3-3M34 11l3-3" className="glyph-line" />
    </>
  ),
  debt: (
    <>
      <path d="M8 38h32" className="glyph-ink" />
      <rect x="10" y="27" width="6" height="11" rx="1.5" className="glyph-soft" />
      <rect x="20" y="20" width="6" height="18" rx="1.5" className="glyph-soft" />
      <rect x="30" y="12" width="6" height="26" rx="1.5" className="glyph-dot" />
      <path d="M10 24l10-7 8 3 9-9" className="glyph-line" />
    </>
  ),
  assembly: (
    <>
      <path d="M13 8h22v32H13z" className="glyph-ink" />
      <path d="M18 15h12M18 21h9M18 27h12" className="glyph-line" />
      <circle cx="38" cy="36" r="5" className="glyph-soft" />
      <path d="M7 34h8" className="glyph-dot" />
    </>
  ),
  abstract: (
    <>
      <path d="M6 34c8-1 8-13 16-13s8 7 16 3 6-12 6-16" className="glyph-line" />
      <circle cx="14" cy="30" r="3" className="glyph-soft" />
      <circle cx="24" cy="22" r="3" className="glyph-ink" />
      <circle cx="39" cy="10" r="5" className="glyph-dot" />
    </>
  )
};

export function ConceptGlyph({
  node,
  deck,
  className = ''
}: {
  node: ConceptNode;
  deck: StudyModule;
  className?: string;
}) {
  const motif = motifFor(node, deck);
  return (
    <span className={`concept-glyph ${className}`} aria-hidden="true">
      <svg viewBox="0 0 48 48">
        <rect x="0.5" y="0.5" width="47" height="47" rx="13" className="glyph-bg" />
        {GLYPH[motif]}
      </svg>
    </span>
  );
}
