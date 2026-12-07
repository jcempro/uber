/** MPL-2.0 · RCF §§7, 8 e 10 · FT-004.1. */
import { expect, it } from 'vitest';
import { INITIAL_FINANCIAL_OBJECTIVES as objectives, INITIAL_FINANCIAL_PARAMETERS as parameters } from './defaults';
import { resolveMonthlyProfitGoal } from './monthly-profit-goal';
import type { NumericParameter } from './model';
import type { FinancialObjective } from './scenario';

const limits = { maxInputLength: 128, maxDigits: 128 };
const context = { scenarioId: 'scenario-balanced' };
const partial = objectives[0];
const salary = parameters.find(p => p.id === 'finance-salary-reference')!;
const fraction = parameters.find(p => p.id === 'finance-goal-partial')!;
const absolute: FinancialObjective = { ...partial, definition: { kind: 'absolute-net-profit', amountParameterId: 'profit' } };

it('recusa identificador de objetivo não textual recebido em tempo de execução', () => {
  const malformed = { ...partial, id: 17 } as unknown as FinancialObjective;
  expect(resolveMonthlyProfitGoal(malformed, parameters, context, limits).status).toBe('unavailable');
});

it('resolve ambas as metas de 2026 e conserva a referência salarial', () => {
  expect(resolveMonthlyProfitGoal(partial, parameters, context, limits)).toMatchObject({
    status: 'nominal', unit: 'BRL/month', value: { numerator: '4863', denominator: '20' },
    inputs: [{ parameterId: salary.id, competence: '2026' }, { parameterId: fraction.id, competence: null }],
  });
  expect(resolveMonthlyProfitGoal(objectives[1], parameters, context, limits)).toMatchObject({
    status: 'nominal', value: { numerator: '1621', denominator: '1' },
  });
});

it('recalcula após edição e permite uma fração maior que 100%', () => {
  const changed: NumericParameter[] = [
    { ...salary, input: { status: 'provided', value: '2000' } },
    { ...fraction, input: { status: 'provided', value: '1.25' } },
  ];
  expect(resolveMonthlyProfitGoal(partial, changed, context, limits)).toMatchObject({
    status: 'nominal', value: { numerator: '2500', denominator: '1' },
  });
});

it('resolve um alvo absoluto e conserva a natureza de um zero hipotético', () => {
  const amount: NumericParameter = { ...fraction, id: 'profit', unit: 'BRL/month', input: { status: 'provided', value: '17.25' } };
  expect(resolveMonthlyProfitGoal(absolute, [amount], context, limits)).toMatchObject({
    status: 'nominal', value: { numerator: '69', denominator: '4' },
  });
  expect(resolveMonthlyProfitGoal(absolute, [{ ...amount, input: { status: 'assumed-zero', value: '0' } }], context, limits))
    .toMatchObject({ status: 'nominal', inputs: [{ inputStatus: 'assumed-zero' }] });
});

it('recusa salário zero, fração negativa, unidade, lacuna, duplicidade e escopo inválidos', () => {
  const unrestricted = { minimum: null, maximum: null, minimumInclusive: true, maximumInclusive: true };
  const cases: NumericParameter[][] = [
    [{ ...salary, constraints: unrestricted, input: { status: 'provided', value: '0' } }, fraction],
    [salary, { ...fraction, constraints: unrestricted, input: { status: 'provided', value: '-0.01' } }],
    [salary, { ...fraction, unit: 'BRL/month' }],
    [salary], [salary, fraction, fraction],
    [salary, { ...fraction, input: { status: 'not-provided', reason: 'Falta definir a meta.' } }],
    [salary, { ...fraction, provenance: { ...fraction.provenance, scope: { kind: 'scenario', scenarioId: 'outro' } } }],
  ];
  for (const items of cases) {
    const result = resolveMonthlyProfitGoal(partial, items, context, limits);
    expect(result.status).toBe('unavailable');
    expect(result).not.toHaveProperty('value');
  }
});
