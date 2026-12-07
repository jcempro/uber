/** MPL-2.0 · RCF §9.1 · FT-005.1. */
import type { ExactLimits, ExactRational } from './exact';
import { calculateExactProduct } from './exact-product';
import { calculateExactSum } from './exact-sum';
import type { NumericConstraints, NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import { NUMERIC_RULES } from './validation';

export type OfferCardInputs = Readonly<{
  driverPayout: NumericInput;
  pickupKm: NumericInput;
  tripKm: NumericInput;
  pickupMinutes: NumericInput;
  tripMinutes: NumericInput;
  rotaProCostPerKm: NumericInput;
}>;
type Metric = { readonly status: 'ready'; readonly value: ExactRational }
  | { readonly status: 'unavailable'; readonly reason: string };
const minutesPerHour: Metric = { status: 'ready', value: { numerator: '60', denominator: '1' } };
const percent: Metric = { status: 'ready', value: { numerator: '100', denominator: '1' } };

/** Indicadores da oferta informada. A classificação e o orçamento mensal são calculados separadamente. */
export function calculateOfferCard(inputs: OfferCardInputs, limits: ExactLimits) {
  function read(input: NumericInput, constraints: NumericConstraints, label: string): Metric {
    const result = resolveNumericInput(input, constraints, limits);
    if (result.status === 'ready') return result;
    const reason = result.status === 'invalid' ? result.validation.message : result.reason;
    return { status: 'unavailable', reason: label + ' — ' + reason };
  }

  function arithmetic(operation: 'multiply' | 'divide' | 'add' | 'subtract', left: Metric, right: Metric): Metric {
    if (left.status === 'unavailable') return left;
    if (right.status === 'unavailable') return right;
    if (operation === 'add' || operation === 'subtract') return calculateExactSum(operation, left.value, right.value, limits);
    return calculateExactProduct(operation, left.value, right.value, limits);
  }

  function total(pickup: NumericInput, trip: NumericInput, unit: string): Metric {
    const sum = arithmetic('add', read(pickup, NUMERIC_RULES.nonNegative, 'Coleta (' + unit + ')'),
      read(trip, NUMERIC_RULES.nonNegative, 'Viagem (' + unit + ')'));
    if (sum.status === 'ready' && sum.value.numerator === '0') {
      return { status: 'unavailable', reason: 'O total de coleta e viagem (' + unit + ') precisa ser positivo.' };
    }
    return sum;
  }

  const payout = read(inputs.driverPayout, NUMERIC_RULES.positive, 'Repasse anunciado ao motorista');
  const distanceKm = total(inputs.pickupKm, inputs.tripKm, 'km');
  const durationMinutes = total(inputs.pickupMinutes, inputs.tripMinutes, 'min');
  const costPerKm = read(inputs.rotaProCostPerKm, NUMERIC_RULES.nonNegative, 'Custo por quilômetro do Rota Pro');
  const profit = arithmetic('subtract', payout, arithmetic('multiply', costPerKm, distanceKm));
  return { kind: 'offer-simulation', distanceKm, durationMinutes,
    payoutPerKm: arithmetic('divide', payout, distanceKm),
    payoutPerHour: arithmetic('multiply', arithmetic('divide', payout, durationMinutes), minutesPerHour),
    profit, profitPercent: arithmetic('multiply', arithmetic('divide', profit, payout), percent) } as const;
}
