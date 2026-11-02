/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {ExactRational} from './exact';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredDistance} from './declared-distance-projection';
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
type ExpectedProduct={status:'ready';value:ExactRational}|{status:'unavailable';code:'dependency-unavailable';dependencies:readonly string[]};
type LinkCase={id:string;input:unknown;resolverLimits:typeof limits;k:ExactRational;code:'invalid-link'|'invalid-budget';revenue:ExpectedProduct;hours:ExpectedProduct};
const cases:readonly LinkCase[]=[
{"id":"invalid-link-k12","k":{"numerator":"12","denominator":"1"},"code":"invalid-link","revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link"]},input:null,resolverLimits:limits},
{"id":"resolver-budget-only","k":{"numerator":"12","denominator":"1"},"code":"invalid-budget","revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link"]},input:declaration,resolverLimits:{maxInputLength:0,maxDigits:64}},
{"id":"invalid-link-k0","k":{"numerator":"0","denominator":"1"},"code":"invalid-link","revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link"]},input:null,resolverLimits:limits}
];
describe('Projecao declarada - vinculo indisponivel',()=>{
  function checkProduct(actual:ReturnType<typeof projectDeclaredDistance>['creditedRevenue'],expected:ExpectedProduct):void {
    expect(actual).toMatchObject(expected);
    if(expected.status==='unavailable'){
      if(actual===null||actual.status!=='unavailable'||actual.code!=='dependency-unavailable')throw Error('Dependencia esperada nao preservada.');
      expect(actual.dependencies).toStrictEqual(expected.dependencies);
      expect(actual.reason.trim().length).toBeGreaterThan(0);
    }
  }
  function checkProjection(result:ReturnType<typeof projectDeclaredDistance>):void {
    expect(result.status).toBe('conditional');
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
  }
  it('vinculo indisponivel preserva K e bloqueia produtos sem inventar zero',()=>{
    for(const fixture of cases){
      const link=resolveDeclaredProportionalDistanceLink(fixture.input,parameters,fixture.resolverLimits,context);
      expect(link,fixture.id).toMatchObject({status:'unavailable',code:fixture.code});
      if(link.status!=='unavailable')throw Error('Resolver deveria estar indisponivel.');
      expect(link.reason.trim().length,fixture.id).toBeGreaterThan(0);
      const result=projectDeclaredDistance(link,fixture.k,limits);
      checkProjection(result);
      expect(result.totalKilometers,fixture.id).toStrictEqual(fixture.k);
      checkProduct(result.creditedRevenue,fixture.revenue);
      checkProduct(result.connectedHours,fixture.hours);
      expect(Object.is(result.link,link),fixture.id).toBe(true);
      if(result.status==='conditional'){
        expect(result.normalization).toMatchObject({status:'ready',value:fixture.k});
        expect(Object.is(result.totalKilometers,result.normalization.value)).toBe(true);
      }
    }
  });
});
