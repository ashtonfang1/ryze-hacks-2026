import { describe, expect, it } from 'vitest';
import { PRESET_MODULES } from '../data/presets';
import { motifFor } from './art';

describe('concept drawings', () => {
  it('maps every preset concept to the intended drawing', () => {
    const motifs = PRESET_MODULES.flatMap((deck) =>
      deck.nodes.map((node, index) => [`${deck.id}:${index}`, motifFor(node, deck)] as const)
    );

    expect(Object.fromEntries(motifs)).toEqual({
      'preset-bio-atp:0': 'glycolysis',
      'preset-bio-atp:1': 'krebs',
      'preset-bio-atp:2': 'etc',
      'preset-bio-atp:3': 'synthase',
      'preset-cs-recursion:0': 'recursion',
      'preset-cs-recursion:1': 'stack',
      'preset-cs-recursion:2': 'unwind',
      'preset-cs-recursion:3': 'memo',
      'preset-hist-french:0': 'estates',
      'preset-hist-french:1': 'ideas',
      'preset-hist-french:2': 'debt',
      'preset-hist-french:3': 'assembly'
    });
  });

  it('uses the abstract map for a custom deck, even when a title or subject matches a preset', () => {
    expect(
      motifFor(
        { title: 'Glycolysis: a harmless preview for the immune system' },
        { id: 'notes-student-deck' }
      )
    ).toBe('abstract');
    expect(motifFor({ title: 'Call stack frames' }, { id: 'ai-generated-deck' })).toBe('abstract');
  });
});
