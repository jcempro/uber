import { describe, it, expect } from 'vitest';
import { calculateConditionalLinearRevenueIntersection } from './linear-revenue-intersection';
import type { LinearRevenueIntersectionInput } from './linear-revenue-intersection';

const policy = { maxInputLength: 256, maxDigits: 64 };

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

function root(input: LinearRevenueIntersectionInput) {
  const result = calculateConditionalLinearRevenueIntersection(input, policy);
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

describe('linear-revenue-intersection',()=>{
  // Catálogo independente RCF8.4: HB>=A e A+pB<=TK, B>0.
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

it("zero é ínfimo aberto com máximo positivo", () => {
    const input={...baseInput(),...{"fixedCosts":{"numerator":"0","denominator":"1"},"usageCosts":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"3","denominator":"5"}}};

    const result = root(input);
    expect(result.value.assessment).toStrictEqual({
  "status": "ready",
  "value": {
    "case": "bounded",
    "lower": {
      "case": "all-positive",
      "minimumCreditedRevenue": null,
      "infimumCreditedRevenue": {
        "numerator": "0",
        "denominator": "1"
      },
      "minimumAttained": false
    },
    "maximumCreditedRevenue": {
      "numerator": "400",
      "denominator": "1"
    },
    "maximumAttained": true
  }
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"all-positive","minimumCreditedRevenue":null,"infimumCreditedRevenue":{"numerator":"0","denominator":"1"},"minimumAttained":false}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"400","denominator":"1"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    const assessment=result.value.assessment;
    if(assessment.status!=='ready'||assessment.value.case==='none'||result.margin.status!=='conditional')throw Error('Esperados limites disponíveis');
    expect(assessment.value.lower).toBe(result.margin.value.solution);
    if(assessment.value.case!=='bounded'||result.ceiling.status!=='conditional'||result.ceiling.value.solution.case!=='maximum')throw Error('Esperado máximo fechado');
    expect(assessment.value.maximumCreditedRevenue).toBe(result.ceiling.value.solution.maximumCreditedRevenue);
  });

it("máximo zero não pertence ao domínio positivo", () => {
    const input={...baseInput(),...{"fixedCosts":{"numerator":"0","denominator":"1"},"usageCosts":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"0","denominator":"1"}}};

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
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"all-positive","minimumCreditedRevenue":null,"infimumCreditedRevenue":{"numerator":"0","denominator":"1"},"minimumAttained":false}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"0","denominator":"1"},"maximumAttained":true}}});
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

it("margem cem por cento degenerada admite todo positivo", () => {
    const input={...baseInput(),...{"fixedCosts":{"numerator":"0","denominator":"1"},"usageCosts":{"numerator":"0","denominator":"1"},"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"},"requiredMarginPercent":{"numerator":"100","denominator":"1"},"maximumCostPerKilometer":{"numerator":"0","denominator":"1"}}};

    const result = root(input);
    expect(result.value.assessment).toStrictEqual({
  "status": "ready",
  "value": {
    "case": "unbounded",
    "lower": {
      "case": "all-positive",
      "minimumCreditedRevenue": null,
      "infimumCreditedRevenue": {
        "numerator": "0",
        "denominator": "1"
      },
      "minimumAttained": false
    },
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"all-positive","minimumCreditedRevenue":null,"infimumCreditedRevenue":{"numerator":"0","denominator":"1"},"minimumAttained":false}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"all-nonnegative","maximumCreditedRevenue":null,"maximumAttained":false}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    const assessment=result.value.assessment;
    if(assessment.status!=='ready'||assessment.value.case==='none'||result.margin.status!=='conditional')throw Error('Esperados limites disponíveis');
    expect(assessment.value.lower).toBe(result.margin.value.solution);
  });

it("margem impossível torna interseção vazia", () => {
    const input={...baseInput(),...{"requiredMarginPercent":{"numerator":"100","denominator":"1"}}};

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
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"none","minimumCreditedRevenue":null,"infimumCreditedRevenue":null,"minimumAttained":false}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"3200","denominator":"3"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
  });

