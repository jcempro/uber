/** MPL-2.0; RCF8.4; FT-003.43.3. Inversa condicional C=A+pB<=TK;B>=0,K>0. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import type {BudgetPeriod} from './model';
import {calculateFinancialCostCeiling,type FinancialCostCeilingInput,type FinancialCostCeilingResult} from './financial-cost-ceiling';
import {calculateExactProduct,type ExactProductFailure} from './exact-product';
import {calculateExactSum,type ExactSumFailure} from './exact-sum';
import {compareExactRationals,type ExactComparisonFailure} from './exact-compare';
export interface LinearCostCeilingInput extends Omit<FinancialCostCeilingInput,'creditedRevenue'> {readonly model:{readonly kind:'fixed-usage-linear';readonly reason:string}}
export type LinearCostCeilingSolution=
 |{readonly case:'maximum';readonly maximumCreditedRevenue:ExactRational;readonly maximumAttained:true}
 |{readonly case:'all-nonnegative';readonly maximumCreditedRevenue:null;readonly maximumAttained:false}
 |{readonly case:'none';readonly maximumCreditedRevenue:null;readonly maximumAttained:false};
type LinearCostCeilingFailure={readonly status:'unavailable';readonly code:'invalid-budget'|'unsupported-model'|'cost-per-kilometer-unavailable'|'invalid-ceiling'|'zero-distance'|'calculation-unavailable';readonly reason:string;readonly costCeiling:FinancialCostCeilingResult|null;readonly calculation:ExactProductFailure|ExactSumFailure|ExactComparisonFailure|null};
export type LinearCostCeilingResult=
 |{readonly status:'conditional';readonly kind:'projection';readonly contextId:string;readonly period:BudgetPeriod;readonly model:LinearCostCeilingInput['model'];readonly financialAssessment:'not-evaluated';readonly costCoverage:'not-evaluated';readonly taxAssessment:'not-evaluated';readonly revenueDomain:'nonnegative';readonly value:{readonly operatingCost:ExactRational;readonly totalDistance:ExactRational;readonly maximumCostPerKilometer:ExactRational;readonly revenueCostFactor:ExactRational;readonly maximumPlannedTotalCost:ExactRational;readonly signedCostCapacity:ExactRational;readonly solution:LinearCostCeilingSolution}}
 |LinearCostCeilingFailure;
function linearCostCeilingFailure(code:LinearCostCeilingFailure['code'],reason:string,costCeiling:FinancialCostCeilingResult|null=null,calculation:LinearCostCeilingFailure['calculation']=null):LinearCostCeilingFailure{return Object.freeze({status:'unavailable',code,reason,costCeiling,calculation});}
type LinearCostCeilingContext={readonly status:'ready';readonly limits:ExactLimits;readonly costCeiling:Extract<FinancialCostCeilingResult,{status:'conditional'}>;readonly totalDistance:ExactRational;readonly maximumCostPerKilometer:ExactRational;readonly operatingCost:ExactRational;readonly revenueCostFactor:ExactRational;readonly maximumPlannedTotalCost:ExactRational;readonly signedCostCapacity:ExactRational;readonly revenueCostOrder:0|1;readonly costCapacityOrder:-1|0|1};
type LinearCostCeilingContextResult=LinearCostCeilingContext|LinearCostCeilingFailure;
type LinearCostCeilingSolutionResult={readonly status:'ready';readonly value:LinearCostCeilingSolution}|LinearCostCeilingFailure;
type LinearCostCeilingPrepared=LinearCostCeilingContext&{readonly model:LinearCostCeilingInput['model']};
type LinearCostCeilingPreparedResult=LinearCostCeilingPrepared|LinearCostCeilingFailure;

function prepareLinearCostCeilingContext(input: LinearCostCeilingInput, limits: ExactLimits): LinearCostCeilingPreparedResult {
  const snapshot = inspectExactLimits(limits);
  if (!snapshot.valid) {
    return linearCostCeilingFailure('invalid-budget', snapshot.reason);
  }

  if (input === null || typeof input !== 'object') return linearCostCeilingFailure('unsupported-model', 'Modelo linear declarado e justificativa não vazia são obrigatórios.');
  const rawModel = input.model;
  if (rawModel === null || typeof rawModel !== 'object') return linearCostCeilingFailure('unsupported-model', 'Modelo linear declarado e justificativa não vazia são obrigatórios.');
  const { kind, reason } = rawModel;
  if (kind !== 'fixed-usage-linear' || typeof reason !== 'string' || reason.trim() === '') return linearCostCeilingFailure('unsupported-model', 'Modelo linear declarado e justificativa não vazia são obrigatórios.');

  const zero:ExactRational=Object.freeze({numerator:'0',denominator:'1'});
  const costCeiling=calculateFinancialCostCeiling({...input,creditedRevenue:zero},snapshot.limits);
  if(costCeiling.status==='unavailable')return linearCostCeilingFailure(costCeiling.code,costCeiling.reason,costCeiling,costCeiling.calculation);
  const arithmetic=prepareLinearCostCeilingArithmetic(costCeiling,snapshot.limits);
  if(arithmetic.status==='unavailable')return arithmetic;
  return Object.freeze({...arithmetic,model:Object.freeze({kind,reason})});
}

function prepareLinearCostCeilingArithmetic(costCeiling:Extract<FinancialCostCeilingResult,{status:'conditional'}>,limits:ExactLimits):LinearCostCeilingContextResult{const K=costCeiling.costPerKilometer.value.totalDistance;const T=costCeiling.value.maximumCostPerKilometer;const A=costCeiling.costPerKilometer.projection.value.operatingCost;const G=costCeiling.costPerKilometer.projection.value.remainingRevenueFactor;const zero=Object.freeze({numerator:'0',denominator:'1'});const one=Object.freeze({numerator:'1',denominator:'1'});const cmpK0=compareExactRationals(K,zero,limits);if(cmpK0.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',cmpK0.reason,costCeiling,cmpK0);if(cmpK0.order<=0)return linearCostCeilingFailure('zero-distance','Distância total positiva é obrigatória para a inversa do teto.',costCeiling,null);const pResult=calculateExactSum('subtract',one,G,limits);if(pResult.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',pResult.reason,costCeiling,pResult);const cmpP0=compareExactRationals(pResult.value,zero,limits);if(cmpP0.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',cmpP0.reason,costCeiling,cmpP0);if(cmpP0.order===-1)return linearCostCeilingFailure('calculation-unavailable','Incidências sobre receita devem ser não negativas.',costCeiling,null);const TKResult=calculateExactProduct('multiply',T,K,limits);if(TKResult.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',TKResult.reason,costCeiling,TKResult);const DResult=calculateExactSum('subtract',TKResult.value,A,limits);if(DResult.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',DResult.reason,costCeiling,DResult);const cmpD0=compareExactRationals(DResult.value,zero,limits);if(cmpD0.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',cmpD0.reason,costCeiling,cmpD0);return Object.freeze({status:'ready',limits,costCeiling,totalDistance:K,maximumCostPerKilometer:T,operatingCost:A,revenueCostFactor:pResult.value,maximumPlannedTotalCost:TKResult.value,signedCostCapacity:DResult.value,revenueCostOrder:cmpP0.order,costCapacityOrder:cmpD0.order});}

function solveLinearCostCeilingContext(ctx:LinearCostCeilingContext):LinearCostCeilingSolutionResult{if(ctx.costCapacityOrder<0)return Object.freeze({status:'ready',value:Object.freeze({case:'none',maximumCreditedRevenue:null,maximumAttained:false})});if(ctx.revenueCostOrder===0)return Object.freeze({status:'ready',value:Object.freeze({case:'all-nonnegative',maximumCreditedRevenue:null,maximumAttained:false})});const r=calculateExactProduct('divide',ctx.signedCostCapacity,ctx.revenueCostFactor,ctx.limits);if(r.status==='unavailable')return linearCostCeilingFailure('calculation-unavailable',r.reason,ctx.costCeiling,r);const max=r.value;return Object.freeze({status:'ready',value:Object.freeze({case:'maximum',maximumCreditedRevenue:max,maximumAttained:true})});}

export function calculateConditionalLinearCostCeiling(input: LinearCostCeilingInput, limits: ExactLimits): LinearCostCeilingResult {
  const ctx = prepareLinearCostCeilingContext(input, limits);
  if (ctx.status === 'unavailable') {
    return ctx;
  }

  const solved = solveLinearCostCeilingContext(ctx);
  if (solved.status === 'unavailable') {
    return solved;
  }

  return Object.freeze({
    status: 'conditional',
    kind: 'projection',
    contextId: ctx.costCeiling.contextId,
    period: ctx.costCeiling.period,
    model: ctx.model,
    financialAssessment: 'not-evaluated',
    costCoverage: 'not-evaluated',
    taxAssessment: 'not-evaluated',
    revenueDomain: 'nonnegative',
    value: Object.freeze({
      operatingCost: ctx.operatingCost,
      totalDistance: ctx.totalDistance,
      maximumCostPerKilometer: ctx.maximumCostPerKilometer,
      revenueCostFactor: ctx.revenueCostFactor,
      maximumPlannedTotalCost: ctx.maximumPlannedTotalCost,
      signedCostCapacity: ctx.signedCostCapacity,
      solution: solved.value
    })
  });
}
