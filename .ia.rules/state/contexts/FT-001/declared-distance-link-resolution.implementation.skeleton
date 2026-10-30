/** MPL-2.0; FT-003.44.2c.2; composição condicional, não admissão física/financeira. */
import {safeParse} from 'valibot';
import type {NumericParameter} from './model';
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import {matchParameterScope,type ScopeMatchContext,type ScopeMatchResult} from './scope-match';
import {resolvePositiveScopedCoefficient,type PositiveScopedCoefficientResult} from './positive-scoped-coefficient';
import {DECLARED_PROPORTIONAL_DISTANCE_LINK_STRUCTURE_SCHEMA,type DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
export interface LinkIssue {readonly path:readonly string[];readonly message:string}
export type LinkDependency='link-scope'|'credited-revenue-rate'|'connected-time-rate';
type NotAdmitted={readonly kind:'projection';readonly financialAdmission:'not-evaluated';readonly physicalAdmission:'not-evaluated'};
type Positive=Extract<PositiveScopedCoefficientResult,{status:'positive'}>;
type Linked={readonly link:DeclaredProportionalDistanceLink;readonly scopeMatch:ScopeMatchResult;readonly issues:readonly LinkIssue[]};
export type DeclaredDistanceLinkResolution=NotAdmitted & (
 |{readonly status:'unavailable';readonly code:'invalid-budget'|'invalid-link';readonly reason:string;readonly issues:readonly LinkIssue[];readonly link:null;readonly scopeMatch:null;readonly revenue:null;readonly time:null;readonly dependencies:null}
 |(Linked & {readonly status:'parameters-checked';readonly revenue:Positive;readonly time:Positive;readonly dependencies:readonly LinkDependency[];readonly reason:null})
 |(Linked & {readonly status:'partial';readonly revenue:PositiveScopedCoefficientResult;readonly time:PositiveScopedCoefficientResult;readonly dependencies:readonly LinkDependency[];readonly reason:string})
);
export const DECLARED_DISTANCE_LINK_UNITS:{readonly revenue:'BRL/km';readonly time:'h/km'}=Object.freeze({revenue:'BRL/km',time:'h/km'});
const notAdmitted:NotAdmitted=Object.freeze({kind:'projection',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated'});
const noIssues:readonly LinkIssue[]=Object.freeze([]);
const noDependencies:readonly LinkDependency[]=Object.freeze([]);
const linkDependenciesReason='Declaração não resolvida integralmente; consulte os diagnósticos preservados.';

export function resolveDeclaredProportionalDistanceLink(input:unknown,parameters:readonly NumericParameter[],limits:ExactLimits,context?:ScopeMatchContext):DeclaredDistanceLinkResolution {
  const snapshot=inspectExactLimits(limits);
  if(!snapshot.valid)return Object.freeze({...notAdmitted,status:'unavailable',code:'invalid-budget',reason:snapshot.reason,issues:noIssues,link:null,scopeMatch:null,revenue:null,time:null,dependencies:null});
  const result=safeParse(DECLARED_PROPORTIONAL_DISTANCE_LINK_STRUCTURE_SCHEMA,input);
  if(!result.success)return Object.freeze({...notAdmitted,status:'unavailable',code:'invalid-link',reason:'Confira a estrutura da declaração do vínculo.',issues:Object.freeze(result.issues.map(i=>Object.freeze({path:Object.freeze((i.path??[]).map(item=>String(item.key))),message:i.message}))),link:null,scopeMatch:null,revenue:null,time:null,dependencies:null});
  const link:DeclaredProportionalDistanceLink=Object.freeze({...result.output,provenance:Object.freeze({...result.output.provenance,scope:Object.freeze({...result.output.provenance.scope})})});
  const contextSnapshot=context===undefined?undefined:Object.freeze({vehicleId:context?.vehicleId,scenarioId:context?.scenarioId});
  const scopeMatch=matchParameterScope(link.provenance.scope,contextSnapshot);
  const revenue=resolvePositiveScopedCoefficient(link.creditedRevenuePerTotalKilometerParameterId,DECLARED_DISTANCE_LINK_UNITS.revenue,parameters,snapshot.limits,contextSnapshot);
  const time=resolvePositiveScopedCoefficient(link.connectedHoursPerTotalKilometerParameterId,DECLARED_DISTANCE_LINK_UNITS.time,parameters,snapshot.limits,contextSnapshot);
  if(scopeMatch.status==='scope-matched'&&revenue.status==='positive'&&time.status==='positive')return Object.freeze({...notAdmitted,status:'parameters-checked',link,scopeMatch,revenue,time,dependencies:noDependencies,issues:noIssues,reason:null});
  const dependencies:LinkDependency[]=[];
  if(scopeMatch.status!=='scope-matched')dependencies.push('link-scope');
  if(revenue.status!=='positive')dependencies.push('credited-revenue-rate');
  if(time.status!=='positive')dependencies.push('connected-time-rate');
  return Object.freeze({...notAdmitted,status:'partial',link,scopeMatch,revenue,time,dependencies:Object.freeze(dependencies),issues:noIssues,reason:linkDependenciesReason});
}
