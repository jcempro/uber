/** MPL-2.0 · RCF §§4, 6.2 e 8.1 · FT-003.49a. */
import { describe, expect, it } from 'vitest';
import type { CostItem, NumericParameter, Provenance } from './model';
import { resolveRegisteredPaymentAmount } from './registered-payment-amount';
import { NUMERIC_RULES } from './validation';

const competence = '2026-12';
const context = { vehicleId: 'V' };
const limits = { maxDigits: 32, maxInputLength: 64 };
const provenance: Provenance = {
  kind: 'observation', reliability: 'confirmed', source: 'Recibo de oficina R1',
  date: null, competence, scope: { kind: 'vehicle', vehicleId: 'V' },
};
const payment: CostItem = {
  id: 'P1', name: 'Manutenção', category: 'oficina', enabled: true, nature: 'extraordinary',
  basis: { kind: 'one-off' }, amountParameterId: 'valor-P1', provenance,
  validity: { start: null, end: null }, recognition: 'actual-payment',
  eventId: 'E1', reconcilesReserveId: 'R', allocationRuleId: null,
};
const parameter: NumericParameter = {
  id: 'valor-P1', name: 'Desembolso', unit: 'BRL', category: 'oficina',
  input: { status: 'provided', value: '70.25' }, required: true,
  provenance: { ...provenance, source: 'Extrato de pagamento E1' },
  constraints: NUMERIC_RULES.nonNegative, dependencies: [],
};

function resolve(item = payment, amount = parameter) {
  return resolveRegisteredPaymentAmount(item, amount, competence, context, limits);
}

describe('quantia de um pagamento cadastrado', () => {
  it('mantém R$ 70,25 como 281/4 e identifica evento, parâmetro e as duas fontes', () => {
    expect(resolve()).toMatchObject({
      status: 'ready', costItemId: 'P1', eventId: 'E1', amountParameterId: 'valor-P1',
      value: { numerator: '281', denominator: '4' },
      costSource: 'Recibo de oficina R1', parameterSource: 'Extrato de pagamento E1',
    });
  });

  it('distingue zero confirmado, zero hipotético e valor ausente', () => {
    expect(resolve(payment, { ...parameter, input: { status: 'confirmed-zero', value: '0' } })).toMatchObject({
      status: 'ready', value: { numerator: '0', denominator: '1' },
    });
    expect(resolve(payment, { ...parameter, input: { status: 'assumed-zero', value: '0' } }).status).toBe('unavailable');
    expect(resolve(payment, { ...parameter, input: { status: 'absent', reason: 'Sem valor' } }).status).toBe('unavailable');
  });

  it('exige evidência de realização, fonte, competência e escopo nas duas origens', () => {
    const incompatible: Partial<Provenance>[] = [
      { kind: 'estimate' }, { kind: 'illustrative-hypothesis' }, { reliability: 'unverified' },
      { source: ' ' }, { competence: '2027-01' }, { scope: { kind: 'vehicle', vehicleId: 'W' } },
    ];
    for (const change of incompatible) {
      expect(resolve({ ...payment, provenance: { ...provenance, ...change } }).status).toBe('unavailable');
      expect(resolve(payment, { ...parameter, provenance: { ...parameter.provenance, ...change } }).status).toBe('unavailable');
    }
  });

  it('exige pagamento habilitado, evento identificado e referência literal ao parâmetro BRL', () => {
    for (const change of [{ enabled: false }, { recognition: 'planned-reserve' }, { eventId: null },
      { eventId: ' ' }, { amountParameterId: 'valor-P1 ' }] as const) {
      expect(resolve({ ...payment, ...change }).status).toBe('unavailable');
    }
    expect(resolve(payment, { ...parameter, unit: 'BRL/km' }).status).toBe('unavailable');
  });

  it('preserva o diagnóstico de valor negativo mesmo sem mínimo declarado', () => {
    const signed: NumericParameter = {
      ...parameter, constraints: { ...parameter.constraints, minimum: null },
      input: { status: 'provided', value: '-0.01' },
    };
    expect(resolve(payment, signed)).toMatchObject({ status: 'unavailable', reason: 'Valor não pode ser negativo.' });
  });
});
