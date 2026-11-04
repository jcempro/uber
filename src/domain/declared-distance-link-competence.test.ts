/** MPL-2.0; RCF4/8.4/8.5; FT-003.44.5.4b.2. Expectativas do contrato independente; Proxy monitora três campos e tentativa adicional de congelamento da fonte emprestada. */
import {describe,expect,it} from 'vitest';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {compareDeclaredDistanceLinkCompetence} from './declared-distance-link-competence';

describe('Competência literal do vínculo', () => {
  it('fonte indisponível não lê dependências nem congela entrada', () => {
    const source = resolveDeclaredProportionalDistanceLink(null, [], {maxInputLength:0,maxDigits:64});
    expect(source).toMatchObject({"status":"unavailable","code":"invalid-budget"});
    let nestedReads = 0;
    let freezeAttempts = 0;
    const watched = new Proxy(source, {
      get(target, property, receiver) {
        if (property === 'link' || property === 'revenue' || property === 'time') {
          nestedReads++;
          throw new Error('nested read blocked');
        }
        return Reflect.get(target, property, receiver);
      },
      preventExtensions(): never {
        freezeAttempts++;
        throw new Error('freeze blocked');
      }
    });
    const result = compareDeclaredDistanceLinkCompetence(watched);
    expect(result.source).toBe(watched);
    expect(result.revenue).toEqual({ status: 'unavailable', code: 'link-unavailable' });
    expect(result.time).toEqual({ status: 'unavailable', code: 'link-unavailable' });
    expect(result.periodCompatibility).toBe('not-evaluated');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(nestedReads).toBe(0);
    expect(freezeAttempts).toBe(0);
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(result.revenue)).toBe(true);
    expect(Object.isFrozen(result.time)).toBe(true);
  });
});

import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import type {ExactLimits} from './exact-budget';
import type {ScopeMatchContext} from './scope-match';

const literalFixture: {input:DeclaredProportionalDistanceLink;parameters:NumericParameter[];limits:ExactLimits;context:ScopeMatchContext} = JSON.parse("{\"id\":\"snapshot\",\"input\":{\"kind\":\"declared-proportional-total-distance\",\"id\":\" link \",\"reason\":\" hipótese explícita \",\"provenance\":{\"kind\":\"illustrative-hypothesis\",\"source\":\" Premissa sintética, sem prova física \",\"date\":null,\"competence\":null,\"scope\":{\"kind\":\"vehicle\",\"vehicleId\":\"v\"},\"reliability\":\"conditional\"},\"creditedRevenuePerTotalKilometerParameterId\":\"r\",\"connectedHoursPerTotalKilometerParameterId\":\"t\"},\"parameters\":[{\"id\":\"r\",\"name\":\"Coeficiente sintético\",\"unit\":\"BRL/km\",\"category\":\"fixture\",\"input\":{\"status\":\"provided\",\"value\":\"1.25\"},\"provenance\":{\"kind\":\"illustrative-hypothesis\",\"source\":\" Premissa sintética, sem prova física \",\"date\":null,\"competence\":null,\"scope\":{\"kind\":\"vehicle\",\"vehicleId\":\"v\"},\"reliability\":\"conditional\"},\"required\":true,\"constraints\":{\"minimum\":\"0\",\"maximum\":null,\"minimumInclusive\":true,\"maximumInclusive\":true},\"dependencies\":[]},{\"id\":\"t\",\"name\":\"Coeficiente sintético\",\"unit\":\"h/km\",\"category\":\"fixture\",\"input\":{\"status\":\"provided\",\"value\":\".5\"},\"provenance\":{\"kind\":\"illustrative-hypothesis\",\"source\":\" Premissa sintética, sem prova física \",\"date\":null,\"competence\":null,\"scope\":{\"kind\":\"scenario\",\"scenarioId\":\"s\"},\"reliability\":\"conditional\"},\"required\":true,\"constraints\":{\"minimum\":\"0\",\"maximum\":null,\"minimumInclusive\":true,\"maximumInclusive\":true},\"dependencies\":[]}],\"limits\":{\"maxInputLength\":256,\"maxDigits\":64},\"expected\":{\"status\":\"parameters-checked\",\"dependencies\":[],\"issues\":[],\"reason\":null,\"revenue\":{\"status\":\"positive\",\"value\":{\"numerator\":\"5\",\"denominator\":\"4\"}},\"time\":{\"status\":\"positive\",\"value\":{\"numerator\":\"1\",\"denominator\":\"2\"}}},\"context\":{\"vehicleId\":\"v\",\"scenarioId\":\"s\"}}");
const literalCases = [{"id":"different-siblings","link":"2026-11","revenue":"2026-11","time":"2026-10","revenueStatus":"literal-equal","timeStatus":"literal-different"},{"id":"missing-link","link":null,"revenue":"A","time":null,"revenueStatus":"missing","timeStatus":"missing"},{"id":"missing-revenue","link":"A","revenue":null,"time":"A","revenueStatus":"missing","timeStatus":"literal-equal"},{"id":"empty-space","link":"","revenue":"","time":" ","revenueStatus":"literal-equal","timeStatus":"literal-different"},{"id":"no-trim","link":" A ","revenue":"A","time":" A ","revenueStatus":"literal-different","timeStatus":"literal-equal"},{"id":"case-sensitive","link":"a","revenue":"A","time":"a","revenueStatus":"literal-different","timeStatus":"literal-equal"}];

