/** MPL-2.0 · RCF §§4, 6.2 e 8.1 · FT-003.49b. */
import { describe, expect, it } from 'vitest';
import type { CostItem, NumericParameter, Provenance } from './model';
import { reconcileRegisteredReservePeriod } from './registered-reserve-period';
import { NUMERIC_RULES } from './validation';

const competence = '2026-12';
const rational = (numerator: string) => ({ numerator, denominator: '1' });
const opening = { costItemId: 'R', contextId: 'A', competence, value: rational('100') };
const limits = { maxInputLength: 64, maxDigits: 32 };
const context = { vehicleId: 'V' };
const origin: Provenance = { kind: 'observation', source: 'Diário', date: null, competence,
  scope: { kind: 'vehicle', vehicleId: 'V' }, reliability: 'confirmed' };
const reserve: CostItem = { id: 'R', name: 'Oficina', category: 'oficina', enabled: true,
  nature: 'extraordinary', basis: { kind: 'one-off' }, amountParameterId: 'provisão',
  provenance: origin, validity: { start: null, end: null }, recognition: 'planned-reserve',
  eventId: null, reconcilesReserveId: null, allocationRuleId: null };
function payment(id: string): CostItem {
  return { ...reserve, id, recognition: 'actual-payment', eventId: 'E' + id, reconcilesReserveId: 'R',
    amountParameterId: 'valor-' + id, provenance: { ...origin, source: 'Recibo ' + id } };
}
function amount(cost: CostItem, value: string): NumericParameter {
  return { id: cost.amountParameterId, name: 'Quantia', unit: 'BRL', category: 'oficina',
    input: { status: 'provided', value }, provenance: { ...origin, source: 'Extrato ' + cost.id },
    required: true, constraints: NUMERIC_RULES.nonNegative, dependencies: [] };
}
const first = payment('P1'), second = payment('P2');
const costs = [first, reserve, second];
const amounts = [amount(second, '50'), amount(first, '70')];

function settle(items = costs, parameters = amounts, maxItems = 10) {
  return reconcileRegisteredReservePeriod(items, parameters, opening, context, maxItems, limits);
}

describe('conciliação com os cadastros selecionados', () => {
  it('consome o saldo uma vez e preserva a trilha dos desembolsos na ordem dos eventos do catálogo', () => {
    expect(settle()).toMatchObject({
      status: 'calculated', paid: rational('120'), covered: rational('100'),
      uncovered: rational('20'), remainingBalance: rational('0'), paymentIds: ['P1', 'P2'],
      sources: [
        { costItemId: 'P1', amountParameterId: 'valor-P1', costSource: 'Recibo P1', parameterSource: 'Extrato P1' },
        { costItemId: 'P2', amountParameterId: 'valor-P2', costSource: 'Recibo P2', parameterSource: 'Extrato P2' },
      ],
    });
  });

  it('isola as quantias de outra reserva e exige uma referência inequívoca em cada pagamento selecionado', () => {
    const other = { ...payment('P3'), reconcilesReserveId: 'S' };
    expect(settle([...costs, other, { ...reserve, id: 'S' }])).toEqual(settle());
    expect(settle(costs, amounts.slice(1)).status).toBe('unavailable');
    expect(settle(costs, [...amounts, amounts[0]]).status).toBe('unavailable');
  });

  it('suspende a apuração com origem, escopo, evento ou habilitação incompatível', () => {
    expect(settle([first, { ...reserve, enabled: false }, second]).status).toBe('unavailable');
    expect(settle([first, { ...reserve, provenance: { ...origin, scope: { kind: 'vehicle', vehicleId: 'W' } } }, second]).status).toBe('unavailable');
    expect(settle([first, reserve, { ...second, eventId: first.eventId }]).status).toBe('unavailable');
    expect(settle([first, reserve, { ...second, enabled: false }]).status).toBe('unavailable');
    expect(settle(costs, [{ ...amounts[0], provenance: { ...origin, kind: 'estimate' } }, amounts[1]]).status).toBe('unavailable');
  });

  it('confere o limite de ambas as coleções antes de ler qualquer item', () => {
    const unread = [...costs];
    Object.defineProperty(unread, 0, { get() { throw new Error('Leitura prematura'); } });
    expect(settle(unread, amounts, 2).status).toBe('unavailable');
    expect(settle(unread, [...amounts, ...amounts], 3).status).toBe('unavailable');
    expect(settle(unread, amounts, NaN).status).toBe('unavailable');
    expect(reconcileRegisteredReservePeriod(unread, amounts, opening, context, 10, { ...limits, maxDigits: 0 }).status).toBe('unavailable');
  });
});
