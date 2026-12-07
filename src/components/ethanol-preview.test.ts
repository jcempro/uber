/** MPL-2.0 · RCF §§5 e 6.1 · FT-004.2. */
import { expect, it } from 'vitest';
import { ethanolReference, previewEthanol } from './ethanol-preview';

it('conserva a referência operacional e mantém preço e volume pendentes', () => {
  expect(ethanolReference).toEqual({ price: '', efficiency: '6,8', usableLitres: '' });
  expect(previewEthanol(ethanolReference)).toMatchObject({ cost: expect.stringContaining('Preço'), range: expect.stringContaining('Volume') });
});

it('aplica valores da simulação e recalcula cada saída com suas dependências', () => {
  const draft = { ...ethanolReference, price: '3,40', usableLitres: '10' };
  expect(previewEthanol(draft)).toEqual({ status: 'preview', cost: 'R$ 0,500/km', range: '68,00 km' });
  expect(previewEthanol({ ...draft, efficiency: '8' })).toMatchObject({ cost: 'R$ 0,425/km', range: '80,00 km' });
  expect(previewEthanol({ ...draft, price: '' })).toMatchObject({ cost: expect.stringContaining('Preço'), range: '68,00 km' });
  expect(previewEthanol({ ...draft, usableLitres: '' })).toMatchObject({ cost: 'R$ 0,500/km', range: expect.stringContaining('Volume') });
  expect(ethanolReference.efficiency).toBe('6,8');
});

it('distingue zero explícito, entradas inválidas e dependência compartilhada', () => {
  const draft = { ...ethanolReference, price: '3,40', usableLitres: '0' };
  expect(previewEthanol(draft)).toMatchObject({ cost: 'R$ 0,500/km', range: '0,00 km' });
  expect(previewEthanol({ ...draft, price: '3.400' })).toMatchObject({ cost: expect.stringContaining('vírgula'), range: '0,00 km' });
  expect(previewEthanol({ ...draft, efficiency: '0' })).toMatchObject({
    cost: expect.stringContaining('Eficiência'), range: expect.stringContaining('Eficiência'),
  });
});
