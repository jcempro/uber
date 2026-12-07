/** MPL-2.0 · RCF §§4, 6.2 e 8.1 · FT-003.49a. */
import { safeParse } from 'valibot';
import type { ExactLimits, ExactRational } from './exact';
import type { CostItem, NumericParameter, Provenance } from './model';
import { PROVENANCE_STRUCTURE_SCHEMA } from './provenance-schema';
import { matchParameterScope, type ScopeMatchContext } from './scope-match';
import { resolveScopedNumericParameter } from './scoped-numeric-parameter';

type Unavailable = { readonly status: 'unavailable'; readonly reason: string };

export type RegisteredPaymentAmount = Unavailable | {
  readonly status: 'ready';
  readonly costItemId: string;
  readonly eventId: string;
  readonly amountParameterId: string;
  readonly value: ExactRational;
  readonly costSource: string;
  readonly parameterSource: string;
};

const factualKinds: ReadonlySet<Provenance['kind']> = new Set([
  'observation', 'measurement', 'reported-personal', 'dated-official-fact',
]);

function confirmedSource(provenance: Provenance, competence: string, context: ScopeMatchContext): string | null {
  const parsed = safeParse(PROVENANCE_STRUCTURE_SCHEMA, provenance);
  if (!parsed.success) return null;
  const fact = parsed.output;
  if (fact.competence !== competence || fact.reliability !== 'confirmed' || !factualKinds.has(fact.kind)) return null;
  return matchParameterScope(fact.scope, context).status === 'scope-matched' ? fact.source : null;
}

function unavailable(reason: string): Unavailable {
  return Object.freeze({ status: 'unavailable', reason });
}

/** Resolve um desembolso documentado no cadastro previamente selecionado pelo chamador. */
export function resolveRegisteredPaymentAmount(
  item: CostItem, parameter: NumericParameter, competence: string, context: ScopeMatchContext, limits: ExactLimits,
): RegisteredPaymentAmount {
  if (typeof competence !== 'string' || !competence.trim()) return unavailable('Informe a competência.');
  if (item?.enabled !== true || item.recognition !== 'actual-payment') return unavailable('O item deve ser um pagamento habilitado.');
  if (typeof item.id !== 'string' || !item.id.trim() || typeof item.eventId !== 'string' || !item.eventId.trim()) {
    return unavailable('Identifique o pagamento e seu evento.');
  }
  const costSource = confirmedSource(item.provenance, competence, context);
  if (costSource === null) return unavailable('Confira a origem do pagamento, o escopo e a competência.');
  const amount = resolveScopedNumericParameter(item.amountParameterId, 'BRL', [parameter], limits, context);
  if (amount.status !== 'scope-checked') {
    if (amount.numeric.status === 'invalid') return unavailable(amount.numeric.validation.message);
    return unavailable(amount.numeric.status === 'unavailable' ? amount.numeric.reason : amount.reason);
  }
  const parameterSource = confirmedSource(parameter.provenance, competence, context);
  if (parameterSource === null) return unavailable('Confira a origem da quantia, o escopo e a competência.');
  if (amount.numeric.inputStatus === 'assumed-zero') return unavailable('Zero hipotético requer confirmação.');
  return Object.freeze({
    status: 'ready', costItemId: item.id, eventId: item.eventId,
    amountParameterId: amount.numeric.parameterId, value: amount.numeric.value, costSource, parameterSource,
  });
}
