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

it('modelo inválido impede o cálculo da inversa',()=>{
    for(const model of [null,undefined,{kind:'outro',reason:'Declarado'},{kind:'fixed-usage-linear',reason:' '},{kind:'fixed-usage-linear',reason:12}]){
      const input=baseInput();
      expect(Reflect.set(input,'model',model)).toBe(true);
      const result=calculateConditionalLinearCostCeiling(input,policy);
      if(result.status!=='unavailable')throw Error('Esperado unavailable');
      expect(result).toMatchObject({status:'unavailable',code:'unsupported-model',costCeiling:null,calculation:null});
      expect(result.reason).not.toBe('');
      expect(result).not.toHaveProperty('value');
    }
  });

it('orçamento técnico inválido precede avaliação financeira', () => {
  const result = calculateConditionalLinearCostCeiling(
    {
      ...baseInput(),
      model: {kind:'fixed-usage-linear',reason:' '},
      maximumCostPerKilometer: r('-1')
    },
    { ...policy, maxDigits: 0 }
  );

  if (result.status !== 'unavailable') {
    throw new Error('Esperado status unavailable');
  }

  expect(result.code).toBe('invalid-budget');
  expect(result.reason).not.toBe('');
  expect(result.costCeiling).toBeNull();
  expect(result.calculation).toBeNull();
  expect(result).not.toHaveProperty('value');
});

it('rejeita teto negativo mantendo custo por km', () => {
  const result = calculateConditionalLinearCostCeiling({ ...baseInput(), maximumCostPerKilometer: r('-1') }, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('invalid-ceiling');
  expect(result.reason).toContain('maximumCostPerKilometer');
  expect(result.reason).not.toBe('');
  expect(result.calculation).toBeNull();
  expect(result).not.toHaveProperty('value');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='unavailable')throw Error('Esperado teto forward indisponível');
  expect(forward.code).toBe(result.code);
  expect(forward.reason).toBe(result.reason);
  expect(forward.calculation).toBe(result.calculation);
  const cost=forward.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('17','5')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('-340'));
  expect(projection.value.margin).toMatchObject({status:'unavailable',code:'zero-revenue',calculation:null});
});

it('rejeita racional do teto inválido preservando custo e diagnóstico', () => {
  const result = calculateConditionalLinearCostCeiling({ ...baseInput(), maximumCostPerKilometer: r('1', '0') }, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('invalid-ceiling');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('invalid-rational');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='unavailable')throw Error('Esperado teto forward indisponível');
  expect(forward.code).toBe(result.code);
  expect(forward.reason).toBe(result.reason);
  expect(forward.calculation).toBe(result.calculation);
  const cost=forward.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('17','5')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('-340'));
  expect(projection.value.margin).toMatchObject({status:'unavailable',code:'zero-revenue',calculation:null});
  expect(result).not.toHaveProperty('value');
});

it('teto ausente não se transforma em zero ou kRP', () => {
  const input = baseInput();
  expect(Reflect.deleteProperty(input, 'maximumCostPerKilometer')).toBe(true);
  expect(input).not.toHaveProperty('maximumCostPerKilometer');
  const result = calculateConditionalLinearCostCeiling(input, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('invalid-ceiling');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('invalid-rational');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='unavailable')throw Error('Esperado teto forward indisponível');
  expect(forward.code).toBe(result.code);
  expect(forward.reason).toBe(result.reason);
  expect(forward.calculation).toBe(result.calculation);
  const cost=forward.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('17','5')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('-340'));
  expect(projection.value.margin).toMatchObject({status:'unavailable',code:'zero-revenue',calculation:null});
  expect(result).not.toHaveProperty('value');
});

it('limite técnico do teto não vira teto economicamente inválido', () => {
  const result = calculateConditionalLinearCostCeiling({ ...baseInput(), maximumCostPerKilometer: r('1'.repeat(65)) }, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('calculation-unavailable');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='unavailable')throw Error('Esperado teto forward indisponível');
  expect(forward.code).toBe(result.code);
  expect(forward.reason).toBe(result.reason);
  expect(forward.calculation).toBe(result.calculation);
  const cost=forward.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('17','5')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('-340'));
  expect(projection.value.margin).toMatchObject({status:'unavailable',code:'zero-revenue',calculation:null});
  expect(result).not.toHaveProperty('value');
});

