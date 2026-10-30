import { describe, it, expect } from 'vitest';
import { calculateFinancialCostCeiling } from './financial-cost-ceiling';
import type { FinancialCostCeilingInput, FinancialCostCeilingAssessment } from './financial-cost-ceiling';
const policy = { maxInputLength: 256, maxDigits: 64 };
function r(numerator: string, denominator = '1') { return {numerator,denominator}; }
function baseInput(): FinancialCostCeilingInput {
  return {kind:'projection',contextId:'synthetic-cost-ceiling',period:'month',creditedRevenue:r('1000'),fixedCosts:r('300'),usageCosts:r('40'),extraordinaryCosts:r('0'),fixedTaxes:r('0'),titheRate:r('1','10'),revenueTaxRate:r('1','20'),totalDistance:r('100'),maximumCostPerKilometer:r('5')};
}
function root(input: FinancialCostCeilingInput) {
  const result = calculateFinancialCostCeiling(input,policy);
  if (result.status !== 'conditional') throw Error(result.reason);
  expect(result.kind).toBe('projection');
  expect(result.contextId).toBe(input.contextId);
  expect(result.period).toBe(input.period);
  expect(result.financialAssessment).toBe('not-evaluated');
  expect(result.costCoverage).toBe('not-evaluated');
  expect(result.taxAssessment).toBe('not-evaluated');
  expect(result.costBasis).toBe('planned-total-cost');
  expect(result.distanceBasis).toBe('total-distance');
  expect(result.costPerKilometer.status).toBe('conditional');
  expect(result.costPerKilometer.projection.status).toBe('ready');
  expect(result.costPerKilometer.projection.financialAssessment).toBe('not-evaluated');
  return result;
}
function readyAssessment(result: FinancialCostCeilingAssessment) {
  if (result.status !== 'ready') throw Error(result.reason);
  return result;
}
describe('financial-cost-ceiling',()=>{
  // RCF8.4: C=300+40+100+50=490;K100;C/K49/10;T explícito sem conversão percentual.
  const rows = [
    {ceiling:r('5'),slack:r('1','10'),reaches:true},
    {ceiling:r('24','5'),slack:r('-1','10'),reaches:false},
    {ceiling:r('49','10'),slack:r('0'),reaches:true},
    {ceiling:r('0'),slack:r('-49','10'),reaches:false},
  ];
  for (const row of rows) {
    it('compara teto '+row.ceiling.numerator+'/'+row.ceiling.denominator,()=>{
      const result = root({ ...baseInput(), maximumCostPerKilometer:row.ceiling });
      expect(result.costPerKilometer.projection.value.operatingCost).toEqual(r('340'));
      expect(result.costPerKilometer.projection.value.plannedTotalCost).toEqual(r('490'));
      expect(result.costPerKilometer.projection.value.netProfit).toEqual(r('510'));
      expect(result.costPerKilometer.projection.value.remainingRevenueFactor).toEqual(r('17','20'));
      expect(result.costPerKilometer.projection.value.margin).toEqual({status:'ready',value:r('51','100')});
      const assessment = readyAssessment(result.value.assessment);
      expect(result.value.maximumCostPerKilometer).toEqual(row.ceiling);
      expect(result.costPerKilometer.value.costPerKilometer).toEqual({status:'ready',value:r('49','10')});
      expect(assessment.signedCostPerKilometerSlack).toEqual(row.slack);
      expect(assessment.respectsModeledCeiling).toBe(row.reaches);
    });
  }

it('Kzero mantém custo completo e suspende somente custo por km',()=>{
    // RCF8.2 literal: Coper=F+V+E+Tfix; LLF=B-qB-tauB-Coper.
    // Fixture: 100+200+30+10=340;1000-100-50-340=510;margem51%.
    const result=root({...baseInput(),totalDistance:r('0'),creditedRevenue:r('1000'),fixedCosts:r('100'),usageCosts:r('200'),extraordinaryCosts:r('30'),fixedTaxes:r('10'),revenueTaxRate:r('1','20')});
    expect(result.costPerKilometer.projection).toMatchObject({status:'ready',kind:'projection',contextId:'synthetic-cost-ceiling',period:'month',financialAssessment:'not-evaluated',value:{operatingCost:r('340'),tithe:r('100'),receiptTax:r('50'),plannedTotalCost:r('490'),netProfit:r('510'),remainingRevenueFactor:r('17','20'),margin:{status:'ready',value:r('51','100')}}});
    expect(result.costPerKilometer.value.totalDistance).toEqual(r('0'));
    const metric=result.costPerKilometer.value.costPerKilometer;
    if(metric.status!=='unavailable')throw Error('Esperado custo/km indefinido');
    expect(metric.code).toBe('zero-distance');
    expect(metric.reason).not.toBe('');
    expect(metric.calculation).toBeNull();
    expect(metric).not.toHaveProperty('value');
    const assessment=result.value.assessment;
    if(assessment.status!=='unavailable'||assessment.code!=='cost-per-kilometer-unavailable')throw Error('Esperada dependência indisponível');
    expect(assessment.metric).toBe(metric);
    expect(assessment.reason).toBe(metric.reason);
    expect(assessment.signedCostPerKilometerSlack).toBeNull();
    expect(assessment).not.toHaveProperty('respectsModeledCeiling');
    expect(result.value.maximumCostPerKilometer).toEqual(r('5'));
  });

it('receita e custos zero não tornam custo por km definido com Kzero',()=>{
    const result=root({...baseInput(),creditedRevenue:r('0'),fixedCosts:r('0'),usageCosts:r('0'),extraordinaryCosts:r('0'),fixedTaxes:r('0'),totalDistance:r('0')});
    expect(result.costPerKilometer.projection).toMatchObject({status:'ready',value:{operatingCost:r('0'),tithe:r('0'),receiptTax:r('0'),netProfit:r('0'),plannedTotalCost:r('0'),margin:{status:'unavailable',code:'zero-revenue'}}});
    expect(result.costPerKilometer.value.totalDistance).toEqual(r('0'));
    const metric=result.costPerKilometer.value.costPerKilometer;
    if(metric.status!=='unavailable')throw Error('Esperado custo/km indefinido');
    expect(metric.code).toBe('zero-distance');
    expect(metric.reason).not.toBe('');
    expect(metric.calculation).toBeNull();
    expect(metric).not.toHaveProperty('value');
    const assessment=result.value.assessment;
    if(assessment.status!=='unavailable'||assessment.code!=='cost-per-kilometer-unavailable')throw Error('Esperada dependência indisponível');
    expect(assessment.metric).toBe(metric);
    expect(assessment.reason).toBe(metric.reason);
    expect(assessment.signedCostPerKilometerSlack).toBeNull();
    expect(assessment).not.toHaveProperty('respectsModeledCeiling');
    expect(result.value.maximumCostPerKilometer).toEqual(r('5'));
  });

it('rejeita teto negativo mantendo custo por km', () => {
  const result = calculateFinancialCostCeiling({ ...baseInput(), maximumCostPerKilometer: r('-1') }, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('invalid-ceiling');
  expect(result.reason).toContain('maximumCostPerKilometer');
  expect(result.reason).not.toBe('');
  expect(result.calculation).toBeNull();
  expect(result).not.toHaveProperty('value');
  const cost=result.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('49','10')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
});

it('rejeita racional do teto inválido preservando custo e diagnóstico', () => {
  const result = calculateFinancialCostCeiling({ ...baseInput(), maximumCostPerKilometer: r('1', '0') }, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('invalid-ceiling');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('invalid-rational');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const cost=result.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('49','10')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
  expect(result).not.toHaveProperty('value');
});

it('teto ausente não se transforma em zero ou kRP', () => {
  const input = baseInput();
  expect(Reflect.deleteProperty(input, 'maximumCostPerKilometer')).toBe(true);
  expect(input).not.toHaveProperty('maximumCostPerKilometer');
  const result = calculateFinancialCostCeiling(input, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('invalid-ceiling');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('invalid-rational');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const cost=result.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('49','10')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
  expect(result).not.toHaveProperty('value');
});

it('limite técnico do teto não vira teto economicamente inválido', () => {
  const result = calculateFinancialCostCeiling({ ...baseInput(), maximumCostPerKilometer: r('1'.repeat(65)) }, policy);
  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('calculation-unavailable');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const cost=result.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('49','10')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
  expect(result).not.toHaveProperty('value');
});

it('orçamento técnico inválido precede avaliação financeira', () => {
  const result = calculateFinancialCostCeiling(
    {
      ...baseInput(),
      creditedRevenue: r('-1'),
      maximumCostPerKilometer: r('-1')
    },
    { ...policy, maxDigits: 0 }
  );

  if (result.status !== 'unavailable') {
    throw new Error('Esperado status unavailable');
  }

  expect(result.code).toBe('invalid-budget');
  expect(result.reason).not.toBe('');
  expect(result.costPerKilometer).toBeNull();
  expect(result.calculation).toBeNull();
  expect(result).not.toHaveProperty('value');
});

it('projeção inválida conserva a cadeia de diagnósticos do custo', () => {
  const result = calculateFinancialCostCeiling(
    {
      ...baseInput(),
      creditedRevenue: r('-1')
    },
    policy
  );

  if (result.status !== 'unavailable') {
    throw new Error('Esperado status unavailable');
  }

  expect(result.code).toBe('cost-per-kilometer-unavailable');
  expect(result.reason).not.toBe('');
  expect(result.costPerKilometer).not.toBeNull();
  expect(result.calculation).toBeNull();

  expect(result).not.toHaveProperty('value');
  const cost=result.costPerKilometer;
  if(cost===null||cost.status!=='unavailable')throw Error('Esperado custo indisponível');
  expect(cost.code).toBe('projection-unavailable');
  expect(cost.reason).toBe(result.reason);
  expect(cost.calculation).toBeNull();
  const projection=cost.projection;
  if (projection === null || projection.status !== 'unavailable') {
    throw new Error('Esperada projeção indisponível');
  }

  expect(projection.code).toBe('invalid-input');
  expect(projection.field).toBe('creditedRevenue');
  expect(projection.calculation).toBeNull();
  expect(projection.reason).toBe(result.reason);
  expect(projection).not.toHaveProperty('value');
});

it('falha técnica da divisão preserva projeção e distância válidas', () => {
  const result = root({ ...baseInput(), totalDistance:r('1','1'.repeat(64)) });
  expect(result.costPerKilometer.value.totalDistance).toEqual(r('1','1'.repeat(64)));
  const metric=result.costPerKilometer.value.costPerKilometer;
  if (metric.status !== 'unavailable') throw Error('Esperado metric unavailable');
  expect(metric.code).toBe('calculation-unavailable');
  const calculation = metric.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(metric.reason).toBe(calculation.reason);
  expect(metric.reason).not.toBe('');
  const projection = result.costPerKilometer.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
  expect(metric).not.toHaveProperty('value');
    const assessment=result.value.assessment;
    if(assessment.status!=='unavailable'||assessment.code!=='cost-per-kilometer-unavailable')throw Error('Esperada dependência indisponível');
    expect(assessment.metric).toBe(metric);
    expect(assessment.reason).toBe(metric.reason);
    expect(assessment.signedCostPerKilometerSlack).toBeNull();
    expect(assessment).not.toHaveProperty('respectsModeledCeiling');
    expect(result.value.maximumCostPerKilometer).toEqual(r('5'));
});

it('receita e custos zero permitem teto zero com distância positiva',()=>{
    const result=root({...baseInput(),creditedRevenue:r('0'),fixedCosts:r('0'),usageCosts:r('0'),extraordinaryCosts:r('0'),fixedTaxes:r('0'),totalDistance:r('100'),maximumCostPerKilometer:r('0')});
    expect(result.costPerKilometer.projection).toMatchObject({status:'ready',value:{operatingCost:r('0'),tithe:r('0'),receiptTax:r('0'),netProfit:r('0'),plannedTotalCost:r('0'),margin:{status:'unavailable',code:'zero-revenue'}}});
    expect(result.costPerKilometer.value.totalDistance).toEqual(r('100'));
    expect(result.costPerKilometer.value.costPerKilometer).toStrictEqual({status:'ready',value:r('0')});
    expect(result.value.maximumCostPerKilometer).toEqual(r('0'));
    expect(readyAssessment(result.value.assessment)).toStrictEqual({status:'ready',signedCostPerKilometerSlack:r('0'),respectsModeledCeiling:true});
  });
});

function ceilingFrozen(value:unknown):void {if(value!==null&&typeof value==='object'){expect(Object.isFrozen(value)).toBe(true);for(const child of Object.values(value))ceilingFrozen(child);}}
describe('financial-cost-ceiling snapshots',()=>{
it('snapshot pronto normaliza teto e captura política uma vez',()=>{
    // RCF8.2 literal: Coper=F+V+E+Tfix; LLF=B-qB-tauB-Coper.
    // Fixture: 100+200+30+10=340;1000-100-50-340=510;margem51%.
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
  const fixedCost=r('100');
  const ceiling=r('10','2');
  const input={...({...baseInput(),creditedRevenue:r('1000'),fixedCosts:r('100'),usageCosts:r('200'),extraordinaryCosts:r('30'),fixedTaxes:r('10'),revenueTaxRate:r('1','20')}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling};
  const before=JSON.stringify(input);
  const result=calculateFinancialCostCeiling(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.costPerKilometer.value.totalDistance).not.toBe(distance);
  expect(result.value.maximumCostPerKilometer).not.toBe(ceiling);

    expect(result.costPerKilometer.projection).toMatchObject({status:'ready',kind:'projection',contextId:'synthetic-cost-ceiling',period:'month',financialAssessment:'not-evaluated',value:{operatingCost:r('340'),tithe:r('100'),receiptTax:r('50'),plannedTotalCost:r('490'),netProfit:r('510'),remainingRevenueFactor:r('17','20'),margin:{status:'ready',value:r('51','100')}}});
    expect(result.costPerKilometer.value.totalDistance).toEqual(r('100'));
    expect(result.costPerKilometer.value.costPerKilometer).toStrictEqual({status:'ready',value:r('49','10')});
    expect(result.value.maximumCostPerKilometer).toEqual(r('5'));
    expect(readyAssessment(result.value.assessment)).toStrictEqual({status:'ready',signedCostPerKilometerSlack:r('1','10'),respectsModeledCeiling:true});
    const outputSnapshot=JSON.stringify(result);
  ceilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='0';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it('snapshot Kzero preserva teto conhecido e política',()=>{
    // RCF8.2 literal: Coper=F+V+E+Tfix; LLF=B-qB-tauB-Coper.
    // Fixture: 100+200+30+10=340;1000-100-50-340=510;margem51%.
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
  const fixedCost=r('100');
  const ceiling=r('10','2');
  const input={...({...baseInput(),totalDistance:r('0'),creditedRevenue:r('1000'),fixedCosts:r('100'),usageCosts:r('200'),extraordinaryCosts:r('30'),fixedTaxes:r('10'),revenueTaxRate:r('1','20')}),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling};
  const before=JSON.stringify(input);
  const result=calculateFinancialCostCeiling(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.costPerKilometer.value.totalDistance).not.toBe(distance);
  expect(result.value.maximumCostPerKilometer).not.toBe(ceiling);

    expect(result.costPerKilometer.projection).toMatchObject({status:'ready',kind:'projection',contextId:'synthetic-cost-ceiling',period:'month',financialAssessment:'not-evaluated',value:{operatingCost:r('340'),tithe:r('100'),receiptTax:r('50'),plannedTotalCost:r('490'),netProfit:r('510'),remainingRevenueFactor:r('17','20'),margin:{status:'ready',value:r('51','100')}}});
    expect(result.costPerKilometer.value.totalDistance).toEqual(r('0'));
    const metric=result.costPerKilometer.value.costPerKilometer;
    if(metric.status!=='unavailable')throw Error('Esperado custo/km indefinido');
    expect(metric.code).toBe('zero-distance');
    expect(metric.reason).not.toBe('');
    expect(metric.calculation).toBeNull();
    expect(metric).not.toHaveProperty('value');
    const assessment=result.value.assessment;
    if(assessment.status!=='unavailable'||assessment.code!=='cost-per-kilometer-unavailable')throw Error('Esperada dependência indisponível');
    expect(assessment.metric).toBe(metric);
    expect(assessment.reason).toBe(metric.reason);
    expect(assessment.signedCostPerKilometerSlack).toBeNull();
    expect(assessment).not.toHaveProperty('respectsModeledCeiling');
    expect(result.value.maximumCostPerKilometer).toEqual(r('5'));
    const outputSnapshot=JSON.stringify(result);
  ceilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='0';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it('snapshot falha técnica do teto preserva custo e entradas', () => {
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
  const distance=r('100');
  const fixedCost=r('300');
  const ceiling=r('1'.repeat(65));
  const input={...({ ...baseInput(), maximumCostPerKilometer: r('1'.repeat(65)) }),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling};
  const before=JSON.stringify(input);
  const result=calculateFinancialCostCeiling(input,limits);

  if (result.status !== 'unavailable') throw Error('Esperado unavailable');
  expect(result.code).toBe('calculation-unavailable');
  const calculation = result.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(result.reason).toBe(calculation.reason);
  expect(result.reason).not.toBe('');
  const cost=result.costPerKilometer;
  if(cost===null||cost.status!=='conditional')throw Error('Custo/km deveria permanecer calculável');
  expect(cost.value.costPerKilometer).toEqual({status:'ready',value:r('49','10')});
  const projection=cost.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
  expect(result).not.toHaveProperty('value');
  const outputSnapshot=JSON.stringify(result);
  ceilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='0';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});

it('snapshot falha da métrica conserva teto e política', () => {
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
  const distance=r('1','1'.repeat(64));
  const fixedCost=r('300');
  const ceiling=r('10','2');
  const input={...({ ...baseInput(), totalDistance:r('1','1'.repeat(64)) }),totalDistance:distance,fixedCosts:fixedCost,maximumCostPerKilometer:ceiling};
  const before=JSON.stringify(input);
  const result=calculateFinancialCostCeiling(input,limits);
  if(result.status!=='conditional')throw Error(result.reason);
  expect(result.costPerKilometer.value.totalDistance).not.toBe(distance);
  expect(result.value.maximumCostPerKilometer).not.toBe(ceiling);

  expect(result.costPerKilometer.value.totalDistance).toEqual(r('1','1'.repeat(64)));
  const metric=result.costPerKilometer.value.costPerKilometer;
  if (metric.status !== 'unavailable') throw Error('Esperado metric unavailable');
  expect(metric.code).toBe('calculation-unavailable');
  const calculation = metric.calculation;
  if (calculation === null) throw Error('Diagnóstico deveria existir');
  expect(calculation.status).toBe('unavailable');
  expect(calculation.code).toBe('resource-budget');
  expect(metric.reason).toBe(calculation.reason);
  expect(metric.reason).not.toBe('');
  const projection = result.costPerKilometer.projection;
  if (projection === null || projection.status !== 'ready') throw Error('Projeção deveria permanecer válida');
  expect(projection.value.netProfit).toEqual(r('510'));
  expect(projection.value.margin).toEqual({ status: 'ready', value: r('51', '100') });
  expect(metric).not.toHaveProperty('value');
    const assessment=result.value.assessment;
    if(assessment.status!=='unavailable'||assessment.code!=='cost-per-kilometer-unavailable')throw Error('Esperada dependência indisponível');
    expect(assessment.metric).toBe(metric);
    expect(assessment.reason).toBe(metric.reason);
    expect(assessment.signedCostPerKilometerSlack).toBeNull();
    expect(assessment).not.toHaveProperty('respectsModeledCeiling');
    expect(result.value.maximumCostPerKilometer).toEqual(r('5'));
  const outputSnapshot=JSON.stringify(result);
  ceilingFrozen(result);
  expect(JSON.stringify(input)).toBe(before);
  for(const item of [input,distance,fixedCost,ceiling,limits])expect(Object.isFrozen(item)).toBe(false);
  distance.numerator='0';distance.denominator='1';ceiling.numerator='0';ceiling.denominator='1';fixedCost.numerator='999';input.contextId='mutated';
  expect(JSON.stringify(result)).toBe(outputSnapshot);
  expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
});
});
