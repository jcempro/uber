/** MPL-2.0; RCF8.4; FT-003.43.4. Composição condicional;B>0,sem certificação financeira global. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import type {BudgetPeriod} from './model';
import {resolveFinancialProjectionInput,type FinancialInputResolution} from './financial-input';
import type {ExactProductFailure} from './exact-product';
import {compareExactRationals,type ExactComparisonFailure} from './exact-compare';
import {calculateConditionalLinearMarginThreshold,type LinearMarginThresholdInput,type LinearMarginThresholdResult,type LinearMarginSolution} from './linear-margin-threshold';
import {calculateConditionalLinearCostCeiling,type LinearCostCeilingResult,type LinearCostCeilingSolution} from './linear-cost-ceiling';
export interface LinearRevenueIntersectionInput extends LinearMarginThresholdInput {readonly totalDistance:ExactRational;readonly maximumCostPerKilometer:ExactRational}
type IntersectionLower=Exclude<LinearMarginSolution,{case:'none'}>;
export type LinearRevenueIntersectionSolution=
 |{readonly case:'bounded';readonly lower:IntersectionLower;readonly maximumCreditedRevenue:ExactRational;readonly maximumAttained:true}
 |{readonly case:'unbounded';readonly lower:IntersectionLower;readonly maximumCreditedRevenue:null;readonly maximumAttained:false}
 |{readonly case:'none';readonly lower:null;readonly maximumCreditedRevenue:null;readonly maximumAttained:false};
type LinearRevenueIntersectionSolveResult=
 |{readonly status:'ready';readonly value:LinearRevenueIntersectionSolution}
 |{readonly status:'unavailable';readonly code:'calculation-unavailable';readonly reason:string;readonly calculation:ExactComparisonFailure};
export type LinearRevenueIntersectionAssessment=LinearRevenueIntersectionSolveResult
 |{readonly status:'unavailable';readonly code:'dependency-unavailable';readonly reason:string;readonly dependencies:readonly ('margin'|'ceiling')[];readonly calculation:null};
type LinearRevenueIntersectionInputFailure={readonly status:'unavailable';readonly code:'invalid-budget'|'unsupported-model'|'common-input-unavailable';readonly reason:string;readonly commonInput:FinancialInputResolution|null;readonly margin:null;readonly ceiling:null;readonly calculation:ExactProductFailure|null};
export type LinearRevenueIntersectionResult=
 |{readonly status:'conditional';readonly kind:'projection';readonly contextId:string;readonly period:BudgetPeriod;readonly model:LinearRevenueIntersectionInput['model'];readonly financialAssessment:'not-evaluated';readonly costCoverage:'not-evaluated';readonly taxAssessment:'not-evaluated';readonly revenueDomain:'strictly-positive';readonly commonInput:Extract<FinancialInputResolution,{status:'ready'}>;readonly margin:LinearMarginThresholdResult;readonly ceiling:LinearCostCeilingResult;readonly value:{readonly assessment:LinearRevenueIntersectionAssessment}}
 |LinearRevenueIntersectionInputFailure;
const intersectionModelReason='Modelo linear declarado e justificativa não vazia são obrigatórios.';
function intersectionNone():LinearRevenueIntersectionSolveResult{return Object.freeze({status:'ready',value:Object.freeze({case:'none',lower:null,maximumCreditedRevenue:null,maximumAttained:false})});}
function intersectionUnbounded(lower:IntersectionLower):LinearRevenueIntersectionSolveResult{return Object.freeze({status:'ready',value:Object.freeze({case:'unbounded',lower,maximumCreditedRevenue:null,maximumAttained:false})});}
function intersectionBounded(lower:IntersectionLower,maximumCreditedRevenue:ExactRational):LinearRevenueIntersectionSolveResult{return Object.freeze({status:'ready',value:Object.freeze({case:'bounded',lower,maximumCreditedRevenue,maximumAttained:true})});}
function intersectionFailure(calculation:ExactComparisonFailure):LinearRevenueIntersectionSolveResult{return Object.freeze({status:'unavailable',code:'calculation-unavailable',reason:calculation.reason,calculation});}
function intersectionDependencies(margin:LinearMarginThresholdResult,ceiling:LinearCostCeilingResult):Extract<LinearRevenueIntersectionAssessment,{code:'dependency-unavailable'}>{const dependencies:('margin'|'ceiling')[]=[];if(margin.status==='unavailable')dependencies.push('margin');if(ceiling.status==='unavailable')dependencies.push('ceiling');return Object.freeze({status:'unavailable',code:'dependency-unavailable',reason:'Restrições dependentes indisponíveis; consulte os diagnósticos preservados.',dependencies:Object.freeze(dependencies),calculation:null});}
function intersectionInputFailure(code:LinearRevenueIntersectionInputFailure['code'],reason:string,commonInput:FinancialInputResolution|null=null):LinearRevenueIntersectionInputFailure{return Object.freeze({status:'unavailable',code,reason,commonInput,margin:null,ceiling:null,calculation:commonInput?.status==='unavailable'?commonInput.calculation:null});}
function intersectionConditional(commonInput:Extract<FinancialInputResolution,{status:'ready'}>,model:LinearRevenueIntersectionInput['model'],margin:LinearMarginThresholdResult,ceiling:LinearCostCeilingResult,assessment:LinearRevenueIntersectionAssessment):Extract<LinearRevenueIntersectionResult,{status:'conditional'}>{return Object.freeze({status:'conditional',kind:'projection',contextId:commonInput.value.contextId,period:commonInput.value.period,model,financialAssessment:'not-evaluated',costCoverage:'not-evaluated',taxAssessment:'not-evaluated',revenueDomain:'strictly-positive',commonInput,margin,ceiling,value:Object.freeze({assessment})});}

function solveLinearRevenueIntersection(margin: LinearMarginSolution, ceiling: LinearCostCeilingSolution, limits: ExactLimits): LinearRevenueIntersectionSolveResult {
  if (margin.case === 'none' || ceiling.case === 'none') {
    return intersectionNone();
  }

  if (ceiling.case === 'all-nonnegative') {
    return intersectionUnbounded(margin);
  }

  if (margin.case === 'minimum') {
    const comparison = compareExactRationals(margin.minimumCreditedRevenue, ceiling.maximumCreditedRevenue, limits);
    if (comparison.status !== 'ready') {
      return intersectionFailure(comparison);
    }
    if (comparison.order > 0) {
      return intersectionNone();
    }
    return intersectionBounded(margin, ceiling.maximumCreditedRevenue);
  }

  if (margin.case === 'all-positive') {
    const zero: ExactRational = Object.freeze({ numerator: '0', denominator: '1' });
    const comparison = compareExactRationals(ceiling.maximumCreditedRevenue, zero, limits);
    if (comparison.status !== 'ready') {
      return intersectionFailure(comparison);
    }
    if (comparison.order <= 0) {
      return intersectionNone();
    }
    return intersectionBounded(margin, ceiling.maximumCreditedRevenue);
  }

  return intersectionNone();
}

function assessLinearRevenueIntersection(margin:LinearMarginThresholdResult,ceiling:LinearCostCeilingResult,limits:ExactLimits):LinearRevenueIntersectionAssessment{if((margin.status==='conditional'&&margin.value.solution.case==='none')||(ceiling.status==='conditional'&&ceiling.value.solution.case==='none')){return intersectionNone();}if(margin.status==='conditional'&&ceiling.status==='conditional'){return solveLinearRevenueIntersection(margin.value.solution,ceiling.value.solution,limits);}if(margin.status==='unavailable'&&ceiling.status==='conditional'&&ceiling.value.solution.case==='maximum'){const zeroExactRationalFrozen:ExactRational=Object.freeze({numerator:'0',denominator:'1'});const cmp=compareExactRationals(ceiling.value.solution.maximumCreditedRevenue,zeroExactRationalFrozen,limits);if(cmp.status==='unavailable'){return intersectionFailure(cmp);}if(cmp.order<=0){return intersectionNone();}}return intersectionDependencies(margin,ceiling);}

export function calculateConditionalLinearRevenueIntersection(input:LinearRevenueIntersectionInput,limits:ExactLimits):LinearRevenueIntersectionResult{const snapshot=inspectExactLimits(limits);if(!snapshot.valid){return intersectionInputFailure('invalid-budget',snapshot.reason);}if(input===null||typeof input!=='object'){return intersectionInputFailure('unsupported-model',intersectionModelReason);}const captured=Object.freeze({...input});const rawModel=captured.model;if(rawModel===null||typeof rawModel!=='object'){return intersectionInputFailure('unsupported-model',intersectionModelReason);}const{kind,reason}=rawModel;if(kind!=='fixed-usage-linear'||typeof reason!=='string'||reason.trim()===''){return intersectionInputFailure('unsupported-model',intersectionModelReason);}const model=Object.freeze({kind,reason});const zeroExactRationalFrozen:ExactRational=Object.freeze({numerator:'0',denominator:'1'});const commonInput=resolveFinancialProjectionInput({...captured,creditedRevenue:zeroExactRationalFrozen},snapshot.limits);if(commonInput.status!=='ready'){return intersectionInputFailure('common-input-unavailable',commonInput.reason,commonInput);}const shared=Object.freeze({...captured,...commonInput.value,model});const margin=calculateConditionalLinearMarginThreshold(shared,snapshot.limits);const ceiling=calculateConditionalLinearCostCeiling(shared,snapshot.limits);const assessment=assessLinearRevenueIntersection(margin,ceiling,snapshot.limits);return intersectionConditional(commonInput,model,margin,ceiling,assessment);}
