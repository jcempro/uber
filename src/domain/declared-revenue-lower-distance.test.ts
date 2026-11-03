/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueLowerDistance,type RevenueLower} from './declared-revenue-lower-distance';
import {calculateExactProduct} from './exact-product';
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
    const cases=[{revenue:{numerator:"15",denominator:"1"},distance:{numerator:"12",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},distance:{numerator:"6",denominator:"5"}}];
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
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(true);
    expect(result.minimumTotalDistance).toStrictEqual(fixture.distance);
    expect(result.infimumTotalDistance).toStrictEqual(fixture.distance);
    expect(result.minimumCalculation).toStrictEqual({status:"ready",value:fixture.distance});
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:fixture.distance});
    expect(result.dependencies).toBeNull();
    expect(result.sourceLower).toBe(lower);
    expect(result.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.minimumCalculation).not.toBeNull();
    if(result.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(result.minimumTotalDistance).toBe(result.minimumCalculation.value);
    expect(result.infimumTotalDistance).toBe(result.infimumCalculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    }
  });
  it("preserva infimo zero sem inventar minimo",()=>{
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
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(false);
    expect(result.minimumTotalDistance).toBeNull();
    expect(result.infimumTotalDistance).toStrictEqual({numerator:"0",denominator:"1"});
    expect(result.minimumCalculation).toBeNull();
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"0",denominator:"1"}});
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
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(lower)).toBe(false);
    expect(result.infimumTotalDistance).toBe(result.infimumCalculation.value);
  });
  it("converte receita mesmo com tempo ausente",()=>{
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:{numerator:"15",denominator:"1"},
      infimumCreditedRevenue:{numerator:"15",denominator:"1"},
      minimumAttained:true
    };
    const parametersWithoutT=parameters.filter(p=>p.id!=='t');
    const link=resolveDeclaredProportionalDistanceLink(declaration,parametersWithoutT,limits,context);
    expect(link.status).toBe("partial");
    if(link.status!=="partial")throw new Error("expected partial link");
    expect(link.time.status).toBe("unavailable");
    expect(link.revenue.status).toBe("positive");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.dependencies).toStrictEqual(["connected-time-rate"]);
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional projection");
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
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.minimumCalculation).not.toBeNull();
    if(result.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(result.minimumTotalDistance).toBe(result.minimumCalculation.value);
    expect(result.infimumTotalDistance).toBe(result.infimumCalculation.value);
  });
  it("na falha do infimo preserva diagnostico sem calcular minimo",()=>{
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:{numerator:"9",denominator:"1"},
      infimumCreditedRevenue:{numerator:"9",denominator:"1"},
      minimumAttained:true
    };
    const tiny={maxInputLength:256,maxDigits:1};
    const parametersWithR0125=parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'provided',value:'0.125'}}:p);
    const link=resolveDeclaredProportionalDistanceLink(declaration,parametersWithR0125,limits,context);
    const productResult=calculateExactProduct('divide',lower.infimumCreditedRevenue,{numerator:'1',denominator:'8'},tiny);
    expect(productResult.status).toBe('unavailable');
    if(productResult.status!=='unavailable')throw new Error('expected native failure');
    expect(productResult.code).toBe('resource-budget');
    expect(productResult.reason.trim().length).toBeGreaterThan(0);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
    expect(link.revenue.value).toStrictEqual({numerator:"1",denominator:"8"});
    const result=projectDeclaredRevenueLowerDistance(lower,link,tiny);
    expect(result.status).toBe('unavailable');
    if(result.status!=='unavailable')throw new Error('expected projection failure');
    expect(result.code).toBe('calculation-unavailable');
    expect(result.reason).toBe(productResult.reason);
    expect(result.infimumCalculation).toStrictEqual(productResult);
    expect(result.minimumCalculation).toBeNull();
    expect(result.minimumTotalDistance).toBeNull();
    expect(result.infimumTotalDistance).toBeNull();
    expect(result.minimumAttained).toBeNull();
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
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(lower)).toBe(false);
    expect(Object.isFrozen(tiny)).toBe(false);
  });
});