describe('Competências disponíveis — tabela literal independente', () => {
  for (const row of literalCases) it(row.id, () => {
    const fixture = structuredClone(literalFixture);
    Object.assign(fixture.input.provenance, {competence: row.link});
    const revenueParam = fixture.parameters.find(p => p.id === 'r');
    const timeParam = fixture.parameters.find(p => p.id === 't');
    if (!revenueParam || !timeParam) throw new Error('Fixture r/t ausente');
    Object.assign(revenueParam.provenance, {competence: row.revenue});
    Object.assign(timeParam.provenance, {competence: row.time});
    const source = resolveDeclaredProportionalDistanceLink(fixture.input, fixture.parameters, fixture.limits, fixture.context);
    expect(source).toMatchObject({status:'parameters-checked',revenue:{status:'positive'},time:{status:'positive'}});
    const before = JSON.stringify(source);
    const result = compareDeclaredDistanceLinkCompetence(source);
    expect(result.source).toBe(source);
    expect(result.revenue).toEqual({status:'compared',comparison:{status:row.revenueStatus,left:row.link,right:row.revenue,periodCompatibility:'not-evaluated',financialAdmission:'not-evaluated'}});
    expect(result.time).toEqual({status:'compared',comparison:{status:row.timeStatus,left:row.link,right:row.time,periodCompatibility:'not-evaluated',financialAdmission:'not-evaluated'}});
    expect(result.periodCompatibility).toBe('not-evaluated');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    if (result.revenue.status !== 'compared' || result.time.status !== 'compared') throw new Error('Comparação ausente');
    for (const value of [result, result.revenue, result.time, result.revenue.comparison, result.time.comparison]) expect(Object.isFrozen(value)).toBe(true);
    expect(JSON.stringify(source)).toBe(before);
  });
});

