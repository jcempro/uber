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
});
