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
});
