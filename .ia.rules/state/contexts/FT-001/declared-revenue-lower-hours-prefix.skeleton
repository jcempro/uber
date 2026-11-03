/** MPL-2.0; FT-003.44.4d.1; limite inferior de horas sob vínculo declarado, sem admissão física/financeira. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import {calculateExactProduct,type ExactProductResult} from './exact-product';
import type {DeclaredRevenueLowerDistance} from './declared-revenue-lower-distance';
type ReadyProduct=Extract<ExactProductResult,{status:'ready'}>;
type HoursDependency='distance'|'link'|'link-scope'|'connected-time-rate';
type HoursMetadata={readonly kind:'projection';readonly boundKind:'lower-only';readonly revenueDomain:'strictly-positive';readonly financialAdmission:'not-evaluated';readonly physicalAdmission:'not-evaluated';readonly distanceBasis:'total-distance';readonly timeBasis:'connected-time';readonly units:{readonly sourceDistance:'km';readonly minimumConnectedHours:'h';readonly infimumConnectedHours:'h'}};
export type DeclaredRevenueLowerHours=HoursMetadata & {readonly sourceDistance:DeclaredRevenueLowerDistance} & (
 |{readonly status:'conditional';readonly dependencies:null;readonly minimumConnectedHours:ExactRational|null;readonly infimumConnectedHours:ExactRational;readonly minimumAttained:boolean;readonly minimumCalculation:ReadyProduct|null;readonly infimumCalculation:ReadyProduct}
 |{readonly status:'unavailable';readonly code:'invalid-budget'|'dependency-unavailable'|'calculation-unavailable';readonly reason:string;readonly dependencies:readonly HoursDependency[]|null;readonly minimumConnectedHours:null;readonly infimumConnectedHours:null;readonly minimumAttained:null;readonly minimumCalculation:ExactProductResult|null;readonly infimumCalculation:ExactProductResult|null}
);
const metadata:HoursMetadata=Object.freeze({kind:'projection',boundKind:'lower-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',timeBasis:'connected-time',units:Object.freeze({sourceDistance:'km',minimumConnectedHours:'h',infimumConnectedHours:'h'})});
const dependencyReason='Dependências temporais do vínculo não resolvidas; consulte os diagnósticos preservados.';

export function projectDeclaredRevenueLowerHours(sourceDistance:DeclaredRevenueLowerDistance,limits:ExactLimits):DeclaredRevenueLowerHours{
 const snapshot=inspectExactLimits(limits);
 if(!snapshot.valid)return Object.freeze({...metadata,status:'unavailable',code:'invalid-budget',reason:snapshot.reason,sourceDistance,dependencies:null,minimumConnectedHours:null,infimumConnectedHours:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null});
 if(sourceDistance.status==='unavailable')return Object.freeze({...metadata,status:'unavailable',code:'dependency-unavailable',reason:sourceDistance.reason,sourceDistance,dependencies:Object.freeze<HoursDependency[]>(['distance']),minimumConnectedHours:null,infimumConnectedHours:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null});
 throw new Error('WORKER_IMPLEMENTATION_REQUIRED');
}
