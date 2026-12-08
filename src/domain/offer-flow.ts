/** MPL-2.0 · RCF §7, F10 e F14 · FT-004.5a. */
import type { ExactLimits } from './exact';
import { compareExactRationals } from './exact-compare';
import type { NumericInput } from './model';
import { planningArithmetic, type Metric } from './planning-arithmetic';
import { NUMERIC_RULES } from './validation';

type StageRate = Readonly<{
  fraction: NumericInput;
  basis: 'conditional' | 'marginal';
  conditionalAssumption?: string;
}>;
export type OfferFlowInputs = Readonly<{
  offersPerHour: NumericInput;
  ratingPassFraction: NumericInput;
  zoneAfterRating: StageRate;
  greenAfterZone: StageRate;
  occupancyFraction: NumericInput;
  pickupMinutes: NumericInput;
  tripMinutes: NumericInput;
  returnMinutes: NumericInput;
  otherCycleMinutes: NumericInput;
}>;

const hour: Metric = { status: 'ready', value: { numerator: '60', denominator: '1' } };

export function projectOfferFlow(input: OfferFlowInputs, limits: ExactLimits) {
  const { read, arithmetic } = planningArithmetic(limits);
  const assumptions: string[] = [];
  function stageRate(rate: StageRate, label: string): Metric {
    if (rate.basis !== 'conditional') {
      const assumption = rate.conditionalAssumption?.trim();
      if (rate.basis !== 'marginal' || !assumption) {
        return { status: 'unavailable', reason: label + ' exige taxa condicional ou hipótese identificada para usar a marginal.' };
      }
      assumptions.push(label + ' — ' + assumption);
    }
    return read(rate.fraction, NUMERIC_RULES.fraction, label);
  }
  const offers = read(input.offersPerHour, NUMERIC_RULES.nonNegative, 'Ofertas recebidas por hora');
  const rating = read(input.ratingPassFraction, NUMERIC_RULES.fraction, 'Fração elegível por nota');
  const afterRating = arithmetic('multiply', offers, rating);
  const afterZone = arithmetic('multiply', afterRating, stageRate(input.zoneAfterRating, 'Zona após nota'));
  const green = arithmetic('multiply', afterZone, stageRate(input.greenAfterZone, 'Verdes após nota e zona'));

  const minutes = (value: NumericInput, label: string) => read(value, NUMERIC_RULES.nonNegative, label);
  const ride = arithmetic('add', minutes(input.pickupMinutes, 'Minutos de coleta'), minutes(input.tripMinutes, 'Minutos de viagem'));
  const remaining = arithmetic('add', minutes(input.returnMinutes, 'Minutos de reposicionamento'),
    minutes(input.otherCycleMinutes, 'Demais minutos do ciclo'));
  const cycleMinutes = arithmetic('add', ride, remaining);
  const occupancy = read(input.occupancyFraction, NUMERIC_RULES.fraction, 'Fração de ocupação');
  const capacity: Metric = cycleMinutes.status === 'ready' && cycleMinutes.value.numerator === '0'
    ? { status: 'unavailable', reason: 'A duração total do ciclo precisa ser positiva.' }
    : arithmetic('divide', arithmetic('multiply', hour, occupancy), cycleMinutes);
  function executable(): Metric {
    if (green.status !== 'ready') return green;
    if (capacity.status !== 'ready') return capacity;
    const order = compareExactRationals(green.value, capacity.value, limits);
    if (order.status === 'unavailable') return order;
    return order.order <= 0 ? green : capacity;
  }
  return { kind: 'conditional-projection', assumptions, offersPerHour: offers, afterRatingPerHour: afterRating,
    afterZonePerHour: afterZone, greenPerHour: green, cycleMinutes, capacityPerHour: capacity, executablePerHour: executable() } as const;
}
