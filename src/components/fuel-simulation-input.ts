/** MPL-2.0 · RCF §6.1. Entradas decimais das simulações em pt-BR. */
import type { NumericInput } from '../domain/model';

export const maxFuelTextLength = 128;

export function parseFuelSimulationInput(text: string): NumericInput {
  if (!text.trim()) return { status: 'not-provided', reason: 'Valor ainda não informado.' };
  if (text.length > maxFuelTextLength || !/^\d+(?:,\d+)?$/u.test(text.trim())) {
    return { status: 'invalid', reason: 'Use um número com vírgula decimal, sem separador de milhar.' };
  }
  return { status: 'provided', value: text.trim().replace(',', '.') };
}
