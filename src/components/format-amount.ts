/** MPL-2.0 · RCF §§6, 8 e 10. */
import type { ExactRational } from '../domain/exact';

const integerFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** Formata valores não negativos em pt-BR, com arredondamento apenas na apresentação. */
export function formatAmount(value: ExactRational, places: number): string {
  const scale = 10n ** BigInt(places);
  const numerator = BigInt(value.numerator) * scale;
  const denominator = BigInt(value.denominator);
  const rounded = (numerator * 2n + denominator) / (2n * denominator);
  return integerFormat.format(rounded / scale) + ',' + (rounded % scale).toString().padStart(places, '0');
}
