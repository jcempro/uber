/** MPL-2.0 · RCF §§6.1 e 10 · FT-004.3b. */
import { expect, it } from 'vitest';
import { compareFuelDrafts, emptyFuelPair } from './fuel-comparison-draft';

it('inicia sem rendimento ou preço por ciclo e requer as duas simulações', () => {
  expect(compareFuelDrafts('urban', emptyFuelPair)).toMatchObject({ status: 'unavailable' });
  expect(compareFuelDrafts('urban', { ...emptyFuelPair, ethanol: { price: '3,40', efficiency: '6,8' } }))
    .toMatchObject({ status: 'unavailable', reason: expect.stringContaining('gasolina') });
});

it('compara as entradas em pt-BR e conserva a ordem exata', () => {
  const ethanol = { price: '4', efficiency: '8' };
  for (const [price, expected] of [['5,0001', 'ethanol'], ['5', 'equal'], ['4,9999', 'gasoline']]) {
    expect(compareFuelDrafts('highway', { ethanol, gasoline: { price, efficiency: '10' } }))
      .toMatchObject({ status: 'compared', cycle: 'highway', lowerCost: expected });
  }
  expect(compareFuelDrafts('mixed', { ethanol, gasoline: { price: '1.000', efficiency: '0' } }).status).toBe('unavailable');
});
