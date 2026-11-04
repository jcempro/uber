/** MPL-2.0; RCF4/8.4/8.5; FT-003.44.5.4a.2. Comparação literal diagnóstica, sem validação de período nem admissão física/financeira. source é referência emprestada; somente objetos próprios são congelados. */
import type { DeclaredDistanceLinkResolution } from "./declared-distance-link-resolution";
import type { PositiveScopedCoefficientResult } from "./positive-scoped-coefficient";
import { compareCompetenceText, type CompetenceTextComparison } from "./competence-text";

export type DeclaredLinkCompetencePair =
  | { readonly status: "compared"; readonly comparison: CompetenceTextComparison }
  | { readonly status: "unavailable"; readonly code: "link-unavailable" | "parameter-unavailable" | "invalid-competence" };

export interface DeclaredDistanceLinkCompetence {
  readonly source: DeclaredDistanceLinkResolution;
  readonly revenue: DeclaredLinkCompetencePair;
  readonly time: DeclaredLinkCompetencePair;
  readonly periodCompatibility: "not-evaluated";
  readonly financialAdmission: "not-evaluated";
  readonly physicalAdmission: "not-evaluated";
}

export function compareDeclaredDistanceLinkCompetence(source: DeclaredDistanceLinkResolution): DeclaredDistanceLinkCompetence {
  if (source.status === "unavailable") {
    return Object.freeze({
      source,
      revenue: Object.freeze({ status: "unavailable", code: "link-unavailable" }),
      time: Object.freeze({ status: "unavailable", code: "link-unavailable" }),
      periodCompatibility: "not-evaluated",
      financialAdmission: "not-evaluated",
      physicalAdmission: "not-evaluated",
    });
  }

  const linkCompetence = source.link.provenance.competence;

  const revenuePair = buildCompetencePair(linkCompetence, source.revenue);
  const timePair = buildCompetencePair(linkCompetence, source.time);

  return Object.freeze({
    source,
    revenue: revenuePair,
    time: timePair,
    periodCompatibility: "not-evaluated",
    financialAdmission: "not-evaluated",
    physicalAdmission: "not-evaluated",
  });
}

function buildCompetencePair(linkCompetence: string | null, coefficient: PositiveScopedCoefficientResult): DeclaredLinkCompetencePair {
  const parameter = coefficient.parameter;
  if (parameter === null || parameter.status !== "scope-checked") {
    return Object.freeze({ status: "unavailable", code: "parameter-unavailable" });
  }

  const snapshot = parameter.competenceSnapshot;
  if (snapshot.status === "unavailable") {
    return Object.freeze({ status: "unavailable", code: "invalid-competence" });
  }

  const comparison = compareCompetenceText(linkCompetence, snapshot.value);
  return Object.freeze({ status: "compared", comparison });
}