const competenceDependencyCases = [{"mutation":"missing-revenue","source":{"status":"partial","revenue":{"status":"unavailable","code":"parameter-unavailable"},"time":{"status":"positive"},"dependencies":["credited-revenue-rate"]},"revenue":{"status":"unavailable","code":"parameter-unavailable"},"time":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}}},{"mutation":"missing-time","source":{"status":"partial","revenue":{"status":"positive"},"time":{"status":"unavailable","code":"parameter-unavailable"},"dependencies":["connected-time-rate"]},"revenue":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}},"time":{"status":"unavailable","code":"parameter-unavailable"}},{"mutation":"invalid-revenue","source":{"status":"parameters-checked","revenue":{"status":"positive"},"time":{"status":"positive"},"dependencies":[]},"revenue":{"status":"unavailable","code":"invalid-competence"},"time":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}}},{"mutation":"invalid-time","source":{"status":"parameters-checked","revenue":{"status":"positive"},"time":{"status":"positive"},"dependencies":[]},"revenue":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}},"time":{"status":"unavailable","code":"invalid-competence"}},{"mutation":"invalid-both","source":{"status":"parameters-checked","revenue":{"status":"positive"},"time":{"status":"positive"},"dependencies":[]},"revenue":{"status":"unavailable","code":"invalid-competence"},"time":{"status":"unavailable","code":"invalid-competence"}},{"mutation":"zero-revenue","source":{"status":"partial","revenue":{"status":"unavailable","code":"non-positive"},"time":{"status":"positive"},"dependencies":["credited-revenue-rate"]},"revenue":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}},"time":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}}},{"mutation":"zero-time","source":{"status":"partial","revenue":{"status":"positive"},"time":{"status":"unavailable","code":"non-positive"},"dependencies":["connected-time-rate"]},"revenue":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}},"time":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}}},{"mutation":"zero-both","source":{"status":"partial","revenue":{"status":"unavailable","code":"non-positive"},"time":{"status":"unavailable","code":"non-positive"},"dependencies":["credited-revenue-rate","connected-time-rate"]},"revenue":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}},"time":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}}},{"mutation":"outside-link-scope","source":{"status":"partial","revenue":{"status":"positive"},"time":{"status":"positive"},"dependencies":["link-scope"]},"revenue":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}},"time":{"status":"compared","comparison":{"status":"literal-equal","left":"literal","right":"literal","periodCompatibility":"not-evaluated","financialAdmission":"not-evaluated"}}}];

describe('Competência — dependências e admissões independentes', () => {
  for (const row of competenceDependencyCases) it(row.mutation, () => {
    const fixture = structuredClone(literalFixture);
    Object.assign(fixture.input.provenance, {competence: 'literal'});
    const revenueParam = fixture.parameters.find(p => p.id === 'r');
    const timeParam = fixture.parameters.find(p => p.id === 't');
    if (!revenueParam || !timeParam) throw new Error('Fixture r/t ausente');
    Object.assign(revenueParam.provenance, {competence: 'literal'});
    Object.assign(timeParam.provenance, {competence: 'literal'});
    switch (row.mutation) {
      case 'missing-revenue': fixture.parameters = fixture.parameters.filter(p => p.id !== 'r'); break;
      case 'missing-time': fixture.parameters = fixture.parameters.filter(p => p.id !== 't'); break;
      case 'invalid-revenue': Object.assign(revenueParam.provenance, {competence:7}); break;
      case 'invalid-time': Object.assign(timeParam.provenance, {competence:{}}); break;
      case 'invalid-both': Object.assign(revenueParam.provenance, {competence:7}); Object.assign(timeParam.provenance, {competence:{}}); break;
      case 'zero-revenue': Object.assign(revenueParam.input, {status:'provided',value:'0'}); break;
      case 'zero-time': Object.assign(timeParam.input, {status:'provided',value:'0'}); break;
      case 'zero-both': Object.assign(revenueParam.input, {status:'provided',value:'0'}); Object.assign(timeParam.input, {status:'provided',value:'0'}); break;
      case 'outside-link-scope': Object.assign(fixture.input.provenance.scope, {kind:'vehicle',vehicleId:'outside'}); break;
      default: throw new Error('Mutação desconhecida');
    }
    const argsBefore = JSON.stringify(fixture);
    const source = resolveDeclaredProportionalDistanceLink(fixture.input, fixture.parameters, fixture.limits, fixture.context);
    expect(source).toMatchObject(row.source);
    if (source.status === 'unavailable') throw new Error('LINK estrutural deveria estar disponível');
    if (row.mutation === 'outside-link-scope') expect(source.scopeMatch.status).not.toBe('scope-matched');
    const before = JSON.stringify(source);
    const result = compareDeclaredDistanceLinkCompetence(source);
    expect(result.source).toBe(source);
    expect(result.revenue).toEqual(row.revenue);
    expect(result.time).toEqual(row.time);
    expect(result.periodCompatibility).toBe('not-evaluated');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    for (const value of [result,result.revenue,result.time]) expect(Object.isFrozen(value)).toBe(true);
    for (const pair of [result.revenue,result.time]) if (pair.status === 'compared') expect(Object.isFrozen(pair.comparison)).toBe(true);
    expect(JSON.stringify(source)).toBe(before);
    expect(JSON.stringify(fixture)).toBe(argsBefore);
  });
});
