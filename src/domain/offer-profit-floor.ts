/** MPL-2.0 · RCF §§9.1 e 9.3 · FT-005.4. */
import type { ExactLimits } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import type { calculateOfferCard } from './offer-card';
import { NUMERIC_RULES } from './validation';

const floorRule = { ...NUMERIC_RULES.nonNegative, maximum: '100', maximumInclusive: false };

function compareWithActiveFloor(
  profitPercent: ReturnType<typeof calculateOfferCard>['profitPercent'], floor: NumericInput, limits: ExactLimits,
) {
  const minimum = resolveNumericInput(floor, floorRule, limits);
  if (minimum.status === 'invalid') return { status: 'pending', reason: minimum.validation.message } as const;
  if (minimum.status === 'unavailable') return { status: 'pending', reason: minimum.reason } as const;
  if (minimum.value.numerator === '0') {
    return { status: 'pending', reason: 'Zero desativa o filtro. Informe um piso percentual ativo.' } as const;
  }
  if (profitPercent.status === 'unavailable') return { status: 'pending', reason: profitPercent.reason } as const;
  const comparison = compareExactRationals(profitPercent.value, minimum.value, limits);
  if (comparison.status === 'unavailable') return { status: 'pending', reason: comparison.reason } as const;
  return comparison;
}

export function describeGreenMargin(reference: ReturnType<typeof calculateOfferCard>['profitPercent'], floor: NumericInput, limits: ExactLimits) {
  if (reference.status === 'unavailable') return reference.reason;
  const value = reference.value;
  if (value.numerator.startsWith('-')) return 'Referência negativa: fora do intervalo de um piso ativo.';
  if (value.numerator === '0') return 'A referência é zero. Configurar zero desativa o piso.';
  // Com custo não negativo e ganho positivo, 100% é o máximo, representado como 100/1.
  if (value.numerator === '100' && value.denominator === '1') return 'A referência é 100%. O piso ativo deve ser inferior a 100%.';
  const comparison = compareWithActiveFloor(reference, floor, limits);
  if (comparison.status === 'pending') return 'Comparação com o piso pendente — ' + comparison.reason;
  if (comparison.order < 0) return 'O piso informado é mais restritivo e exclui a oferta situada nessa fronteira.';
  if (comparison.order > 0) return 'O piso informado admite margens abaixo dessa referência. Os demais filtros continuam aplicáveis.';
  return 'O piso informado coincide com a referência. Os demais filtros continuam aplicáveis.';
}

export function checkOfferProfitFloor(
  profitPercent: ReturnType<typeof calculateOfferCard>['profitPercent'], floor: NumericInput, limits: ExactLimits,
) {
  const comparison = compareWithActiveFloor(profitPercent, floor, limits);
  if (comparison.status === 'pending') return comparison;
  if (comparison.order < 0) return { status: 'reject', reason: 'Lucro percentual da oferta abaixo do piso informado.' } as const;
  return { status: 'met', reason: 'O lucro percentual da oferta atende ao piso informado.' } as const;
}
