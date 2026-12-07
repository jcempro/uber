/** MPL-2.0 · RCF §6.1 · FT-004.4a. */
import type { ExactLimits, ExactRational } from './exact';
import { calculateExactProduct } from './exact-product';
import { calculateExactSum } from './exact-sum';
import type { NumericConstraints, NumericInput } from './model';
import { resolveNumericInput } from './numeric-input';
import { NUMERIC_RULES } from './validation';

export type FuelBlendInputs = Readonly<{
  ethanolPercent: NumericInput;
  ethanolPrice: NumericInput;
  gasolinePrice: NumericInput;
  blendEfficiency: NumericInput;
  usableLitres: NumericInput;
}>;
type Metric = { readonly status: 'ready'; readonly value: ExactRational }
  | { readonly status: 'unavailable'; readonly reason: string };
const percentRule = { ...NUMERIC_RULES.nonNegative, maximum: '100' };
const hundred = { numerator: '100', denominator: '1' };
const one = { numerator: '1', denominator: '1' };

/** Os operandos se referem à composição e ao ciclo escolhidos pelo chamador. */
export function estimateFuelBlend(inputs: FuelBlendInputs, limits: ExactLimits) {
  function read(value: NumericInput, rule: NumericConstraints, label: string): Metric {
    const result = resolveNumericInput(value, rule, limits);
    if (result.status === 'ready') return result;
    return { status: 'unavailable', reason: label + ' — ' + (result.status === 'invalid' ? result.validation.message : result.reason) };
  }
  function product(op: 'multiply' | 'divide', left: Metric, right: Metric): Metric {
    if (left.status === 'unavailable') return left;
    if (right.status === 'unavailable') return right;
    return calculateExactProduct(op, left.value, right.value, limits);
  }
  function portion(share: ExactRational, price: NumericInput, label: string): Metric {
    if (share.numerator === '0') return { status: 'ready', value: share };
    return product('multiply', { status: 'ready', value: share }, read(price, NUMERIC_RULES.positive, label));
  }
  const percent = read(inputs.ethanolPercent, percentRule, 'Percentual de etanol');
  if (percent.status === 'unavailable') return percent;
  const ethanol = calculateExactProduct('divide', percent.value, hundred, limits);
  if (ethanol.status === 'unavailable') return ethanol;
  const gasoline = calculateExactSum('subtract', one, ethanol.value, limits);
  if (gasoline.status === 'unavailable') return gasoline;
  const first = portion(ethanol.value, inputs.ethanolPrice, 'Preço do etanol');
  const second = portion(gasoline.value, inputs.gasolinePrice, 'Preço da gasolina');
  const pricePerLitre = first.status === 'unavailable' ? first : second.status === 'unavailable' ? second
    : calculateExactSum('add', first.value, second.value, limits);
  const efficiency = read(inputs.blendEfficiency, NUMERIC_RULES.positive, 'Eficiência da composição');
  const volume = read(inputs.usableLitres, NUMERIC_RULES.nonNegative, 'Volume utilizável');
  const composition = ethanol.value.numerator === '0' ? 'gasoline' : gasoline.value.numerator === '0' ? 'ethanol' : 'blend';
  return { status: 'composition', composition, pricePerLitre, costPerKm: product('divide', pricePerLitre, efficiency),
    rangeKm: product('multiply', efficiency, volume) } as const;
}
