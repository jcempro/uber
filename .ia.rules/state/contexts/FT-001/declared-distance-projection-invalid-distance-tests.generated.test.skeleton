/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {ExactRational} from './exact';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredDistance} from './declared-distance-projection';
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
type DistanceCase={id:string;k:ExactRational;rootCode:'negative-distance'|'distance-unavailable';nativeCode:'ready'|'invalid-rational'|'resource-budget'};
const cases:readonly DistanceCase[]=[
  {
    "id": "negative-k",
    "k": {
      "numerator": "-1",
      "denominator": "1"
    },
    "rootCode": "negative-distance",
    "nativeCode": "ready"
  },
  {
    "id": "malformed-numerator",
    "k": {
      "numerator": "x",
      "denominator": "1"
    },
    "rootCode": "distance-unavailable",
    "nativeCode": "invalid-rational"
  },
  {
    "id": "zero-denominator",
    "k": {
      "numerator": "1",
      "denominator": "0"
    },
    "rootCode": "distance-unavailable",
    "nativeCode": "invalid-rational"
  },
  {
    "id": "materialization-limit",
    "k": {
      "numerator": "10000000000000000000000000000000000000000000000000000000000000000",
      "denominator": "1"
    },
    "rootCode": "distance-unavailable",
    "nativeCode": "resource-budget"
  }
];
describe('Projecao declarada - dominio e falhas de K',()=>{
  function checkMetadata(result:ReturnType<typeof projectDeclaredDistance>):void {
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
  }
  it('K invalido preserva diagnosticos e nao inventa distancia ou produtos',()=>{
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe('parameters-checked');
    for(const fixture of cases){
      const before=JSON.stringify(fixture.k);
      const native=calculateExactProduct('multiply',{...fixture.k},{numerator:'1',denominator:'1'},limits);
      const result=projectDeclaredDistance(link,fixture.k,limits);
      expect(JSON.stringify(fixture.k),fixture.id).toBe(before);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:fixture.rootCode,totalKilometers:null,creditedRevenue:null,connectedHours:null});
      if(result.status!=='unavailable')throw Error('Distancia deveria estar indisponivel.');
      checkMetadata(result);
      expect(Object.is(result.link,link),fixture.id).toBe(true);
      expect(result.normalization,fixture.id).toStrictEqual(native);
      if(fixture.rootCode==='negative-distance'){
        expect(native).toStrictEqual({status:'ready',value:{numerator:'-1',denominator:'1'}});
        expect(result.comparison).toStrictEqual({status:'ready',order:-1});
        expect(result.reason).toBe('Quilometragem total não pode ser negativa.');
      }else{
        if(native.status!=='unavailable')throw Error('Ponte deveria retornar diagnostico.');
        expect(native.code,fixture.id).toBe(fixture.nativeCode);
        expect(result.reason,fixture.id).toBe(native.reason);
        expect(result.reason.trim().length).toBeGreaterThan(0);
        expect(result.comparison).toBeNull();
      }
    }
  });
});
