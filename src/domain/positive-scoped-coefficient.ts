/** MPL-2.0; FT-003.44.2c.1; quantidade/escopo/positividade não admitem validade financeira ou física. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import type {NumericParameter} from './model';
import type {ScopeMatchContext} from './scope-match';
import {resolveScopedNumericParameter,type ScopedNumericParameterResult} from './scoped-numeric-parameter';
import {compareExactRationals,type ExactComparisonResult,type ExactComparisonFailure} from './exact-compare';

type ScopedReady=Extract<ScopedNumericParameterResult,{status:'scope-checked'}>;
type ComparisonReady=Extract<ExactComparisonResult,{status:'ready'}>;
type NotAdmitted={readonly financialAdmission:'not-evaluated';readonly physicalAdmission:'not-evaluated'};
export type PositiveScopedCoefficientResult=NotAdmitted & (
  | {readonly status:'positive';readonly value:ExactRational;readonly parameter:ScopedReady;readonly comparison:ComparisonReady}
  | {readonly status:'unavailable';readonly code:'invalid-budget';readonly reason:string;readonly parameter:null;readonly comparison:null}
  | {readonly status:'unavailable';readonly code:'parameter-unavailable';readonly reason:string;readonly parameter:Extract<ScopedNumericParameterResult,{status:'unavailable'}>;readonly comparison:null}
  | {readonly status:'unavailable';readonly code:'calculation-unavailable';readonly reason:string;readonly parameter:ScopedReady;readonly comparison:ExactComparisonFailure}
  | {readonly status:'unavailable';readonly code:'non-positive';readonly reason:string;readonly parameter:ScopedReady;readonly comparison:ComparisonReady}
);
const notAdmitted:NotAdmitted=Object.freeze({financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated'});
const zero:ExactRational=Object.freeze({numerator:'0',denominator:'1'});

/** Não seleciona unidade/precedência nem substitui diagnósticos dos resolvedores comuns. */
export function resolvePositiveScopedCoefficient(parameterId:string,expectedUnit:string,parameters:readonly NumericParameter[],limits:ExactLimits,context?:ScopeMatchContext):PositiveScopedCoefficientResult {
  const snapshot=inspectExactLimits(limits);
  if(!snapshot.valid)return Object.freeze({...notAdmitted,status:'unavailable',code:'invalid-budget',reason:snapshot.reason,parameter:null,comparison:null});
  const parameter=resolveScopedNumericParameter(parameterId,expectedUnit,parameters,snapshot.limits,context);
  if(parameter.status==='unavailable')return Object.freeze({...notAdmitted,status:'unavailable',code:'parameter-unavailable',reason:parameter.reason,parameter,comparison:null});
  const comparison=compareExactRationals(parameter.numeric.value,zero,snapshot.limits);
  if(comparison.status==='unavailable')return Object.freeze({...notAdmitted,status:'unavailable',code:'calculation-unavailable',reason:comparison.reason,parameter,comparison});
  if(comparison.order!==1)return Object.freeze({...notAdmitted,status:'unavailable',code:'non-positive',reason:'O coeficiente declarado deve ser estritamente positivo.',parameter,comparison});
  return Object.freeze({...notAdmitted,status:'positive',value:parameter.numeric.value,parameter,comparison});
}
