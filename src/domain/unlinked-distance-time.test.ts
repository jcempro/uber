/** MPL-2.0; FT-003.44.1c; expectativas financeiras de RCF8.4 reutilizadas por AST. */
import {describe,it,expect} from 'vitest';
import {calculateUnlinkedDistanceTimeAssessment} from './unlinked-distance-time';
import type {LinearRevenueIntersectionInput} from './linear-revenue-intersection';
const policy={maxInputLength:256,maxDigits:64};
function r(numerator: string, denominator = '1') {
  return { numerator, denominator };
}

function baseInput(): LinearRevenueIntersectionInput {
  return {
    kind: 'projection',
    contextId: 'synthetic-linear-intersection',
    period: 'month',
    fixedCosts: r('300'),
    usageCosts: r('40'),
    extraordinaryCosts: r('0'),
    fixedTaxes: r('0'),
    titheRate: r('1', '10'),
    revenueTaxRate: r('1', '20'),
    requiredMarginPercent:r('50'),
    totalDistance:r('100'),
    maximumCostPerKilometer:r('5'),
    model: { kind: 'fixed-usage-linear', reason: 'uso fixo declarado' }
  };
}

function intersectionFrozen(value:unknown):void {if(value!==null&&typeof value==='object'){expect(Object.isFrozen(value)).toBe(true);for(const child of Object.values(value))intersectionFrozen(child);}}

function assertUnlinked(result: ReturnType<typeof calculateUnlinkedDistanceTimeAssessment>) {
  expect(result.kind).toBe('projection');
  expect(result.linkage).toBe('not-provided');
  expect(result.physicalFeasibility).toBe('not-evaluated');
  expect(result.distance).toMatchObject({status:'not-identifiable',code:'missing-revenue-distance-link',minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null});
  expect(result.hours).toMatchObject({status:'not-identifiable',code:'missing-revenue-time-link',minimumConnectedHours:null,infimumConnectedHours:null,minimumAttained:null});
  expect(result.distance.reason.trim().length).toBeGreaterThan(0);
  expect(result.hours.reason.trim().length).toBeGreaterThan(0);
  expect(result).not.toHaveProperty('globalFeasibility');
  intersectionFrozen(result);
}

function root(input: LinearRevenueIntersectionInput) {
  const composed = calculateUnlinkedDistanceTimeAssessment(input, policy);
  assertUnlinked(composed);
  const result = composed.revenue;
  if (result.status !== 'conditional') {
    throw new Error(result.reason);
  }
  expect(result.kind).toBe('projection');
  expect(result.contextId).toBe(input.contextId);
  expect(result.period).toBe(input.period);
  expect(result.model).toStrictEqual(input.model);
  expect(result.financialAssessment).toBe('not-evaluated');
  expect(result.costCoverage).toBe('not-evaluated');
  expect(result.taxAssessment).toBe('not-evaluated');
  expect(result.revenueDomain).toBe('strictly-positive');
  expect(result.commonInput.status).toBe('ready');
  expect(result.commonInput.value.creditedRevenue).toStrictEqual(r('0'));
  return result;
}

