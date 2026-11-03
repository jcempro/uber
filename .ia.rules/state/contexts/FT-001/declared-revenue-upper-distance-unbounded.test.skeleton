/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueUpperDistance,type RevenueUpper} from './declared-revenue-upper-distance';
const limits={maxInputLength:256,maxDigits:64};
const declaration:DeclaredProportionalDistanceLink={
  "kind": "declared-proportional-total-distance",
  "id": " link ",
  "reason": " hipótese explícita ",
  "provenance": {
    "kind": "illustrative-hypothesis",
    "source": " Premissa sintética, sem prova física ",
    "date": null,
    "competence": null,
    "scope": {
      "kind": "vehicle",
      "vehicleId": "v"
    },
    "reliability": "conditional"
  },
  "creditedRevenuePerTotalKilometerParameterId": "r",
  "connectedHoursPerTotalKilometerParameterId": "t"
};
const parameters:NumericParameter[]=[
  {
    "id": "r",
    "name": "Coeficiente sintético",
    "unit": "BRL/km",
    "category": "fixture",
    "input": {
      "status": "provided",
      "value": "1.25"
    },
    "provenance": {
      "kind": "illustrative-hypothesis",
      "source": " Premissa sintética, sem prova física ",
      "date": null,
      "competence": null,
      "scope": {
        "kind": "vehicle",
        "vehicleId": "v"
      },
      "reliability": "conditional"
    },
    "required": true,
    "constraints": {
      "minimum": "0",
      "maximum": null,
      "minimumInclusive": true,
      "maximumInclusive": true
    },
    "dependencies": []
  },
  {
    "id": "t",
    "name": "Coeficiente sintético",
    "unit": "h/km",
    "category": "fixture",
    "input": {
      "status": "provided",
      "value": ".5"
    },
    "provenance": {
      "kind": "illustrative-hypothesis",
      "source": " Premissa sintética, sem prova física ",
      "date": null,
      "competence": null,
      "scope": {
        "kind": "scenario",
        "scenarioId": "s"
      },
      "reliability": "conditional"
    },
    "required": true,
    "constraints": {
      "minimum": "0",
      "maximum": null,
      "minimumInclusive": true,
      "maximumInclusive": true
    },
    "dependencies": []
  }
];
const context={"vehicleId":"v","scenarioId":"s"};
describe('Extremo superior de receita em distância',()=>{
  it("converte teto finito com oráculos racionais independentes",()=>{
    const cases=[{revenue:{numerator:"15",denominator:"1"},distance:{numerator:"12",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},distance:{numerator:"6",denominator:"5"}}];
    for(const fixture of cases){
    const upper:RevenueUpper={case:"bounded",lower:{case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false},maximumCreditedRevenue:fixture.revenue,maximumAttained:true};
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
    const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.upperBound).toBe("finite");
    if(result.upperBound!=="finite")throw new Error("expected finite");
    expect(result.maximumAttained).toBe(true);
    expect(result.maximumTotalDistance).toStrictEqual(fixture.distance);
    expect(result.calculation).toStrictEqual({status:"ready",value:fixture.distance});
    expect(result.dependencies).toBeNull();
    expect(result.sourceUpper).toBe(upper);
    expect(Object.isFrozen(upper)).toBe(false);
    expect(result.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.maximumTotalDistance).toBe(result.calculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"upper-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}
    });
    }
  });
  it("preserva ausência de teto com os dois limites inferiores canônicos",()=>{
    const cases:RevenueUpper["lower"][]=[
      {case:"minimum",minimumCreditedRevenue:{numerator:"15",denominator:"1"},infimumCreditedRevenue:{numerator:"15",denominator:"1"},minimumAttained:true},
      {case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false}
    ];
    for(const lower of cases){
      const upper:RevenueUpper={case:"unbounded",lower,maximumCreditedRevenue:null,maximumAttained:false};
      const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
      expect(link.status).toBe("parameters-checked");
      if(link.status!=="parameters-checked")throw new Error("expected checked link");
      expect(link.scopeMatch.status).toBe("scope-matched");
      expect(link.revenue.status).toBe("positive");
      const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
      expect(result.status).toBe("conditional");
      if(result.status!=="conditional")throw new Error("expected conditional");
      expect(result.upperBound).toBe("unbounded");
      expect(result.maximumTotalDistance).toBeNull();
      expect(result.maximumAttained).toBe(false);
      expect(result.calculation).toBeNull();
      expect(result.dependencies).toBeNull();
      expect(result.sourceUpper).toBe(upper);
      expect(result.link).toBe(link);
      expect(Object.isFrozen(upper)).toBe(false);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.units)).toBe(true);
      expect(result).toMatchObject({kind:"projection",boundKind:"upper-only",revenueDomain:"strictly-positive",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",distanceBasis:"total-distance",units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}});
    }
  });
});
