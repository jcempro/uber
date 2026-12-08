/** MPL-2.0 · RCF §§6, 8 e 10. */
import type { ExactRational } from '../domain/exact';

const integerFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

/** Formata racionais em pt-BR, com arredondamento simétrico apenas na apresentação. */
export function formatAmount(value: ExactRational, places: number): string {
  const scale = 10n ** BigInt(places);
  const numerator = BigInt(value.numerator) * scale;
  const denominator = BigInt(value.denominator);
  const magnitude = numerator < 0n ? -numerator : numerator;
  const rounded = (magnitude * 2n + denominator) / (2n * denominator);
  const sign = numerator < 0n ? '-' : '';
  const integer = sign + integerFormat.format(rounded / scale);
  if (places === 0) return integer;
  return integer + ',' + (rounded % scale).toString().padStart(places, '0');
}