describe('unlinked-distance-time',()=>{
it("intervalo positivo com incidências completas", () => {
    const input={...baseInput(),...{}};

    const result = root(input);
    expect(result.value.assessment).toStrictEqual({
  "status": "ready",
  "value": {
    "case": "bounded",
    "lower": {
      "case": "minimum",
      "minimumCreditedRevenue": {
        "numerator": "6800",
        "denominator": "7"
      },
      "infimumCreditedRevenue": {
        "numerator": "6800",
        "denominator": "7"
      },
      "minimumAttained": true
    },
    "maximumCreditedRevenue": {
      "numerator": "3200",
      "denominator": "3"
    },
    "maximumAttained": true
  }
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"minimum","minimumCreditedRevenue":{"numerator":"6800","denominator":"7"},"infimumCreditedRevenue":{"numerator":"6800","denominator":"7"},"minimumAttained":true}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"3200","denominator":"3"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    const assessment=result.value.assessment;
    if(assessment.status!=='ready'||assessment.value.case==='none'||result.margin.status!=='conditional')throw Error('Esperados limites disponíveis');
    expect(assessment.value.lower).toBe(result.margin.value.solution);
    if(assessment.value.case!=='bounded'||result.ceiling.status!=='conditional'||result.ceiling.value.solution.case!=='maximum')throw Error('Esperado máximo fechado');
    expect(assessment.value.maximumCreditedRevenue).toBe(result.ceiling.value.solution.maximumCreditedRevenue);
  });

it("igualdade positiva produz ponto fechado", () => {
    const input={...baseInput(),...{"requiredMarginPercent":{"numerator":"51","denominator":"1"},"maximumCostPerKilometer":{"numerator":"49","denominator":"10"}}};

    const result = root(input);
    expect(result.value.assessment).toStrictEqual({
  "status": "ready",
  "value": {
    "case": "bounded",
    "lower": {
      "case": "minimum",
      "minimumCreditedRevenue": {
        "numerator": "1000",
        "denominator": "1"
      },
      "infimumCreditedRevenue": {
        "numerator": "1000",
        "denominator": "1"
      },
      "minimumAttained": true
    },
    "maximumCreditedRevenue": {
      "numerator": "1000",
      "denominator": "1"
    },
    "maximumAttained": true
  }
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"minimum","minimumCreditedRevenue":{"numerator":"1000","denominator":"1"},"infimumCreditedRevenue":{"numerator":"1000","denominator":"1"},"minimumAttained":true}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"1000","denominator":"1"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    const assessment=result.value.assessment;
    if(assessment.status!=='ready'||assessment.value.case==='none'||result.margin.status!=='conditional')throw Error('Esperados limites disponíveis');
    expect(assessment.value.lower).toBe(result.margin.value.solution);
    if(assessment.value.case!=='bounded'||result.ceiling.status!=='conditional'||result.ceiling.value.solution.case!=='maximum')throw Error('Esperado máximo fechado');
    expect(assessment.value.maximumCreditedRevenue).toBe(result.ceiling.value.solution.maximumCreditedRevenue);
  });

it("mínimo acima do máximo produz vazio", () => {
    const input={...baseInput(),...{"requiredMarginPercent":{"numerator":"52","denominator":"1"},"maximumCostPerKilometer":{"numerator":"49","denominator":"10"}}};

    const result = root(input);
    expect(result.value.assessment).toStrictEqual({
  "status": "ready",
  "value": {
    "case": "none",
    "lower": null,
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"minimum","minimumCreditedRevenue":{"numerator":"34000","denominator":"33"},"infimumCreditedRevenue":{"numerator":"34000","denominator":"33"},"minimumAttained":true}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"1000","denominator":"1"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
  });

it("teto independente da receita conserva mínimo", () => {
    const input={...baseInput(),...{"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"}}};

    const result = root(input);
    expect(result.value.assessment).toStrictEqual({
  "status": "ready",
  "value": {
    "case": "unbounded",
    "lower": {
      "case": "minimum",
      "minimumCreditedRevenue": {
        "numerator": "680",
        "denominator": "1"
      },
      "infimumCreditedRevenue": {
        "numerator": "680",
        "denominator": "1"
      },
      "minimumAttained": true
    },
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"minimum","minimumCreditedRevenue":{"numerator":"680","denominator":"1"},"infimumCreditedRevenue":{"numerator":"680","denominator":"1"},"minimumAttained":true}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"all-nonnegative","maximumCreditedRevenue":null,"maximumAttained":false}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    const assessment=result.value.assessment;
    if(assessment.status!=='ready'||assessment.value.case==='none'||result.margin.status!=='conditional')throw Error('Esperados limites disponíveis');
    expect(assessment.value.lower).toBe(result.margin.value.solution);
  });

it("teto ausente conserva margem e dependência única", () => {
    const input={...baseInput(),...{}};
    expect(Reflect.deleteProperty(input,"maximumCostPerKilometer")).toBe(true);
    const result = root(input);
    expect(result.value.assessment).toMatchObject({
  "status": "unavailable",
  "code": "dependency-unavailable",
  "dependencies": [
    "ceiling"
  ],
  "calculation": null
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"minimum","minimumCreditedRevenue":{"numerator":"6800","denominator":"7"},"infimumCreditedRevenue":{"numerator":"6800","denominator":"7"},"minimumAttained":true}}});
    expect(result.ceiling).toMatchObject({"status":"unavailable","code":"invalid-ceiling"});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    if(result.value.assessment.status!=='unavailable')throw Error('Esperada dependência indisponível');
    expect(result.value.assessment.reason.trim().length).toBeGreaterThan(0);
    expect(result.value.assessment).not.toHaveProperty('value');
  });

it('comparação final indisponível conserva os dois limites calculáveis',()=>{
  // d=10^39,p=1/d,m=1/2,A340;H=(d/2-1)/d;min=340d/(d/2-1),max=160d.
  // Cada limite cabe em64dígitos;max*(d/2-1) possui80dígitos antes da comparação.
  const result=root({...baseInput(),titheRate:r('0'),revenueTaxRate:r('1','1'+'0'.repeat(39))});
  const minimum=r('340'+'0'.repeat(39),'4'+'9'.repeat(38)),maximum=r('160'+'0'.repeat(39));
  expect(result.margin).toMatchObject({status:'conditional',value:{operatingCost:r('340'),solution:{case:'minimum',minimumCreditedRevenue:minimum,infimumCreditedRevenue:minimum,minimumAttained:true}}});
  expect(result.ceiling).toMatchObject({status:'conditional',value:{operatingCost:r('340'),revenueCostFactor:r('1','1'+'0'.repeat(39)),signedCostCapacity:r('160'),solution:{case:'maximum',maximumCreditedRevenue:maximum,maximumAttained:true}}});
  const assessment=result.value.assessment;
  if(assessment.status!=='unavailable'||assessment.code!=='calculation-unavailable')throw Error('Esperada falha técnica da comparação final');
  expect(assessment.calculation.code).toBe('resource-budget');
  expect(assessment.reason).toBe(assessment.calculation.reason);expect(assessment.reason.trim().length).toBeGreaterThan(0);
  expect(assessment).not.toHaveProperty('value');expect(assessment).not.toHaveProperty('dependencies');
  intersectionFrozen(result);
});

it('recurso insuficiente na entrada comum preserva diagnóstico sem executar derivados',()=>{
  const composed=calculateUnlinkedDistanceTimeAssessment({...baseInput(),fixedCosts:r('1'.repeat(65))},policy);
  assertUnlinked(composed);const result=composed.revenue;
  if(result.status!=='unavailable')throw Error('Esperada falha comum');
  expect(result.code).toBe('common-input-unavailable');expect(result.margin).toBeNull();expect(result.ceiling).toBeNull();expect(result).not.toHaveProperty('value');
  const common=result.commonInput;
  if(common===null||common.status!=='unavailable'||common.calculation===null)throw Error('Esperado diagnóstico comum');
  expect(common).toMatchObject({code:'calculation-unavailable',field:'fixedCosts',calculation:{code:'resource-budget'}});
  expect(result.calculation).toBe(common.calculation);expect(result.reason).toBe(common.reason);expect(common.reason).toBe(common.calculation.reason);
  intersectionFrozen(result);
});

it('captura K e política uma vez sem inferir ótimo físico nem congelar inputs',()=>{
  let distanceReads=0,lengthReads=0,digitReads=0;
  const initial=baseInput(),input={...initial,model:{...initial.model}},distance=input.totalDistance;
  Object.defineProperty(input,'totalDistance',{enumerable:true,configurable:true,get(){distanceReads++;return distanceReads===1?distance:r('0');}});
  const limits={get maxInputLength(){lengthReads++;return lengthReads===1?256:0;},get maxDigits(){digitReads++;return digitReads===1?64:0;}};
  const result=calculateUnlinkedDistanceTimeAssessment(input,limits);
  assertUnlinked(result);
  expect(result.revenue).toMatchObject({status:'conditional',value:{assessment:{status:'ready',value:{case:'bounded',lower:{case:'minimum',minimumCreditedRevenue:r('6800','7')},maximumCreditedRevenue:r('3200','3')}}}});
  expect([distanceReads,lengthReads,digitReads]).toStrictEqual([1,1,1]);
  expect(Object.isFrozen(input)).toBe(false);expect(Object.isFrozen(limits)).toBe(false);
  const snapshot=JSON.stringify(result);
  input.fixedCosts=r('999');input.model.reason='mutado';Object.defineProperty(input,'totalDistance',{value:r('1'),writable:true,enumerable:true,configurable:true});
  expect(JSON.stringify(result)).toBe(snapshot);
});
});