it('custo fixo inválido conserva a cadeia de diagnósticos da inversa', () => {
  const result = calculateConditionalLinearCostCeiling(
    {
      ...baseInput(),
      fixedCosts: r('-1')
    },
    policy
  );

  if (result.status !== 'unavailable') {
    throw new Error('Esperado status unavailable');
  }

  expect(result.code).toBe('cost-per-kilometer-unavailable');
  expect(result.reason).not.toBe('');
  expect(result.costCeiling).not.toBeNull();
  expect(result.calculation).toBeNull();

  expect(result).not.toHaveProperty('value');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='unavailable')throw Error('Esperado teto forward indisponível');
  expect(forward.code).toBe(result.code);
  expect(forward.reason).toBe(result.reason);
  expect(forward.calculation).toBe(result.calculation);
  const cost=forward.costPerKilometer;
  if(cost===null||cost.status!=='unavailable')throw Error('Esperado custo indisponível');
  expect(cost.code).toBe('projection-unavailable');
  expect(cost.reason).toBe(result.reason);
  expect(cost.calculation).toBeNull();
  const projection=cost.projection;
  if (projection === null || projection.status !== 'unavailable') {
    throw new Error('Esperada projeção indisponível');
  }

  expect(projection.code).toBe('invalid-input');
  expect(projection.field).toBe('fixedCosts');
  expect(projection.calculation).toBeNull();
  expect(projection.reason).toBe(result.reason);
  expect(projection).not.toHaveProperty('value');
});

it('distância zero impede a inversa preservando teto e fixos',()=>{
  const result=calculateConditionalLinearCostCeiling({...baseInput(),totalDistance:r('0')},policy);
  if(result.status!=='unavailable')throw Error('Esperada inversa indisponível');
  expect(result.code).toBe('zero-distance');expect(result.reason).not.toBe('');expect(result.calculation).toBeNull();expect(result).not.toHaveProperty('value');
  const forward=result.costCeiling;if(forward===null||forward.status!=='conditional')throw Error('Esperado teto condicional');
  expect(forward.value.maximumCostPerKilometer).toEqual(r('5'));expect(forward.costPerKilometer.value.totalDistance).toEqual(r('0'));expect(forward.costPerKilometer.projection.value.plannedTotalCost).toEqual(r('340'));
  expect(forward.costPerKilometer.value.costPerKilometer).toMatchObject({status:'unavailable',code:'zero-distance'});expect(forward.value.assessment).toMatchObject({status:'unavailable',code:'cost-per-kilometer-unavailable'});
});

it("receita extra não altera referência Bzero da inversa", () => {
    const input=baseInput();
    expect(Reflect.set(input,'creditedRevenue',r('-1'))).toBe(true);
    const result=root(input);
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

it('limite técnico do produto TK mantém child calculável', () => {
  const result = calculateConditionalLinearCostCeiling({...baseInput(),totalDistance:r('1'+'0'.repeat(63)),maximumCostPerKilometer:r('10')},policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('calculation-unavailable');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='conditional')throw Error('Esperado child calculável');
  expect(forward.value.maximumCostPerKilometer).toEqual(r('10'));
  expect(forward.costPerKilometer.value.totalDistance).toEqual(r('1'+'0'.repeat(63)));
  expect(forward.costPerKilometer.projection.value.operatingCost).toEqual(r('340'));
  expect(forward.costPerKilometer.value.costPerKilometer.status).toBe('ready');
  expect(forward.value.assessment.status).toBe('ready');
  expect(result).not.toHaveProperty('value');
});

it('limite técnico da divisão Dp não vira ausência de solução', () => {
  const result = calculateConditionalLinearCostCeiling({...baseInput(),titheRate:r('0'),revenueTaxRate:r('1','1'.repeat(64))},policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('calculation-unavailable');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='conditional')throw Error('Esperado child calculável');
  expect(forward.value.maximumCostPerKilometer).toEqual(r('5'));
  expect(forward.costPerKilometer.value.totalDistance).toEqual(r('100'));
  expect(forward.costPerKilometer.projection.value.operatingCost).toEqual(r('340'));
  expect(forward.costPerKilometer.value.costPerKilometer.status).toBe('ready');
  expect(forward.value.assessment.status).toBe('ready');
  expect(result).not.toHaveProperty('value');
});
});