it("teto impossível torna interseção vazia", () => {
    const input={...baseInput(),...{"maximumCostPerKilometer":{"numerator":"3","denominator":"1"}}};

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
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"minimum","minimumCreditedRevenue":{"numerator":"6800","denominator":"7"},"infimumCreditedRevenue":{"numerator":"6800","denominator":"7"},"minimumAttained":true}}});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"none","maximumCreditedRevenue":null,"maximumAttained":false}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
  });

it("margem impossível prevalece com teto ausente", () => {
    const input={...baseInput(),...{"requiredMarginPercent":{"numerator":"100","denominator":"1"}}};
    expect(Reflect.deleteProperty(input,"maximumCostPerKilometer")).toBe(true);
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
    expect(result.margin).toMatchObject({"status":"conditional","value":{"solution":{"case":"none","minimumCreditedRevenue":null,"infimumCreditedRevenue":null,"minimumAttained":false}}});
    expect(result.ceiling).toMatchObject({"status":"unavailable","code":"invalid-ceiling"});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
  });

it("teto zero exclui positivo mesmo sem margem", () => {
    const input={...baseInput(),...{"fixedCosts":{"numerator":"0","denominator":"1"},"usageCosts":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"0","denominator":"1"}}};
    expect(Reflect.deleteProperty(input,"requiredMarginPercent")).toBe(true);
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
    expect(result.margin).toMatchObject({"status":"unavailable","code":"invalid-target"});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"0","denominator":"1"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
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

it("margem ausente conserva teto positivo e dependência única", () => {
    const input={...baseInput(),...{}};
    expect(Reflect.deleteProperty(input,"requiredMarginPercent")).toBe(true);
    const result = root(input);
    expect(result.value.assessment).toMatchObject({
  "status": "unavailable",
  "code": "dependency-unavailable",
  "dependencies": [
    "margin"
  ],
  "calculation": null
});
    expect(result.margin).toMatchObject({"status":"unavailable","code":"invalid-target"});
    expect(result.ceiling).toMatchObject({"status":"conditional","value":{"solution":{"case":"maximum","maximumCreditedRevenue":{"numerator":"3200","denominator":"3"},"maximumAttained":true}}});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    if(result.value.assessment.status!=='unavailable')throw Error('Esperada dependência indisponível');
    expect(result.value.assessment.reason.trim().length).toBeGreaterThan(0);
    expect(result.value.assessment).not.toHaveProperty('value');
  });

it("duas restrições ausentes conservam ambos diagnósticos", () => {
    const input={...baseInput(),...{}};
    expect(Reflect.deleteProperty(input,"requiredMarginPercent")).toBe(true);
    expect(Reflect.deleteProperty(input,"maximumCostPerKilometer")).toBe(true);
    const result = root(input);
    expect(result.value.assessment).toMatchObject({
  "status": "unavailable",
  "code": "dependency-unavailable",
  "dependencies": [
    "margin",
    "ceiling"
  ],
  "calculation": null
});
    expect(result.margin).toMatchObject({"status":"unavailable","code":"invalid-target"});
    expect(result.ceiling).toMatchObject({"status":"unavailable","code":"invalid-ceiling"});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    if(result.value.assessment.status!=='unavailable')throw Error('Esperada dependência indisponível');
    expect(result.value.assessment.reason.trim().length).toBeGreaterThan(0);
    expect(result.value.assessment).not.toHaveProperty('value');
  });

it('modelo inválido impede o cálculo da inversa',()=>{
    for(const model of [null,undefined,{kind:'outro',reason:'Declarado'},{kind:'fixed-usage-linear',reason:' '},{kind:'fixed-usage-linear',reason:12}]){
      const input=baseInput();
      expect(Reflect.set(input,'model',model)).toBe(true);
      const result=calculateConditionalLinearRevenueIntersection(input,policy);
      if(result.status!=='unavailable')throw Error('Esperado unavailable');
      expect(result).toMatchObject({status:'unavailable',code:'unsupported-model',commonInput:null,margin:null,ceiling:null,calculation:null});
      expect(result.reason).not.toBe('');
      expect(result).not.toHaveProperty('value');
    }
  });

it('orçamento técnico inválido precede avaliação financeira', () => {
  const result = calculateConditionalLinearRevenueIntersection(
    {
      ...baseInput(),
      model: {kind:'fixed-usage-linear',reason:' '},
      requiredMarginPercent: r('-1')
    },
    { ...policy, maxDigits: 0 }
  );

  if (result.status !== 'unavailable') {
    throw new Error('Esperado status unavailable');
  }

  expect(result.code).toBe('invalid-budget');
  expect(result.reason).not.toBe('');
  expect(result.commonInput).toBeNull();
  expect(result.margin).toBeNull();expect(result.ceiling).toBeNull();
  expect(result.calculation).toBeNull();
  expect(result).not.toHaveProperty('value');
});

function intersectionCommonFailure(input:LinearRevenueIntersectionInput) {
  const result=calculateConditionalLinearRevenueIntersection(input,policy);
  if(result.status!=='unavailable')throw Error('Esperada falha da entrada comum');
  expect(result.code).toBe('common-input-unavailable');
  expect(result.margin).toBeNull();expect(result.ceiling).toBeNull();
  expect(result).not.toHaveProperty('value');
  const common=result.commonInput;
  if(common===null||common.status!=='unavailable')throw Error('Esperado diagnóstico comum preservado');
  expect(result.reason).toBe(common.reason);expect(result.reason.trim().length).toBeGreaterThan(0);
  expect(result.calculation).toBe(common.calculation);
  return common;
}

it('modo realizado não é tratado como projeção',()=>{
  const input=baseInput();expect(Reflect.set(input,'kind','actual')).toBe(true);
  expect(intersectionCommonFailure(input)).toMatchObject({code:'unsupported-kind',field:null,calculation:null});
});

it('contexto e período inválidos impedem os dois derivados',()=>{
  for(const [field,value] of [['contextId',' '],['period','hour'],['period',null]] as const){
    const input=baseInput();expect(Reflect.set(input,field,value)).toBe(true);
    expect(intersectionCommonFailure(input)).toMatchObject({code:'invalid-input',field:null,calculation:null});
  }
});

it('seis campos financeiros negativos preservam diagnóstico comum',()=>{
  for(const field of ['fixedCosts','usageCosts','extraordinaryCosts','fixedTaxes','titheRate','revenueTaxRate']){
    const input=baseInput();expect(Reflect.set(input,field,r('-1'))).toBe(true);
    expect(intersectionCommonFailure(input)).toMatchObject({code:'invalid-input',field,calculation:null});
  }
});

it('seis racionais financeiros inválidos preservam falha matemática',()=>{
  for(const field of ['fixedCosts','usageCosts','extraordinaryCosts','fixedTaxes','titheRate','revenueTaxRate']){
    const input=baseInput();expect(Reflect.set(input,field,r('1','0'))).toBe(true);
    const common=intersectionCommonFailure(input);
    expect(common).toMatchObject({code:'calculation-unavailable',field,calculation:{status:'unavailable',code:'invalid-rational'}});
    if(common.calculation===null)throw Error('Esperado diagnóstico matemático');
    expect(common.reason).toBe(common.calculation.reason);
  }
});

it('seis campos financeiros ausentes não são preenchidos por zero',()=>{
  for(const field of ['fixedCosts','usageCosts','extraordinaryCosts','fixedTaxes','titheRate','revenueTaxRate']){
    const input=baseInput();expect(Reflect.deleteProperty(input,field)).toBe(true);
    const common=intersectionCommonFailure(input);
    expect(common).toMatchObject({code:'calculation-unavailable',field,calculation:{status:'unavailable',code:'invalid-rational'}});
    if(common.calculation===null)throw Error('Esperado diagnóstico matemático');
    expect(common.reason).toBe(common.calculation.reason);
  }
});

it('distância zero suspende teto preservando margem e custos',()=>{
  const result=root({...baseInput(),totalDistance:r('0')});
  expect(result.value.assessment).toMatchObject({status:'unavailable',code:'dependency-unavailable',dependencies:['ceiling'],calculation:null});
  expect(result.margin).toMatchObject({status:'conditional',value:{operatingCost:r('340'),solution:{case:'minimum',minimumCreditedRevenue:r('6800','7')}}});
  const ceiling=result.ceiling;
  if(ceiling.status!=='unavailable')throw Error('Esperada inversa do teto indisponível');
  expect(ceiling.code).toBe('zero-distance');expect(ceiling.reason.trim().length).toBeGreaterThan(0);
  expect(ceiling.calculation).toBeNull();expect(ceiling).not.toHaveProperty('value');
  const forward=ceiling.costCeiling;
  if(forward===null||forward.status!=='conditional')throw Error('Esperado custo parcial preservado');
  expect(forward.value.maximumCostPerKilometer).toStrictEqual(r('5'));
  expect(forward.costPerKilometer.value.totalDistance).toStrictEqual(r('0'));
  expect(forward.costPerKilometer.projection.value.plannedTotalCost).toStrictEqual(r('340'));
  expect(forward.costPerKilometer.value.costPerKilometer).toMatchObject({status:'unavailable',code:'zero-distance'});
});


it("receita extra não altera referência comum Bzero", () => {
    const input=baseInput();
    expect(Reflect.set(input,'creditedRevenue',r('-1'))).toBe(true);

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
});

function intersectionFrozen(value:unknown):void {if(value!==null&&typeof value==='object'){expect(Object.isFrozen(value)).toBe(true);for(const child of Object.values(value))intersectionFrozen(child);}}
describe('linear-revenue-intersection snapshots',()=>{
it("snapshot limitado normaliza entradas sem congelá-las", () => {
      let lengthReads = 0;
  let digitReads = 0;
  const limits = {
    get maxInputLength() {
      lengthReads += 1;
      return lengthReads === 1 ? 256 : 0;
    },
    get maxDigits() {
      digitReads += 1;
      return digitReads === 1 ? 64 : 0;
    }
  };
  const distance=r('200','2'),fixedCost=r('600','2'),ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};

      const before=JSON.stringify(input);
  const result=calculateConditionalLinearRevenueIntersection(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);
  expect(result.commonInput.value.fixedCosts).toStrictEqual(r('300'));
  expect(result.commonInput.value.fixedCosts).not.toBe(fixedCost);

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
    const snapshot=JSON.stringify(result);intersectionFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const value of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(value)).toBe(false);
  distance.numerator='999';distance.denominator='1';fixedCost.numerator='999';ceiling.numerator='0';ceiling.denominator='1';input.contextId='mutated';model.reason='mutated';
  expect(JSON.stringify(result)).toBe(snapshot);expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it("snapshot ilimitado conserva mínimo e modelo", () => {
      let lengthReads = 0;
  let digitReads = 0;
  const limits = {
    get maxInputLength() {
      lengthReads += 1;
      return lengthReads === 1 ? 256 : 0;
    },
    get maxDigits() {
      digitReads += 1;
      return digitReads === 1 ? 64 : 0;
    }
  };
  const distance=r('200','2'),fixedCost=r('600','2'),ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"}}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};

      const before=JSON.stringify(input);
  const result=calculateConditionalLinearRevenueIntersection(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);
  expect(result.commonInput.value.fixedCosts).toStrictEqual(r('300'));
  expect(result.commonInput.value.fixedCosts).not.toBe(fixedCost);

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
    const snapshot=JSON.stringify(result);intersectionFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const value of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(value)).toBe(false);
  distance.numerator='999';distance.denominator='1';fixedCost.numerator='999';ceiling.numerator='0';ceiling.denominator='1';input.contextId='mutated';model.reason='mutated';
  expect(JSON.stringify(result)).toBe(snapshot);expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it("snapshot vazio conserva limites dos dois derivados", () => {
      let lengthReads = 0;
  let digitReads = 0;
  const limits = {
    get maxInputLength() {
      lengthReads += 1;
      return lengthReads === 1 ? 256 : 0;
    },
    get maxDigits() {
      digitReads += 1;
      return digitReads === 1 ? 64 : 0;
    }
  };
  const distance=r('200','2'),fixedCost=r('600','2'),ceiling=r('98','20');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{"requiredMarginPercent":{"numerator":"52","denominator":"1"},"maximumCostPerKilometer":{"numerator":"49","denominator":"10"}}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};

      const before=JSON.stringify(input);
  const result=calculateConditionalLinearRevenueIntersection(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);
  expect(result.commonInput.value.fixedCosts).toStrictEqual(r('300'));
  expect(result.commonInput.value.fixedCosts).not.toBe(fixedCost);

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
    const snapshot=JSON.stringify(result);intersectionFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const value of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(value)).toBe(false);
  distance.numerator='999';distance.denominator='1';fixedCost.numerator='999';ceiling.numerator='0';ceiling.denominator='1';input.contextId='mutated';model.reason='mutated';
  expect(JSON.stringify(result)).toBe(snapshot);expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it("snapshot unknown congela lista e diagnósticos parciais", () => {
      let lengthReads = 0;
  let digitReads = 0;
  const limits = {
    get maxInputLength() {
      lengthReads += 1;
      return lengthReads === 1 ? 256 : 0;
    },
    get maxDigits() {
      digitReads += 1;
      return digitReads === 1 ? 64 : 0;
    }
  };
  const distance=r('200','2'),fixedCost=r('600','2'),ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};
    expect(Reflect.deleteProperty(input,"requiredMarginPercent")).toBe(true);
    expect(Reflect.deleteProperty(input,"maximumCostPerKilometer")).toBe(true);
      const before=JSON.stringify(input);
  const result=calculateConditionalLinearRevenueIntersection(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);
  expect(result.commonInput.value.fixedCosts).toStrictEqual(r('300'));
  expect(result.commonInput.value.fixedCosts).not.toBe(fixedCost);

    expect(result.value.assessment).toMatchObject({
  "status": "unavailable",
  "code": "dependency-unavailable",
  "dependencies": [
    "margin",
    "ceiling"
  ],
  "calculation": null
});
    expect(result.margin).toMatchObject({"status":"unavailable","code":"invalid-target"});
    expect(result.ceiling).toMatchObject({"status":"unavailable","code":"invalid-ceiling"});
    for(const child of [result.margin,result.ceiling]) {
      if(child.status==='unavailable')expect(child.reason.trim().length).toBeGreaterThan(0);
    }
    if(result.value.assessment.status!=='unavailable')throw Error('Esperada dependência indisponível');
    expect(result.value.assessment.reason.trim().length).toBeGreaterThan(0);
    expect(result.value.assessment).not.toHaveProperty('value');
    const snapshot=JSON.stringify(result);intersectionFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const value of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(value)).toBe(false);
  distance.numerator='999';distance.denominator='1';fixedCost.numerator='999';ceiling.numerator='0';ceiling.denominator='1';input.contextId='mutated';model.reason='mutated';
  expect(JSON.stringify(result)).toBe(snapshot);expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});
it('captura uma vez a base comum antes dos dois derivados',()=>{
  const input=baseInput(),counts:Record<string,number>={};
  const raw={fixedCosts:r('600','2'),usageCosts:r('80','2'),extraordinaryCosts:r('0','2'),fixedTaxes:r('0','2'),titheRate:r('2','20'),revenueTaxRate:r('2','40')};
  for(const [field,value] of Object.entries(raw)){
    counts[field]=0;
    Object.defineProperty(input,field,{enumerable:true,configurable:true,get(){counts[field]+=1;return counts[field]===1?value:r('-1');}});
  }
  let contextReads=0,periodReads=0,modelReads=0,kindReads=0,reasonReads=0;
  const model={...baseInput().model};
  Object.defineProperty(model,'kind',{enumerable:true,configurable:true,get(){kindReads+=1;return kindReads===1?'fixed-usage-linear':'other';}});
  Object.defineProperty(model,'reason',{enumerable:true,configurable:true,get(){reasonReads+=1;return reasonReads===1?' declaração comum ':' ';}});
  Object.defineProperty(input,'contextId',{enumerable:true,configurable:true,get(){contextReads+=1;return contextReads===1?'shared-input':' ';}});
  Object.defineProperty(input,'period',{enumerable:true,configurable:true,get(){periodReads+=1;return periodReads===1?'week':'hour';}});
  Object.defineProperty(input,'model',{enumerable:true,configurable:true,get(){modelReads+=1;return modelReads===1?model:null;}});
  const result=calculateConditionalLinearRevenueIntersection(input,policy);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.contextId).toBe('shared-input');expect(result.period).toBe('week');
  expect(result.model).toStrictEqual({kind:'fixed-usage-linear',reason:' declaração comum '});
  expect(Object.is(result.model,model)).toBe(false);
  expect(result.commonInput.value).toMatchObject({contextId:'shared-input',period:'week',creditedRevenue:r('0'),fixedCosts:r('300'),usageCosts:r('40'),extraordinaryCosts:r('0'),fixedTaxes:r('0'),titheRate:r('1','10'),revenueTaxRate:r('1','20')});
  expect(result.margin).toMatchObject({status:'conditional',contextId:'shared-input',period:'week',value:{operatingCost:r('340'),remainingRevenueFactor:r('17','20'),solution:{case:'minimum',minimumCreditedRevenue:r('6800','7')}}});
  expect(result.ceiling).toMatchObject({status:'conditional',contextId:'shared-input',period:'week',value:{operatingCost:r('340'),revenueCostFactor:r('3','20'),solution:{case:'maximum',maximumCreditedRevenue:r('3200','3')}}});
  expect(result.value.assessment).toMatchObject({status:'ready',value:{case:'bounded',maximumCreditedRevenue:r('3200','3')}});
  for(const count of Object.values(counts))expect(count).toBe(1);
  for(const count of [contextReads,periodReads,modelReads,kindReads,reasonReads])expect(count).toBe(1);
  const snapshot=JSON.stringify(result);intersectionFrozen(result);
  for(const value of [input,model,...Object.values(raw)])expect(Object.isFrozen(value)).toBe(false);
  for(const value of Object.values(raw)){value.numerator='999';value.denominator='1';}
  expect(Reflect.set(input,'requiredMarginPercent',r('0'))).toBe(true);
  expect(JSON.stringify(result)).toBe(snapshot);
});

it('falha comum congelada não congela entrada nem modelo do chamador',()=>{
  const fixedCost=r('1','0'),input={...baseInput(),fixedCosts:fixedCost};
  const before=JSON.stringify(input),result=calculateConditionalLinearRevenueIntersection(input,policy);
  if(result.status!=='unavailable')throw Error('Esperada falha comum');
  expect(result.code).toBe('common-input-unavailable');expect(result.margin).toBeNull();expect(result.ceiling).toBeNull();
  const common=result.commonInput;
  if(common===null||common.status!=='unavailable'||common.calculation===null)throw Error('Esperado diagnóstico matemático');
  expect(common).toMatchObject({code:'calculation-unavailable',field:'fixedCosts',calculation:{code:'invalid-rational'}});
  expect(result.calculation).toBe(common.calculation);expect(result.reason).toBe(common.reason);
  expect(result.reason).toBe(common.calculation.reason);expect(result).not.toHaveProperty('value');
  const snapshot=JSON.stringify(result);intersectionFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const value of [input,input.model,fixedCost])expect(Object.isFrozen(value)).toBe(false);
  fixedCost.denominator='1';input.contextId='mutated';expect(Reflect.set(input.model,'reason','mutated')).toBe(true);
  expect(JSON.stringify(result)).toBe(snapshot);
});

});

