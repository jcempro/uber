/** MPL-2.0; RCF8.4; FT-003.44.1. Ausência declarada de vínculo receita/distância/tempo. */
import type {ExactLimits} from './exact-budget';
import {calculateConditionalLinearRevenueIntersection,type LinearRevenueIntersectionInput,type LinearRevenueIntersectionResult} from './linear-revenue-intersection';

export interface UnlinkedDistanceTimeAssessment {
  readonly kind: "projection";
  readonly linkage: "not-provided";
  readonly physicalFeasibility: "not-evaluated";
  readonly revenue: LinearRevenueIntersectionResult;
  readonly distance: {
    readonly status: "not-identifiable";
    readonly code: "missing-revenue-distance-link";
    readonly minimumTotalDistance: null;
    readonly infimumTotalDistance: null;
    readonly minimumAttained: null;
    readonly reason: string;
  };
  readonly hours: {
    readonly status: "not-identifiable";
    readonly code: "missing-revenue-time-link";
    readonly minimumConnectedHours: null;
    readonly infimumConnectedHours: null;
    readonly minimumAttained: null;
    readonly reason: string;
  };
}

export function calculateUnlinkedDistanceTimeAssessment(input:LinearRevenueIntersectionInput,limits:ExactLimits):UnlinkedDistanceTimeAssessment {
  const revenue=calculateConditionalLinearRevenueIntersection(input,limits);
  const distance=Object.freeze({
    status: "not-identifiable",
    code: "missing-revenue-distance-link",
    minimumTotalDistance: null,
    infimumTotalDistance: null,
    minimumAttained: null,
    reason: "Sem vínculo fundamentado entre receita e distância, quilômetros ótimos não são identificáveis.",
  });
  const hours=Object.freeze({
    status: "not-identifiable",
    code: "missing-revenue-time-link",
    minimumConnectedHours: null,
    infimumConnectedHours: null,
    minimumAttained: null,
    reason: "Sem vínculo fundamentado entre receita e tempo, horas ótimas não são identificáveis.",
  });
  return Object.freeze({
    kind: "projection",
    linkage: "not-provided",
    physicalFeasibility: "not-evaluated",
    revenue,distance,hours,
  });
}
