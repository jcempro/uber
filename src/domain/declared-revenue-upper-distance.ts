/** MPL-2.0; FT-003.44.4c.1; extremo superior matemático sob vínculo declarado, sem admissão física/financeira. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import {calculateExactProduct,type ExactProductResult} from './exact-product';
import type {LinearRevenueIntersectionSolution} from './linear-revenue-intersection';
import type {DeclaredDistanceLinkResolution} from './declared-distance-link-resolution';
export type RevenueUpper=Exclude<LinearRevenueIntersectionSolution,{case:'none'}>;
type ReadyProduct=Extract<ExactProductResult,{status:'ready'}>;
type UpperDependency='link'|'link-scope'|'credited-revenue-rate';
type UpperMetadata={readonly kind:'projection';readonly boundKind:'upper-only';readonly revenueDomain:'strictly-positive';readonly financialAdmission:'not-evaluated';readonly physicalAdmission:'not-evaluated';readonly distanceBasis:'total-distance';readonly units:{readonly sourceMaximum:'BRL';readonly maximumTotalDistance:'km'}};
export type DeclaredRevenueUpperDistance=UpperMetadata & {readonly sourceUpper:RevenueUpper;readonly link:DeclaredDistanceLinkResolution} & (
 |{readonly status:'conditional';readonly upperBound:'finite';readonly maximumTotalDistance:ExactRational;readonly maximumAttained:true;readonly calculation:ReadyProduct;readonly dependencies:null}
 |{readonly status:'conditional';readonly upperBound:'unbounded';readonly maximumTotalDistance:null;readonly maximumAttained:false;readonly calculation:null;readonly dependencies:null}
 |{readonly status:'unavailable';readonly code:'invalid-budget'|'dependency-unavailable'|'calculation-unavailable';readonly reason:string;readonly upperBound:null;readonly maximumTotalDistance:null;readonly maximumAttained:null;readonly calculation:ExactProductResult|null;readonly dependencies:readonly UpperDependency[]|null}
);
const metadata:UpperMetadata=Object.freeze({kind:'projection',boundKind:'upper-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',units:Object.freeze({sourceMaximum:'BRL',maximumTotalDistance:'km'})});
const dependencyReason='Dependências do vínculo não resolvidas; consulte os diagnósticos preservados.';

export function projectDeclaredRevenueUpperDistance(upper:RevenueUpper,link:DeclaredDistanceLinkResolution,limits:ExactLimits):DeclaredRevenueUpperDistance{
  const snapshot=inspectExactLimits(limits);
  if(!snapshot.valid){
    return Object.freeze({...metadata,status:'unavailable',code:'invalid-budget',reason:snapshot.reason,sourceUpper:upper,link,upperBound:null,maximumTotalDistance:null,maximumAttained:null,calculation:null,dependencies:null});
  }
  if(link.status==='unavailable'){
    return Object.freeze({...metadata,status:'unavailable',code:'dependency-unavailable',reason:dependencyReason,sourceUpper:upper,link,upperBound:null,maximumTotalDistance:null,maximumAttained:null,calculation:null,dependencies:Object.freeze<UpperDependency[]>(['link'])});
  }
  if(link.scopeMatch.status!=='scope-matched' || link.revenue.status!=='positive'){
    const deps:UpperDependency[]=[];
    if(link.scopeMatch.status!=='scope-matched') deps.push('link-scope');
    if(link.revenue.status!=='positive') deps.push('credited-revenue-rate');
    return Object.freeze({...metadata,status:'unavailable',code:'dependency-unavailable',reason:dependencyReason,sourceUpper:upper,link,upperBound:null,maximumTotalDistance:null,maximumAttained:null,calculation:null,dependencies:Object.freeze(deps)});
  }
  if(upper.case==='unbounded'){
    return Object.freeze({...metadata,status:'conditional',sourceUpper:upper,link,upperBound:'unbounded',maximumTotalDistance:null,maximumAttained:upper.maximumAttained,calculation:null,dependencies:null});
  }
  const calculation=calculateExactProduct('divide',upper.maximumCreditedRevenue,link.revenue.value,snapshot.limits);
  if(calculation.status==='unavailable'){
    return Object.freeze({...metadata,status:'unavailable',code:'calculation-unavailable',reason:calculation.reason,sourceUpper:upper,link,upperBound:null,maximumTotalDistance:null,maximumAttained:null,calculation:calculation,dependencies:null});
  }
  return Object.freeze({...metadata,status:'conditional',sourceUpper:upper,link,upperBound:'finite',maximumTotalDistance:calculation.value,maximumAttained:upper.maximumAttained,calculation:calculation,dependencies:null});
}