describe('linear-revenue-intersection recursos',()=>{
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

it('produto TK indisponível conserva margem sem inventar interseção vazia',()=>{
  // TK=10*10^63=10^64:65dígitos,excede cap10^64-1;A340/margem permanecem conhecidos.
  const result=root({...baseInput(),totalDistance:r('1'+'0'.repeat(63)),maximumCostPerKilometer:r('10')});
  expect(result.margin).toMatchObject({status:'conditional',value:{operatingCost:r('340'),solution:{case:'minimum',minimumCreditedRevenue:r('6800','7')}}});
  expect(result.value.assessment).toMatchObject({status:'unavailable',code:'dependency-unavailable',dependencies:['ceiling'],calculation:null});
  const ceiling=result.ceiling;
  if(ceiling.status!=='unavailable'||ceiling.calculation===null)throw Error('Esperada falha técnica no teto');
  expect(ceiling.code).toBe('calculation-unavailable');expect(ceiling.calculation.code).toBe('resource-budget');expect(ceiling.reason).toBe(ceiling.calculation.reason);
  const forward=ceiling.costCeiling;
  if(forward===null||forward.status!=='conditional')throw Error('Esperado custo parcial preservado');
  expect(forward.value.maximumCostPerKilometer).toStrictEqual(r('10'));expect(forward.costPerKilometer.value.totalDistance).toStrictEqual(r('1'+'0'.repeat(63)));
  expect(forward.costPerKilometer.projection.value.operatingCost).toStrictEqual(r('340'));
  intersectionFrozen(result);
});

it('divisão da margem indisponível conserva teto independente da receita',()=>{
  // A=K=10^62,p0,L99,H1/100,T1;TK=A e teto vale para todo B;A/H=10^64 não cabe.
  const large=r('1'+'0'.repeat(62));
  const result=root({...baseInput(),fixedCosts:large,usageCosts:r('0'),titheRate:r('0'),revenueTaxRate:r('0'),requiredMarginPercent:r('99'),totalDistance:large,maximumCostPerKilometer:r('1')});
  expect(result.ceiling).toMatchObject({status:'conditional',value:{operatingCost:large,revenueCostFactor:r('0'),signedCostCapacity:r('0'),solution:{case:'all-nonnegative',maximumCreditedRevenue:null,maximumAttained:false}}});
  expect(result.value.assessment).toMatchObject({status:'unavailable',code:'dependency-unavailable',dependencies:['margin'],calculation:null});
  const margin=result.margin;
  if(margin.status!=='unavailable'||margin.calculation===null)throw Error('Esperada falha técnica na margem');
  expect(margin.code).toBe('calculation-unavailable');expect(margin.calculation.code).toBe('resource-budget');expect(margin.reason).toBe(margin.calculation.reason);
  const target=margin.marginTarget;
  if(target===null||target.status!=='conditional')throw Error('Esperada meta parcial preservada');
  expect(target.value.requiredMarginRatio).toStrictEqual(r('99','100'));
  expect(target.projection.value.operatingCost).toStrictEqual(large);
  intersectionFrozen(result);
});

it('recurso insuficiente na entrada comum preserva diagnóstico sem executar derivados',()=>{
  const result=calculateConditionalLinearRevenueIntersection({...baseInput(),fixedCosts:r('1'.repeat(65))},policy);
  if(result.status!=='unavailable')throw Error('Esperada falha comum');
  expect(result.code).toBe('common-input-unavailable');expect(result.margin).toBeNull();expect(result.ceiling).toBeNull();expect(result).not.toHaveProperty('value');
  const common=result.commonInput;
  if(common===null||common.status!=='unavailable'||common.calculation===null)throw Error('Esperado diagnóstico comum');
  expect(common).toMatchObject({code:'calculation-unavailable',field:'fixedCosts',calculation:{code:'resource-budget'}});
  expect(result.calculation).toBe(common.calculation);expect(result.reason).toBe(common.reason);expect(common.reason).toBe(common.calculation.reason);
  intersectionFrozen(result);
});

});
