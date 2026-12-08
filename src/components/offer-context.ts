/** MPL-2.0 · RCF §§9.3 e 10 · FT-005.8. */
import { useState } from 'react';
import { INITIAL_FINANCIAL_OBJECTIVES, INITIAL_WORK_SCHEDULES } from '../domain/defaults';
import { INITIAL_EVALUATION_CONTEXTS, INITIAL_SCENARIOS } from '../domain/initial-scenarios';

export const offerContexts = INITIAL_EVALUATION_CONTEXTS.map(context => {
  const scenario = INITIAL_SCENARIOS.find(entry => entry.id === context.scenarioId);
  const schedule = INITIAL_WORK_SCHEDULES.find(entry => entry.id === context.scheduleId);
  const objective = INITIAL_FINANCIAL_OBJECTIVES.find(entry => entry.id === context.objectiveId);
  if (!scenario || !schedule || !objective) throw new Error('Contexto da oferta sem cadastro correspondente.');
  return { id: context.id, label: [scenario.name, schedule.name, objective.name].join(' · ') };
});

const emptyPolicy = {
  bounds: {
    payoutPerKm: { badBelow: '', goodFrom: '' },
    payoutPerHour: { badBelow: '', goodFrom: '' },
  },
  ratingBounds: { badBelow: '', goodFrom: '' },
  profitFloor: '',
  caps: { pickupKm: '', pickupMinutes: '', tripKm: '', tripMinutes: '' },
  disabledCaps: { pickupKm: false, pickupMinutes: false, tripKm: false, tripMinutes: false },
};
type Policy = typeof emptyPolicy;

export function useOfferPolicy(contextId: string) {
  const [policies, setPolicies] = useState<Record<string, Policy>>({});
  function editPolicy(update: (policy: Policy) => Policy) {
    setPolicies(previous => ({ ...previous, [contextId]: update(previous[contextId] ?? emptyPolicy) }));
  }
  return { policy: policies[contextId] ?? emptyPolicy, editPolicy };
}
