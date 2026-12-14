import type { ConceptNode, StudyModule } from '../types';

export type ArtMotif =
  | 'glycolysis'
  | 'krebs'
  | 'etc'
  | 'synthase'
  | 'recursion'
  | 'stack'
  | 'unwind'
  | 'memo'
  | 'estates'
  | 'ideas'
  | 'debt'
  | 'assembly'
  | 'abstract';

/** Only these decks have hand-drawn, fact-checked diagrams. */
const PRESET_ART_DECKS = new Set(['preset-bio-atp', 'preset-cs-recursion', 'preset-hist-french']);

/**
 * Pick a drawing by the exact preset that ships with the app.
 * A notes or AI deck may share a subject name, but not its facts: those get the abstract map.
 */
export function motifFor(
  node: Pick<ConceptNode, 'title'>,
  deck: Pick<StudyModule, 'id'>
): ArtMotif {
  if (!PRESET_ART_DECKS.has(deck.id)) return 'abstract';
  const key = node.title.toLowerCase();

  if (deck.id === 'preset-bio-atp') {
    if (/glycol|split/.test(key)) return 'glycolysis';
    if (/krebs|citric/.test(key)) return 'krebs';
    if (/electron transport|proton gradient/.test(key)) return 'etc';
    if (/chemiosm|synthase/.test(key)) return 'synthase';
  }

  if (deck.id === 'preset-cs-recursion') {
    if (/call stack|stack frame/.test(key)) return 'stack';
    if (/unwind|pre.?post|order/.test(key)) return 'unwind';
    if (/tail|memo/.test(key)) return 'memo';
    if (/recursion|self-reference|base case/.test(key)) return 'recursion';
  }

  if (deck.id === 'preset-hist-french') {
    if (/assembly|tennis|estates-general/.test(key)) return 'assembly';
    if (/estate|inequal|three estates/.test(key)) return 'estates';
    if (/enlighten|ideas|illegitimacy/.test(key)) return 'ideas';
    if (/debt|bankrupt|famine|bread/.test(key)) return 'debt';
  }

  return 'abstract';
}
