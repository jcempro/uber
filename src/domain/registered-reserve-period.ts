/** MPL-2.0 · RCF §§4, 6.2 e 8.1 · FT-003.49b. */
import { partitionCostRecognitionMetadata } from './cost-recognition-partition';
import { inspectExactLimits, type ExactLimits } from './exact-budget';
import type { CostItem, NumericParameter } from './model';
import { resolveRegisteredPaymentAmount, type RegisteredPaymentAmount } from './registered-payment-amount';
import type { ReserveEntryAmount } from './reserve-payment';
import { reconcileReservePeriod, type PeriodPayment, type ReservePeriodResult } from './reserve-period';
import { matchParameterScope, type ScopeMatchContext } from './scope-match';

type PaymentEvidence = Extract<RegisteredPaymentAmount, { status: 'ready' }>;
type Unavailable = Extract<ReservePeriodResult, { status: 'unavailable' }>;
export type RegisteredReservePeriod = Unavailable | (
  Extract<ReservePeriodResult, { status: 'calculated' }> & { readonly sources: readonly PaymentEvidence[] }
);

function unavailable(reason: string): Unavailable {
  return Object.freeze({ status: 'unavailable', reason });
}

/** Concilia o saldo informado com os pagamentos do catálogo selecionado para o contexto. */
export function reconcileRegisteredReservePeriod(
  costs: readonly CostItem[], parameters: readonly NumericParameter[], opening: ReserveEntryAmount,
  context: ScopeMatchContext, maxItems: number, limits: ExactLimits,
): RegisteredReservePeriod {
  const budget = inspectExactLimits(limits);
  if (!budget.valid) return unavailable(budget.reason);
  if (!Number.isSafeInteger(maxItems) || maxItems < 0 ||
      !Array.isArray(parameters) || parameters.length > maxItems) {
    return unavailable('Confira o catálogo de parâmetros e o limite de itens.');
  }
  const partition = partitionCostRecognitionMetadata(costs, maxItems);
  if (partition.status === 'unavailable') return unavailable(partition.reason);
  if (partition.status === 'partial') return unavailable('O catálogo contém itens sem reconhecimento válido.');

  const entry = partition.groups['planned-reserve'].find(({ metadata }) => metadata.costItemId === opening.costItemId);
  const reserve = entry && costs[entry.index];
  if (reserve?.enabled !== true || matchParameterScope(reserve.provenance?.scope, context).status !== 'scope-matched') {
    return unavailable('A reserva deve estar cadastrada, habilitada e no escopo selecionado.');
  }

  // null marca colisão. A falta ou ambiguidade só impede o cálculo quando o pagamento usa esse ID.
  const byId = new Map<string, NumericParameter | null>();
  for (const parameter of parameters as readonly NumericParameter[]) {
    if (typeof parameter?.id === 'string') byId.set(parameter.id, byId.has(parameter.id) ? null : parameter);
  }

  const amounts: PeriodPayment[] = [];
  const sources: PaymentEvidence[] = [];
  for (const { index, metadata } of partition.groups['actual-payment']) {
    if (metadata.reconcilesReserveId !== opening.costItemId) continue;
    const item = costs[index];
    const parameter = byId.get(item.amountParameterId);
    if (!parameter) return unavailable('Parâmetro ausente ou ambíguo para o pagamento ' + item.id + '.');
    const evidence = resolveRegisteredPaymentAmount(item, parameter, opening.competence, context, budget.limits);
    if (evidence.status === 'unavailable') return evidence;
    sources.push(evidence);
    amounts.push({ costItemId: evidence.costItemId, eventId: evidence.eventId, value: evidence.value,
      contextId: opening.contextId, competence: opening.competence });
  }
  const result = reconcileReservePeriod(partition, opening, amounts, budget.limits);
  if (result.status === 'unavailable') return result;
  return Object.freeze({ ...result, sources: Object.freeze(sources) });
}
