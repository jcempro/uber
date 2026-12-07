/** MPL-2.0 · RCF §§4, 6.2, 8.1 e 10 · FT-003.51. */
import type { InitialProfileId } from '../domain/defaults';
import { parseExactDecimal, type ExactRational } from '../domain/exact';
import { projectHistoricalMaintenance } from '../domain/historical-maintenance-projection';
import { NUMERIC_RULES } from '../domain/validation';

const limits = Object.freeze({ maxInputLength: 128, maxDigits: 256 });
const integerFormat = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 0 });

// Os valores projetados são não negativos. Somente a apresentação arredonda meio centavo para cima.
function formatAmount(value: ExactRational, places: number): string {
  const scale = 10n ** BigInt(places);
  const numerator = BigInt(value.numerator) * scale;
  const denominator = BigInt(value.denominator);
  const rounded = (numerator * 2n + denominator) / (2n * denominator);
  return integerFormat.format(rounded / scale) + ',' + (rounded % scale).toString().padStart(places, '0');
}

/** Os controles chamam esta função a cada alteração da prévia local. */
export function maintenancePreview(profile: InitialProfileId, adopted: boolean, reason: string, kilometers: string) {
  if (!adopted) return { status: 'inactive' } as const;
  if (!reason.trim()) return { status: 'pending', field: 'reason', message: 'Informe o fundamento da hipótese.' } as const;
  const input = kilometers.trim();
  if (input.length > limits.maxInputLength || !/^\d+(?:,\d+)?$/u.test(input)) {
    return { status: 'pending', field: 'kilometers', message: 'Informe os quilômetros totais. Use vírgula para decimais e omita os separadores de milhar.' } as const;
  }
  const distance = parseExactDecimal(input.replace(',', '.'), NUMERIC_RULES.nonNegative, limits);
  if (distance.status !== 'ready') return { status: 'pending', field: 'kilometers',
    message: distance.status === 'invalid' ? distance.validation.message : distance.reason } as const;
  const projection = projectHistoricalMaintenance('prévia-de-manutenção', profile,
    { kind: 'adopt-historical-hypothesis', reason }, distance.value, limits);
  if (projection.status === 'unavailable') return { status: 'pending', field: 'projection', message: projection.reason } as const;
  return { status: 'projected', rate: 'R$ ' + formatAmount(projection.ratePerKm, 3) + '/km',
    total: 'R$ ' + formatAmount(projection.plannedAmount, 2) } as const;
}
