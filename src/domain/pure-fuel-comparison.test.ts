/** MPL-2.0 · RCF §6.1 · FT-004.3a. */
import { expect, it } from 'vitest';
import { INITIAL_FUEL_CONFIGURATIONS, INITIAL_VEHICLE_PARAMETERS } from './defaults';
import { resolvePureFuelMetrics } from './fuel-metrics';
import type { DrivingCycle, NumericParameter } from './model';
import { comparePureFuelCosts } from './pure-fuel-comparison';

const limits = { maxInputLength: 128, maxDigits: 256 };
function trial(kind: 'ethanol' | 'gasoline', price: string, efficiency: string, cycle: DrivingCycle = 'urban', vehicleId = 'yaris') {
  const base = INITIAL_FUEL_CONFIGURATIONS[0];
  if (base.kind !== 'ethanol') throw new Error('Configuração inicial de etanol ausente.');
  const fuel = { ...base, id: kind, kind, vehicleId, cycle };
  const params = INITIAL_VEHICLE_PARAMETERS.map((p): NumericParameter => {
    if (p.id === fuel.pricePerLitreParameterId) return { ...p, input: { status: 'provided', value: price } };
    if (p.id === fuel.efficiencyKmPerLitreParameterId) return { ...p, input: { status: 'provided', value: efficiency } };
    return p;
  });
  return resolvePureFuelMetrics(fuel, params, limits);
}

it('usa o custo exato, inclusive quando a diferença desaparece na exibição', () => {
  const ethanol = trial('ethanol', '4', '8');
  for (const [price, expected] of [['5.0001', 'ethanol'], ['5', 'equal'], ['4.9999', 'gasoline']]) {
    expect(comparePureFuelCosts(ethanol, trial('gasoline', price, '10'), limits)).toMatchObject({
      status: 'compared', lowerCost: expected, ethanolCost: { numerator: '1', denominator: '2' },
    });
  }
});

it('exige dois combustíveis puros, o mesmo veículo e um ciclo comum identificado', () => {
  const ethanol = trial('ethanol', '4', '8');
  for (const other of [ethanol, trial('gasoline', '5', '10', 'highway'),
    trial('gasoline', '5', '10', 'urban', 'outro')]) {
    expect(comparePureFuelCosts(ethanol, other, limits).status).toBe('unavailable');
  }
  expect(comparePureFuelCosts(trial('ethanol', '4', '8', 'unspecified'),
    trial('gasoline', '5', '10', 'unspecified'), limits).status).toBe('unavailable');
});

it('mantém o resultado pendente com preço ausente, eficiência inválida ou orçamento inválido', () => {
  for (const [price, efficiency] of [['', '10'], ['5', '0']]) {
    expect(comparePureFuelCosts(trial('ethanol', '4', '8'), trial('gasoline', price, efficiency), limits))
      .toMatchObject({ status: 'unavailable', reason: expect.stringContaining('gasolina') });
  }
  expect(comparePureFuelCosts(trial('ethanol', '4', '8'), trial('gasoline', '5', '10'),
    { ...limits, maxDigits: 0 }).status).toBe('unavailable');
});
