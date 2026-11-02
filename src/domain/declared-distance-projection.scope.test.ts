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
const globalParameters=parameters.map((p):NumericParameter=>({...p,provenance:{...p.provenance,scope:{kind:'global'}}}));
const scenarioDeclaration:DeclaredProportionalDistanceLink={...declaration,provenance:{...declaration.provenance,scope:{kind:'scenario',scenarioId:' s '}}};
type ScopeCase={id:string;declaration:DeclaredProportionalDistanceLink;parameters:NumericParameter[];context?:{vehicleId?:string;scenarioId?:string};k:ExactRational;link:{status:'parameters-checked'|'partial';scopeMatch:{status:'scope-matched'|'outside-scope'|'unavailable';code?:'missing-context-id'};revenue:{status:'positive'|'unavailable'};time:{status:'positive'}};revenue:ExpectedProduct;hours:ExpectedProduct};
const cases:readonly ScopeCase[]=[
{"id":"vehicle-matched","k":{"numerator":"12","denominator":"1"},"link":{"status":"parameters-checked","scopeMatch":{"status":"scope-matched"},"revenue":{"status":"positive"},"time":{"status":"positive"}},"revenue":{"status":"ready","value":{"numerator":"15","denominator":"1"}},"hours":{"status":"ready","value":{"numerator":"6","denominator":"1"}},declaration:declaration,parameters:globalParameters,context:context},
{"id":"vehicle-outside","k":{"numerator":"12","denominator":"1"},"link":{"status":"partial","scopeMatch":{"status":"outside-scope"},"revenue":{"status":"positive"},"time":{"status":"positive"}},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},declaration:declaration,parameters:globalParameters,context:{vehicleId:'other'}},
{"id":"vehicle-missing-context","k":{"numerator":"12","denominator":"1"},"link":{"status":"partial","scopeMatch":{"status":"unavailable","code":"missing-context-id"},"revenue":{"status":"positive"},"time":{"status":"positive"}},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},declaration:declaration,parameters:globalParameters},
{"id":"outside-without-r","k":{"numerator":"12","denominator":"1"},"link":{"status":"partial","scopeMatch":{"status":"outside-scope"},"revenue":{"status":"unavailable"},"time":{"status":"positive"}},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope","credited-revenue-rate"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},declaration:declaration,parameters:globalParameters.filter(p=>p.id!=='r'),context:{vehicleId:'other'}},
{"id":"scenario-literal-matched","k":{"numerator":"12","denominator":"1"},"link":{"status":"parameters-checked","scopeMatch":{"status":"scope-matched"},"revenue":{"status":"positive"},"time":{"status":"positive"}},"revenue":{"status":"ready","value":{"numerator":"15","denominator":"1"}},"hours":{"status":"ready","value":{"numerator":"6","denominator":"1"}},declaration:scenarioDeclaration,parameters:globalParameters,context:{scenarioId:' s '}},
{"id":"scenario-literal-outside","k":{"numerator":"12","denominator":"1"},"link":{"status":"partial","scopeMatch":{"status":"outside-scope"},"revenue":{"status":"positive"},"time":{"status":"positive"}},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},declaration:scenarioDeclaration,parameters:globalParameters,context:{scenarioId:'s'}},
{"id":"outside-with-zero-k","k":{"numerator":"0","denominator":"1"},"link":{"status":"partial","scopeMatch":{"status":"outside-scope"},"revenue":{"status":"positive"},"time":{"status":"positive"}},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["link-scope"]},declaration:declaration,parameters:globalParameters,context:{vehicleId:'other'}}
];
describe('Projecao declarada - escopos literais',()=>{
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
  it('escopos literais respeitam contexto e bloqueiam fora da hipótese',()=>{
    for(const fixture of cases){
      const link=resolveDeclaredProportionalDistanceLink(fixture.declaration,fixture.parameters,limits,fixture.context);
      expect(link,fixture.id).toMatchObject(fixture.link);
      const result=projectDeclaredDistance(link,fixture.k,limits);
      checkProjection(result);
      expect(result.totalKilometers,fixture.id).toStrictEqual(fixture.k);
      checkProduct(result.creditedRevenue,fixture.revenue);
      checkProduct(result.connectedHours,fixture.hours);
      expect(Object.is(result.link,link),fixture.id).toBe(true);
    }
  });
});
