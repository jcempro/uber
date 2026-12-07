/** MPL-2.0 · RCF §§5 e 6.1 · FT-004.2. */
import { INITIAL_FUEL_CONFIGURATIONS, INITIAL_VEHICLES, INITIAL_VEHICLE_PARAMETERS } from '../domain/defaults';
import { resolvePureFuelMetrics, type FuelMetricResult } from '../domain/fuel-metrics';
import type { NumericInput, NumericParameter } from '../domain/model';
import { formatAmount } from './format-amount';

const vehicle = INITIAL_VEHICLES[0];
const fuel = INITIAL_FUEL_CONFIGURATIONS.find(item =>
  item.id === vehicle.defaultFuelConfigurationId && item.vehicleId === vehicle.id && item.kind === 'ethanol'
);
const limits = { maxInputLength: 128, maxDigits: 256 };
const ids = { price: fuel?.pricePerLitreParameterId, efficiency: fuel?.efficiencyKmPerLitreParameterId,
  usableLitres: fuel?.usableLitresParameterId };
export const ethanolFields = [
  { key: 'price', label: 'Preço do etanol (R$/L)' },
  { key: 'efficiency', label: 'Eficiência operacional (km/L)' },
  { key: 'usableLitres', label: 'Volume utilizável (L)' },
] as const;
type Field = typeof ethanolFields[number]['key'];
export type EthanolDraft = Readonly<Record<Field, string>>;
export const ethanolVehicleName = vehicle.name;

function referenceText(key: Field) {
  const input = INITIAL_VEHICLE_PARAMETERS.find(item => item.id === ids[key])?.input;
  return input?.value?.replace('.', ',') ?? '';
}
export const ethanolReference: EthanolDraft = Object.freeze({
  price: referenceText('price'), efficiency: referenceText('efficiency'), usableLitres: referenceText('usableLitres'),
});

function editedInput(text: string): NumericInput {
  if (!text.trim()) return { status: 'not-provided', reason: 'Valor ainda não informado.' };
  if (text.length > limits.maxInputLength || !/^\d+(?:,\d+)?$/u.test(text.trim())) {
    return { status: 'invalid', reason: 'Use um número com vírgula decimal, sem separador de milhar.' };
  }
  return { status: 'provided', value: text.trim().replace(',', '.') };
}

/** As alterações existem apenas na simulação atual; a referência cadastrada é imutável. */
export function previewEthanol(draft: EthanolDraft) {
  if (!fuel) return { status: 'unavailable', reason: 'Configuração de etanol do veículo ausente.' } as const;
  const parameters = INITIAL_VEHICLE_PARAMETERS.map((item): NumericParameter => {
    const field = ethanolFields.find(candidate => ids[candidate.key] === item.id);
    if (!field || draft[field.key] === ethanolReference[field.key]) return item;
    return { ...item, input: editedInput(draft[field.key]), provenance: { ...item.provenance,
      kind: 'illustrative-hypothesis', source: 'Simulação de etanol nesta aba', date: null, competence: null, reliability: 'conditional' } };
  });
  const result = resolvePureFuelMetrics(fuel, parameters, limits);
  if (result.status !== 'resolved') return { status: 'unavailable', reason: result.status === 'excluded'
    ? 'Configuração de etanol desativada.' : result.reason } as const;
  function display(metric: FuelMetricResult, isCost: boolean) {
    if (metric.status === 'ready') return isCost ? 'R$ ' + formatAmount(metric.value, 3) + '/km' : formatAmount(metric.value, 2) + ' km';
    if (metric.dependency) {
      const label = ethanolFields.find(field => field.key === metric.dependency)?.label;
      const binding = result.status === 'resolved' ? result.bindings[metric.dependency] : undefined;
      const reason = binding?.status === 'unavailable' ? binding.reason
        : binding?.status === 'invalid' ? binding.validation.message : metric.reason;
      return label + ' — ' + reason;
    }
    return metric.reason;
  }
  return { status: 'preview', cost: display(result.costPerKm, true), range: display(result.rangeKm, false) } as const;
}
