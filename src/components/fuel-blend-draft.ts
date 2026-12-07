/** MPL-2.0 · RCF §6.1 · FT-004.4b. */
import { estimateFuelBlend } from '../domain/fuel-blend';
import { compareExactRationals } from '../domain/exact-compare';
import type { ExactRational } from '../domain/exact';
import type { ComparisonCycle, FuelPairDraft, compareFuelDrafts } from './fuel-comparison-draft';
import { parseFuelSimulationInput, maxFuelTextLength } from './fuel-simulation-input';

export type BlendDraft = Readonly<{ percent: string; efficiency: string; volume: string }>;
export const initialBlendDraft: BlendDraft = { percent: '50', efficiency: '', volume: '' };
type PureComparison = ReturnType<typeof compareFuelDrafts>;
const limits = { maxInputLength: maxFuelTextLength, maxDigits: 256 };

export function editBlendDraft(draft: BlendDraft, field: keyof BlendDraft, value: string): BlendDraft {
  if (field === 'percent' && draft.percent !== value) return { ...draft, percent: value, efficiency: '' };
  return { ...draft, [field]: value };
}

function compareBlend(cost: ExactRational, pure: Extract<PureComparison, { status: 'compared' }>) {
  const best = pure.lowerCost === 'gasoline' ? pure.gasolineCost : pure.ethanolCost;
  const order = compareExactRationals(cost, best, limits);
  if (order.status !== 'ready') return order.reason;
  if (order.order < 0) return 'A mistura tem o menor custo por quilômetro.';
  if (pure.lowerCost === 'equal') return order.order === 0
    ? 'As três alternativas têm o mesmo custo por quilômetro.'
    : 'Etanol e gasolina empatam com custo por quilômetro menor que o da mistura.';
  const label = pure.lowerCost === 'ethanol' ? 'etanol' : 'gasolina';
  return order.order === 0 ? 'Mistura e ' + label + ' empatam no menor custo por quilômetro.'
    : 'Menor custo por quilômetro entre as três alternativas: ' + label + '.';
}

export function previewBlend(cycle: ComparisonCycle, pair: FuelPairDraft, draft: BlendDraft, pure: PureComparison | null) {
  const result = estimateFuelBlend({ ethanolPercent: parseFuelSimulationInput(draft.percent),
    ethanolPrice: parseFuelSimulationInput(pair.ethanol.price), gasolinePrice: parseFuelSimulationInput(pair.gasoline.price),
    blendEfficiency: parseFuelSimulationInput(draft.efficiency), usableLitres: parseFuelSimulationInput(draft.volume) }, limits);
  if (result.status !== 'composition') return result;
  const ranking = result.composition === 'blend' && result.costPerKm.status === 'ready' && pure?.status === 'compared' && pure.cycle === cycle
    ? compareBlend(result.costPerKm.value, pure) : null;
  return { ...result, ranking };
}