function linearCeilingFrozen(value:unknown):void {if(value!==null&&typeof value==='object'){expect(Object.isFrozen(value)).toBe(true);for(const child of Object.values(value))linearCeilingFrozen(child);}}
describe('linear-cost-ceiling snapshots',()=>{
it("snapshot máximo captura política e normaliza teto", () => {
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
  const distance=r('200','2');
  const fixedCost=r('300');
  const ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};
  const before=JSON.stringify(input);
  const result=calculateConditionalLinearCostCeiling(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.value.totalDistance).not.toBe(distance);
  expect(result.value.maximumCostPerKilometer).not.toBe(ceiling);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);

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
    const outputSnapshot=JSON.stringify(result);
  linearCeilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='999';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';expect(Reflect.set(model,'reason','mutated')).toBe(true);
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it("snapshot sem limite superior preserva modelo e entradas", () => {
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
  const distance=r('200','2');
  const fixedCost=r('300');
  const ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{"titheRate":{"numerator":"0","denominator":"1"},"revenueTaxRate":{"numerator":"0","denominator":"1"}}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};
  const before=JSON.stringify(input);
  const result=calculateConditionalLinearCostCeiling(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.value.totalDistance).not.toBe(distance);
  expect(result.value.maximumCostPerKilometer).not.toBe(ceiling);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);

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
    const outputSnapshot=JSON.stringify(result);
  linearCeilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='999';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';expect(Reflect.set(model,'reason','mutated')).toBe(true);
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it("snapshot sem solução não congela entradas", () => {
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
  const distance=r('200','2');
  const fixedCost=r('300');
  const ceiling=r('6','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),...{"maximumCostPerKilometer":{"numerator":"3","denominator":"1"}}}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};
  const before=JSON.stringify(input);
  const result=calculateConditionalLinearCostCeiling(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.value.totalDistance).not.toBe(distance);
  expect(result.value.maximumCostPerKilometer).not.toBe(ceiling);
  expect(result.model).toStrictEqual(model);expect(result.model).not.toBe(model);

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
    const outputSnapshot=JSON.stringify(result);
  linearCeilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='999';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';expect(Reflect.set(model,'reason','mutated')).toBe(true);
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it('snapshot Kzero preserva diagnóstico e política',()=>{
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
  const distance=r('0');
  const fixedCost=r('300');
  const ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),totalDistance:r('0')}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};
  const before=JSON.stringify(input);
  const result=calculateConditionalLinearCostCeiling(input,limits);

  if(result.status!=='unavailable')throw Error('Esperada inversa indisponível');
  expect(result.code).toBe('zero-distance');expect(result.reason).not.toBe('');expect(result.calculation).toBeNull();expect(result).not.toHaveProperty('value');
  const forward=result.costCeiling;if(forward===null||forward.status!=='conditional')throw Error('Esperado teto condicional');
  expect(forward.value.maximumCostPerKilometer).toEqual(r('5'));expect(forward.costPerKilometer.value.totalDistance).toEqual(r('0'));expect(forward.costPerKilometer.projection.value.plannedTotalCost).toEqual(r('340'));
  expect(forward.costPerKilometer.value.costPerKilometer).toMatchObject({status:'unavailable',code:'zero-distance'});expect(forward.value.assessment).toMatchObject({status:'unavailable',code:'cost-per-kilometer-unavailable'});
  const outputSnapshot=JSON.stringify(result);
  linearCeilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='999';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';expect(Reflect.set(model,'reason','mutated')).toBe(true);
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it('snapshot recurso da divisão mantém child e política', () => {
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
  const distance=r('200','2');
  const fixedCost=r('300');
  const ceiling=r('10','2');
  const model={...baseInput().model,reason:' uso fixo declarado '};
  const input={...({...baseInput(),titheRate:r('0'),revenueTaxRate:r('1','1'.repeat(64))}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling,model};
  const before=JSON.stringify(input);
  const result=calculateConditionalLinearCostCeiling(input,limits);

  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('calculation-unavailable');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const forward=result.costCeiling;
  if(forward===null||forward.status!=='conditional')throw Error('Esperado child calculável');
  expect(forward.value.maximumCostPerKilometer).toEqual(r('5'));
  expect(forward.costPerKilometer.value.totalDistance).toEqual(r('100'));
  expect(forward.costPerKilometer.projection.value.operatingCost).toEqual(r('340'));
  expect(forward.costPerKilometer.value.costPerKilometer.status).toBe('ready');
  expect(forward.value.assessment.status).toBe('ready');
  expect(result).not.toHaveProperty('value');
  const outputSnapshot=JSON.stringify(result);
  linearCeilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,model,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='999';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';expect(Reflect.set(model,'reason','mutated')).toBe(true);
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});
});
