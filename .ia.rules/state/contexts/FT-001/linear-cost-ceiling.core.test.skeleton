import {calculateFinancialCostCeiling} from './financial-cost-ceiling';
import { describe, it, expect } from 'vitest';
import { calculateConditionalLinearCostCeiling } from './linear-cost-ceiling';
import type { LinearCostCeilingInput } from './linear-cost-ceiling';

const policy = { maxInputLength: 256, maxDigits: 64 };

function r(numerator: string, denominator = '1') {
  return { numerator, denominator };
}

function baseInput(): LinearCostCeilingInput {
  return {
    kind: 'projection',
    contextId: 'synthetic-linear-cost-ceiling',
    period: 'month',
    fixedCosts: r('300'),
    usageCosts: r('40'),
    extraordinaryCosts: r('0'),
    fixedTaxes: r('0'),
    titheRate: r('1', '10'),
    revenueTaxRate: r('1', '20'),
    totalDistance:r('100'),
    maximumCostPerKilometer:r('5'),
    model: { kind: 'fixed-usage-linear', reason: 'uso fixo declarado' }
  };
}

function root(input: LinearCostCeilingInput) {
  const result = calculateConditionalLinearCostCeiling(input, policy);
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
  expect(result.revenueDomain).toBe('nonnegative');
  return result;
}

describe('linear-cost-ceiling',()=>{
  // Expectativas literais independentes: catálogo RCF8.4;B>=0,K>0,D=TK-A,p=q+tau.
it("limite positivo do teto com todas incidências", () => {
    const result = root({...baseInput(),...{}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "5",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "3",
    "denominator": "20"
  },
  "maximumPlannedTotalCost": {
    "numerator": "500",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "160",
    "denominator": "1"
  },
  "solution": {
    "case": "maximum",
    "maximumCreditedRevenue": {
      "numerator": "3200",
      "denominator": "3"
    },
    "maximumAttained": true
  }
});
  });

it("igualdade do teto com limite exato de mil", () => {
    const result = root({...baseInput(),...{"maximumCostPerKilometer":{"numerator":"49","denominator":"10"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "49",
    "denominator": "10"
  },
  "revenueCostFactor": {
    "numerator": "3",
    "denominator": "20"
  },
  "maximumPlannedTotalCost": {
    "numerator": "490",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "150",
    "denominator": "1"
  },
  "solution": {
    "case": "maximum",
    "maximumCreditedRevenue": {
      "numerator": "1000",
      "denominator": "1"
    },
    "maximumAttained": true
  }
});
  });

it("teto zero e A zero permitem máximo zero atingido", () => {
    const result = root({...baseInput(),...{"fixedCosts":{"numerator":"0","denominator":"1"},"usageCosts":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"0","denominator":"1"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "0",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "0",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "3",
    "denominator": "20"
  },
  "maximumPlannedTotalCost": {
    "numerator": "0",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "0",
    "denominator": "1"
  },
  "solution": {
    "case": "maximum",
    "maximumCreditedRevenue": {
      "numerator": "0",
      "denominator": "1"
    },
    "maximumAttained": true
  }
});
  });

it("incidência zero com capacidade positiva não limita receita", () => {
    const result = root({...baseInput(),...{"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "5",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "0",
    "denominator": "1"
  },
  "maximumPlannedTotalCost": {
    "numerator": "500",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "160",
    "denominator": "1"
  },
  "solution": {
    "case": "all-nonnegative",
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
  });

it("incidência zero com capacidade zero não limita receita", () => {
    const result = root({...baseInput(),...{"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"17","denominator":"5"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "17",
    "denominator": "5"
  },
  "revenueCostFactor": {
    "numerator": "0",
    "denominator": "1"
  },
  "maximumPlannedTotalCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "0",
    "denominator": "1"
  },
  "solution": {
    "case": "all-nonnegative",
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
  });

it("incidência zero com capacidade negativa não tem solução", () => {
    const result = root({...baseInput(),...{"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"3","denominator":"1"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "3",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "0",
    "denominator": "1"
  },
  "maximumPlannedTotalCost": {
    "numerator": "300",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "-40",
    "denominator": "1"
  },
  "solution": {
    "case": "none",
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
  });

it("incidência positiva com capacidade negativa não tem solução", () => {
    const result = root({...baseInput(),...{"maximumCostPerKilometer":{"numerator":"3","denominator":"1"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "3",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "3",
    "denominator": "20"
  },
  "maximumPlannedTotalCost": {
    "numerator": "300",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "-40",
    "denominator": "1"
  },
  "solution": {
    "case": "none",
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
  });

it("G negativo não bloqueia o limite do teto", () => {
    const result = root({...baseInput(),...{"titheRate":{"numerator":"1","denominator":"1"},"revenueTaxRate":{"numerator":"1","denominator":"10"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "5",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "11",
    "denominator": "10"
  },
  "maximumPlannedTotalCost": {
    "numerator": "500",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "160",
    "denominator": "1"
  },
  "solution": {
    "case": "maximum",
    "maximumCreditedRevenue": {
      "numerator": "1600",
      "denominator": "11"
    },
    "maximumAttained": true
  }
});
  });

it("A p e teto zero permitem toda receita não negativa", () => {
    const result = root({...baseInput(),...{"fixedCosts":{"numerator":"0","denominator":"1"},"usageCosts":{"numerator":"0","denominator":"1"},"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"},"maximumCostPerKilometer":{"numerator":"0","denominator":"1"}}});
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "0",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "100",
    "denominator": "1"
  },
  "maximumCostPerKilometer": {
    "numerator": "0",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "0",
    "denominator": "1"
  },
  "maximumPlannedTotalCost": {
    "numerator": "0",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "0",
    "denominator": "1"
  },
  "solution": {
    "case": "all-nonnegative",
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
  });

it("razão custo por km indisponível não impede inversa independente", () => {
    const input={...baseInput(),...{"totalDistance":{"numerator":"1","denominator":"1111111111111111111111111111111111111111111111111111111111111111"},"maximumCostPerKilometer":{"numerator":"0","denominator":"1"}}};
    const forward=calculateFinancialCostCeiling({...input,creditedRevenue:r('0')},policy);
    if(forward.status!=='conditional')throw Error(forward.reason);
    const metric=forward.costPerKilometer.value.costPerKilometer;
    if(metric.status!=='unavailable'||metric.code!=='calculation-unavailable')throw Error('Esperada métrica indisponível tecnicamente');
    expect(metric.calculation.code).toBe('resource-budget');
    expect(forward.value.assessment).toMatchObject({status:'unavailable',code:'cost-per-kilometer-unavailable'});
    const result = root(input);
    expect(result.value).toStrictEqual({
  "operatingCost": {
    "numerator": "340",
    "denominator": "1"
  },
  "totalDistance": {
    "numerator": "1",
    "denominator": "1111111111111111111111111111111111111111111111111111111111111111"
  },
  "maximumCostPerKilometer": {
    "numerator": "0",
    "denominator": "1"
  },
  "revenueCostFactor": {
    "numerator": "3",
    "denominator": "20"
  },
  "maximumPlannedTotalCost": {
    "numerator": "0",
    "denominator": "1"
  },
  "signedCostCapacity": {
    "numerator": "-340",
    "denominator": "1"
  },
  "solution": {
    "case": "none",
    "maximumCreditedRevenue": null,
    "maximumAttained": false
  }
});
  });
});
