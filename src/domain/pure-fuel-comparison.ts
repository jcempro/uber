/** MPL-2.0 · RCF §6.1 · FT-004.3a. */
import type { ExactLimits } from './exact-budget';
import { compareExactRationals } from './exact-compare';
import type { PureFuelMetricsResult } from './fuel-metrics';

function unavailable(reason: string) {
  return { status: 'unavailable', reason } as const;
}

/** Compara somente o custo de combustível por distância nas condições declaradas. */
export function comparePureFuelCosts(ethanol: PureFuelMetricsResult, gasoline: PureFuelMetricsResult, limits: ExactLimits) {
  if (ethanol.status !== 'resolved' || gasoline.status !== 'resolved'
      || ethanol.kind !== 'ethanol' || gasoline.kind !== 'gasoline' || ethanol.fuelId === gasoline.fuelId) {
    return unavailable('Selecione configurações distintas e ativas de etanol e gasolina.');
  }
  if (ethanol.vehicleId !== gasoline.vehicleId) return unavailable('Os combustíveis precisam se referir ao mesmo veículo.');
  if (ethanol.cycle === 'unspecified' || ethanol.cycle !== gasoline.cycle) {
    return unavailable('Informe o mesmo ciclo de condução para os dois combustíveis.');
  }
  if (ethanol.costPerKm.status !== 'ready') return unavailable('Confira o preço e a eficiência do etanol.');
  if (gasoline.costPerKm.status !== 'ready') return unavailable('Confira o preço e a eficiência da gasolina.');
  const ethanolCost = ethanol.costPerKm.value;
  const gasolineCost = gasoline.costPerKm.value;
  const order = compareExactRationals(ethanolCost, gasolineCost, limits);
  if (order.status !== 'ready') return unavailable(order.reason);
  const outcomes = { '-1': 'ethanol', '0': 'equal', '1': 'gasoline' } as const;
  return { status: 'compared', vehicleId: ethanol.vehicleId, cycle: ethanol.cycle,
    lowerCost: outcomes[order.order], ethanolCost, gasolineCost } as const;
}
