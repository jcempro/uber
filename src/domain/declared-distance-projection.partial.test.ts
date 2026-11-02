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
const cases:readonly {id:string;k:ExactRational;parameters:NumericParameter[];revenue:ExpectedProduct;hours:ExpectedProduct}[]=[
{"id":"r-ausente","k":{"numerator":"12","denominator":"1"},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["credited-revenue-rate"]},"hours":{"status":"ready","value":{"numerator":"6","denominator":"1"}},parameters:parameters.filter(p=>p.id!=='r')},
{"id":"t-ausente","k":{"numerator":"12","denominator":"1"},"revenue":{"status":"ready","value":{"numerator":"15","denominator":"1"}},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["connected-time-rate"]},parameters:parameters.filter(p=>p.id!=='t')},
{"id":"ambos-ausentes","k":{"numerator":"12","denominator":"1"},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["credited-revenue-rate"]},"hours":{"status":"unavailable","code":"dependency-unavailable","dependencies":["connected-time-rate"]},parameters:[]},
{"id":"zero-k-r-ausente","k":{"numerator":"0","denominator":"1"},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["credited-revenue-rate"]},"hours":{"status":"ready","value":{"numerator":"0","denominator":"1"}},parameters:parameters.filter(p=>p.id!=='r')},
{"id":"r-zero-confirmado","k":{"numerator":"12","denominator":"1"},"revenue":{"status":"unavailable","code":"dependency-unavailable","dependencies":["credited-revenue-rate"]},"hours":{"status":"ready","value":{"numerator":"6","denominator":"1"}},parameters:parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'confirmed-zero',value:'0'}}:p)}
];
describe('Projecao declarada - parciais preservados',()=>{
  function checkProduct(actual:ReturnType<typeof projectDeclaredDistance>['creditedRevenue'],expected:ExpectedProduct):void {
    expect(actual).toMatchObject(expected);
    if(expected.status==='unavailable'){
      if(actual===null||actual.status!=='unavailable'||actual.code!=='dependency-unavailable')throw Error('Dependencia esperada nao preservada.');
      expect(actual.dependencies).toStrictEqual(expected.dependencies);
      expect(actual.reason.trim().length).toBeGreaterThan(0);
    }
  }
  it('caso 1: r-ausente', () => {
    const link = resolveDeclaredProportionalDistanceLink(declaration, cases[0].parameters, limits, context);
    expect(link.status).toBe('partial');
    const result = projectDeclaredDistance(link, cases[0].k, limits);
    expect(result.status).toBe('conditional');
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
    expect(result.totalKilometers).toStrictEqual(cases[0].k);
    checkProduct(result.creditedRevenue,cases[0].revenue);
    checkProduct(result.connectedHours,cases[0].hours);
    expect(Object.is(result.link, link)).toBe(true);
  });

  it('caso 2: t-ausente', () => {
    const link = resolveDeclaredProportionalDistanceLink(declaration, cases[1].parameters, limits, context);
    expect(link.status).toBe('partial');
    const result = projectDeclaredDistance(link, cases[1].k, limits);
    expect(result.status).toBe('conditional');
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
    expect(result.totalKilometers).toStrictEqual(cases[1].k);
    checkProduct(result.creditedRevenue,cases[1].revenue);
    checkProduct(result.connectedHours,cases[1].hours);
    expect(Object.is(result.link, link)).toBe(true);
  });

  it('caso 3: ambos-ausentes', () => {
    const link = resolveDeclaredProportionalDistanceLink(declaration, cases[2].parameters, limits, context);
    expect(link.status).toBe('partial');
    const result = projectDeclaredDistance(link, cases[2].k, limits);
    expect(result.status).toBe('conditional');
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
    expect(result.totalKilometers).toStrictEqual(cases[2].k);
    checkProduct(result.creditedRevenue,cases[2].revenue);
    checkProduct(result.connectedHours,cases[2].hours);
    expect(Object.is(result.link, link)).toBe(true);
  });

  it('caso 4: zero-k-r-ausente', () => {
    const link = resolveDeclaredProportionalDistanceLink(declaration, cases[3].parameters, limits, context);
    expect(link.status).toBe('partial');
    const result = projectDeclaredDistance(link, cases[3].k, limits);
    expect(result.status).toBe('conditional');
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
    expect(result.totalKilometers).toStrictEqual(cases[3].k);
    checkProduct(result.creditedRevenue,cases[3].revenue);
    checkProduct(result.connectedHours,cases[3].hours);
    expect(Object.is(result.link, link)).toBe(true);
  });

  it('caso 5: r-zero-confirmado', () => {
    const link = resolveDeclaredProportionalDistanceLink(declaration, cases[4].parameters, limits, context);
    expect(link.status).toBe('partial');
    const result = projectDeclaredDistance(link, cases[4].k, limits);
    expect(result.status).toBe('conditional');
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
    expect(result.totalKilometers).toStrictEqual(cases[4].k);
    checkProduct(result.creditedRevenue,cases[4].revenue);
    checkProduct(result.connectedHours,cases[4].hours);
    expect(Object.is(result.link, link)).toBe(true);
  });
});
