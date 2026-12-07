/** MPL-2.0 · RCF §6.1 · FT-004.4b. */
import { expect, it } from 'vitest';
import { compareFuelDrafts } from './fuel-comparison-draft';
import { editBlendDraft, initialBlendDraft, previewBlend } from './fuel-blend-draft';

const pair = { ethanol: { price: '4', efficiency: '8' }, gasoline: { price: '6', efficiency: '10' } };
const pure = compareFuelDrafts('urban', pair);
it('nos extremos preserva o preço e não classifica o combustível puro como terceira alternativa', () => {
  for (const [percent, price] of [['0,0', '6'], ['100,00', '4']]) {
    expect(previewBlend('urban', pair, { percent, efficiency: '20', volume: '10' }, pure))
      .toMatchObject({ pricePerLitre: { value: { numerator: price, denominator: '1' } }, ranking: null });
  }
});

it('calcula o preço sem inferir eficiência e preserva volume ao alterar a fração', () => {
  const old = { percent: '50', efficiency: '10', volume: '10' };
  const changed = editBlendDraft(old, 'percent', '46');
  expect(changed).toEqual({ percent: '46', efficiency: '', volume: '10' });
  expect(previewBlend('urban', pair, changed, pure)).toMatchObject({ pricePerLitre: { value: { numerator: '127', denominator: '25' } },
    costPerKm: { status: 'unavailable' }, rangeKm: { status: 'unavailable' }, ranking: null });
});

it('compara as três alternativas antes do arredondamento', () => {
  for (const [efficiency, match] of [['10', /Mistura e etanol empatam/], ['10,0001', /A mistura tem o menor/],
    ['9,9999', /entre as três alternativas: etanol/]] as const) {
    expect(previewBlend('urban', pair, { ...initialBlendDraft, efficiency }, pure)).toMatchObject({ ranking: expect.stringMatching(match) });
  }
  expect(previewBlend('highway', pair, { ...initialBlendDraft, efficiency: '10' }, pure)).toMatchObject({ ranking: null });
  const tie = { ...pair, gasoline: { ...pair.gasoline, efficiency: '12' } };
  expect(previewBlend('urban', tie, { ...initialBlendDraft, efficiency: '10' }, compareFuelDrafts('urban', tie)))
    .toMatchObject({ ranking: expect.stringContaining('As três alternativas') });
});
