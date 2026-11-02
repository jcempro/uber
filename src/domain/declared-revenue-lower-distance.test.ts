/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueLowerDistance,type RevenueLower} from './declared-revenue-lower-distance';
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
describe('Limite inferior de receita em distancia',()=>{
  it("converte minimo atingido com oraculos racionais independentes",()=>{
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:{numerator:"15",denominator:"1"},
      infimumCreditedRevenue:{numerator:"15",denominator:"1"},
      minimumAttained:true
    };
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    expect(result.minimumAttained).toBe(true);
    expect(result.minimumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
    expect(result.infimumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
    expect(result.minimumCalculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
    expect(result.dependencies).toBeNull();
    expect(result.sourceLower).toBe(lower);
    expect(result.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    if(result.status!=="conditional")throw new Error("narrowing");
  });
});
