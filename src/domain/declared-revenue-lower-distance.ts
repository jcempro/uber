/** MPL-2.0; FT-003.44.4b.1; limite inferior matemático sob vínculo declarado, sem avaliar teto/custos/ótimo real. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import {calculateExactProduct,type ExactProductResult} from './exact-product';
import type {LinearMarginSolution} from './linear-margin-threshold';
import type {DeclaredDistanceLinkResolution} from './declared-distance-link-resolution';
export type RevenueLower=Exclude<LinearMarginSolution,{case:'none'}>;
type ReadyProduct=Extract<ExactProductResult,{status:'ready'}>;
type LowerDependency='link'|'link-scope'|'credited-revenue-rate';
type LowerMetadata={readonly kind:'projection';readonly boundKind:'lower-only';readonly revenueDomain:'strictly-positive';readonly financialAdmission:'not-evaluated';readonly physicalAdmission:'not-evaluated';readonly distanceBasis:'total-distance';readonly units:{readonly sourceLower:'BRL';readonly minimumTotalDistance:'km';readonly infimumTotalDistance:'km'}};
export type DeclaredRevenueLowerDistance=LowerMetadata & {readonly sourceLower:RevenueLower;readonly link:DeclaredDistanceLinkResolution} & (
 |{readonly status:'conditional';readonly dependencies:null;readonly minimumTotalDistance:ExactRational|null;readonly infimumTotalDistance:ExactRational;readonly minimumAttained:boolean;readonly minimumCalculation:ReadyProduct|null;readonly infimumCalculation:ReadyProduct}
 |{readonly status:'unavailable';readonly code:'invalid-budget'|'dependency-unavailable'|'calculation-unavailable';readonly reason:string;readonly dependencies:readonly LowerDependency[]|null;readonly minimumTotalDistance:null;readonly infimumTotalDistance:null;readonly minimumAttained:null;readonly minimumCalculation:ExactProductResult|null;readonly infimumCalculation:ExactProductResult|null}
);
const metadata:LowerMetadata=Object.freeze({kind:'projection',boundKind:'lower-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',units:Object.freeze({sourceLower:'BRL',minimumTotalDistance:'km',infimumTotalDistance:'km'})});
const dependencyReason='Dependências do vínculo não resolvidas; consulte os diagnósticos preservados.';

export function projectDeclaredRevenueLowerDistance(lower:RevenueLower,link:DeclaredDistanceLinkResolution,limits:ExactLimits):DeclaredRevenueLowerDistance{
  const snapshot=inspectExactLimits(limits);
  if(!snapshot.valid){
    return Object.freeze({...metadata,status:'unavailable',code:'invalid-budget',reason:snapshot.reason,sourceLower:lower,link,dependencies:null,minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null});
  }

  if(link.status==='unavailable'){
    const deps:LowerDependency[]=['link'];
    return Object.freeze({...metadata,status:'unavailable',code:'dependency-unavailable',reason:dependencyReason,dependencies:Object.freeze(deps),sourceLower:lower,link,minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null});
  }

  if(link.scopeMatch.status!=='scope-matched'||link.revenue.status!=='positive'){
    const deps:LowerDependency[]=[];
    if(link.scopeMatch.status!=='scope-matched')deps.push('link-scope');
    if(link.revenue.status!=='positive')deps.push('credited-revenue-rate');
    return Object.freeze({...metadata,status:'unavailable',code:'dependency-unavailable',reason:dependencyReason,dependencies:Object.freeze(deps),sourceLower:lower,link,minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null});
  }

  const infimumCalculation=calculateExactProduct('divide',lower.infimumCreditedRevenue,link.revenue.value,snapshot.limits);
  if(infimumCalculation.status==='unavailable'){
    return Object.freeze({...metadata,status:'unavailable',code:'calculation-unavailable',reason:infimumCalculation.reason,dependencies:null,sourceLower:lower,link,minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:null,infimumCalculation});
  }

  const minimumCalculation=lower.minimumAttained?calculateExactProduct('divide',lower.minimumCreditedRevenue,link.revenue.value,snapshot.limits):null;
  if(minimumCalculation!==null&&minimumCalculation.status==='unavailable'){
    return Object.freeze({...metadata,status:'unavailable',code:'calculation-unavailable',reason:minimumCalculation.reason,dependencies:null,sourceLower:lower,link,minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:minimumCalculation,infimumCalculation});
  }

  return Object.freeze({...metadata,status:'conditional',sourceLower:lower,link,dependencies:null,minimumTotalDistance:minimumCalculation===null?null:minimumCalculation.value,infimumTotalDistance:infimumCalculation.value,minimumAttained:lower.minimumAttained,minimumCalculation,infimumCalculation});
}
