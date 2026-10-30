/** MPL-2.0; RCF8.4; FT-003.44.2. Hipótese opcional explícita B_projetado(K)=r*K e horasConectadas(K)=t*K;K é distância total,r/t são referências por IDs de parâmetros selecionados. Estrutura não admite validade física/factual,taxas positivas,unidades,escopo,cobertura ou solver. */
import {check,literal,pipe,strictObject,string,type GenericSchema} from 'valibot';
import type {Provenance} from './model';
import {PROVENANCE_STRUCTURE_SCHEMA} from './provenance-schema';

export interface DeclaredProportionalDistanceLink {
  readonly kind: "declared-proportional-total-distance";
  readonly id: string;
  readonly reason: string;
  readonly provenance: Provenance;
  readonly creditedRevenuePerTotalKilometerParameterId: string;
  readonly connectedHoursPerTotalKilometerParameterId: string;
}

const nonBlankTextSchema=pipe(string(),check((value:string)=>value.trim().length>0,'Informe texto não vazio.'));

/** Somente estrutura; IDs/unidades/positividade/escopo e fundamento físico/factual não avaliados. */
export const DECLARED_PROPORTIONAL_DISTANCE_LINK_STRUCTURE_SCHEMA:GenericSchema<DeclaredProportionalDistanceLink>=strictObject({
  kind: literal("declared-proportional-total-distance"),
  id: nonBlankTextSchema,
  reason: nonBlankTextSchema,
  provenance: PROVENANCE_STRUCTURE_SCHEMA,
  creditedRevenuePerTotalKilometerParameterId: nonBlankTextSchema,
  connectedHoursPerTotalKilometerParameterId: nonBlankTextSchema,
});
