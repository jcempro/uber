/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {ExactRational} from './exact';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredDistance} from './declared-distance-projection';
import {inspectExactLimits} from './exact-budget';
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
const cases:readonly {id:string;policy:{maxInputLength:number;maxDigits:number}}[]=[
  {id:'invalid-input-length',policy:{maxInputLength:0,maxDigits:64}},
  {id:'invalid-digit-budget',policy:{maxInputLength:256,maxDigits:0}},
];
describe('Projecao declarada - orçamento inválido antes de K',()=>{
  function checkMetadata(result:ReturnType<typeof projectDeclaredDistance>):void {
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
  }
  it('rejeita orçamento inválido sem materializar K nem inventar produtos',()=>{
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe('parameters-checked');
    for(const fixture of cases){
      const before=JSON.stringify(fixture.policy);
      const native=inspectExactLimits(fixture.policy);
      expect(native.valid,fixture.id).toBe(false);
      if(native.valid)throw Error('Orçamento deveria ser inválido.');
      let reads=0;
      const sentinel:ExactRational={
        get numerator():string{reads++;throw Error('K lido antes da rejeição do orçamento.');},
        get denominator():string{reads++;throw Error('K lido antes da rejeição do orçamento.');},
      };
      const result=projectDeclaredDistance(link,sentinel,fixture.policy);
      expect(reads,fixture.id).toBe(0);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:'invalid-budget',totalKilometers:null,normalization:null,comparison:null,creditedRevenue:null,connectedHours:null});
      if(result.status!=='unavailable')throw Error('Projeção deveria estar indisponível.');
      expect(result.reason,fixture.id).toBe(native.reason);
      expect(result.reason.trim().length).toBeGreaterThan(0);
      checkMetadata(result);
      expect(Object.is(result.link,link),fixture.id).toBe(true);
      expect(Object.isFrozen(sentinel),fixture.id).toBe(false);
      expect(JSON.stringify(fixture.policy),fixture.id).toBe(before);
    }
  });
});
