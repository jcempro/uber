/** MPL-2.0 · RCF §§7, 8 e 10 · FT-004.1. */
import { calculateExactProduct } from './exact-product';
import type { ExactLimits } from './exact-budget';
import type { NumericParameter } from './model';
import type { FinancialObjective } from './scenario';
import { matchParameterScope, type ScopeMatchContext } from './scope-match';
import { resolveScopedNumericParameter } from './scoped-numeric-parameter';

function unavailable(reason: string) {
  return { status: 'unavailable', reason } as const;
}

/** Resolve apenas o alvo mensal do cadastro escolhido. A viabilidade depende da apuração do contexto. */
export function resolveMonthlyProfitGoal(
  objective: FinancialObjective, parameters: readonly NumericParameter[], context: ScopeMatchContext, limits: ExactLimits,
) {
  if (typeof objective?.id !== 'string' || !objective.id.trim()
      || matchParameterScope(objective.provenance?.scope, context).status !== 'scope-matched') {
    return unavailable('Confira a identificação e o escopo do objetivo financeiro.');
  }
  function operand(id: string, unit: string, positive: boolean) {
    const result = resolveScopedNumericParameter(id, unit, parameters, limits, context);
    if (result.status === 'unavailable') {
      if (result.numeric.status === 'invalid') return unavailable(result.numeric.validation.message);
      return unavailable(result.numeric.status === 'unavailable' ? result.numeric.reason : result.reason);
    }
    const { value, inputStatus } = result.numeric;
    if (value.numerator.startsWith('-') || (positive && value.numerator === '0')) {
      return unavailable(positive ? 'O salário de referência deve ser positivo.' : 'A meta e sua fração devem ser não negativas.');
    }
    if (result.competenceSnapshot.status !== 'recorded') return unavailable('Confira a competência do parâmetro.');
    return { status: 'ready', parameterId: id, value, inputStatus, competence: result.competenceSnapshot.value } as const;
  }
  const definition = objective.definition;
  if (definition?.kind === 'absolute-net-profit') {
    const amount = operand(definition.amountParameterId, 'BRL/month', false);
    if (amount.status === 'unavailable') return amount;
    return { status: 'nominal', objectiveId: objective.id, unit: 'BRL/month', value: amount.value, inputs: [amount] } as const;
  }
  if (definition?.kind !== 'salary-fraction') return unavailable('Definição de objetivo não reconhecida.');
  const salary = operand(definition.salaryParameterId, 'BRL/month', true);
  if (salary.status === 'unavailable') return salary;
  const fraction = operand(definition.fractionParameterId, 'ratio', false);
  if (fraction.status === 'unavailable') return fraction;
  const total = calculateExactProduct('multiply', salary.value, fraction.value, limits);
  if (total.status === 'unavailable') return unavailable(total.reason);
  return { status: 'nominal', objectiveId: objective.id, unit: 'BRL/month', value: total.value, inputs: [salary, fraction] } as const;
}
