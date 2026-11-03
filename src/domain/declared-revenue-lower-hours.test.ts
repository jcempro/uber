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
import {projectDeclaredRevenueLowerHours} from './declared-revenue-lower-hours';

describe('Limite inferior de receita em horas conectadas',()=>{
it("converte mínimo em horas com oráculos racionais independentes",()=>{
    const cases=[{revenue:{numerator:"15",denominator:"1"},hours:{numerator:"6",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},hours:{numerator:"3",denominator:"5"}}];
    for(const fixture of cases){
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:fixture.revenue,
      infimumCreditedRevenue:fixture.revenue,
      minimumAttained:true
    };
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
 expect(link.time.status).toBe("positive");
 expect(link.time.value).toStrictEqual({numerator:"1",denominator:"2"});
    const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
 expect(distance.status).toBe("conditional");
 if(distance.status!=="conditional")throw new Error("expected conditional distance");
 const result=projectDeclaredRevenueLowerHours(distance,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(true);
    expect(result.minimumConnectedHours).toStrictEqual(fixture.hours);
    expect(result.infimumConnectedHours).toStrictEqual(fixture.hours);
    expect(result.minimumCalculation).toStrictEqual({status:"ready",value:fixture.hours});
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:fixture.hours});
    expect(result.dependencies).toBeNull();
    expect(result.sourceDistance).toBe(distance);
 expect(result.sourceDistance.sourceLower).toBe(lower);
    expect(result.sourceDistance.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.minimumCalculation).not.toBeNull();
    if(result.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(result.minimumConnectedHours).toBe(result.minimumCalculation.value);
    expect(result.infimumConnectedHours).toBe(result.infimumCalculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      timeBasis:"connected-time",units:{sourceDistance:"km",minimumConnectedHours:"h",infimumConnectedHours:"h"}
    });
    }
  });
it("preserva ínfimo zero em horas sem inventar mínimo",()=>{
    const lower:RevenueLower={
      case:"all-positive",
      minimumCreditedRevenue:null,
      infimumCreditedRevenue:{numerator:"0",denominator:"1"},
      minimumAttained:false
    };
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
 expect(link.time.status).toBe("positive");
 expect(link.time.value).toStrictEqual({numerator:"1",denominator:"2"});
    const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
 expect(distance.status).toBe("conditional");
 if(distance.status!=="conditional")throw new Error("expected conditional distance");
 const result=projectDeclaredRevenueLowerHours(distance,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(false);
    expect(result.minimumConnectedHours).toBeNull();
    expect(result.infimumConnectedHours).toStrictEqual({numerator:"0",denominator:"1"});
    expect(result.minimumCalculation).toBeNull();
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"0",denominator:"1"}});
    expect(result.dependencies).toBeNull();
    expect(result.sourceDistance).toBe(distance);
 expect(result.sourceDistance.sourceLower).toBe(lower);
    expect(result.sourceDistance.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      timeBasis:"connected-time",units:{sourceDistance:"km",minimumConnectedHours:"h",infimumConnectedHours:"h"}
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(lower)).toBe(false);
    expect(result.infimumConnectedHours).toBe(result.infimumCalculation.value);
  });
});
