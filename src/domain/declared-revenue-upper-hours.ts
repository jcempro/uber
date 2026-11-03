/** MPL-2.0; FT-003.44.4e.1; limite superior de horas sob vínculo declarado, sem admissão física/financeira. */
import {inspectExactLimits,type ExactLimits} from './exact-budget';
import type {ExactRational} from './exact';
import {calculateExactProduct,type ExactProductResult} from './exact-product';
import type {DeclaredRevenueUpperDistance} from './declared-revenue-upper-distance';
type ReadyProduct=Extract<ExactProductResult,{status:'ready'}>;
type HoursDependency='distance'|'link'|'link-scope'|'connected-time-rate';
type HoursMetadata={readonly kind:'projection';readonly boundKind:'upper-only';readonly revenueDomain:'strictly-positive';readonly financialAdmission:'not-evaluated';readonly physicalAdmission:'not-evaluated';readonly distanceBasis:'total-distance';readonly timeBasis:'connected-time';readonly units:{readonly sourceDistance:'km';readonly maximumConnectedHours:'h'}};
export type DeclaredRevenueUpperHours=HoursMetadata & {readonly sourceDistance:DeclaredRevenueUpperDistance} & (
 |{readonly status:'conditional';readonly upperBound:'finite';readonly maximumConnectedHours:ExactRational;readonly maximumAttained:true;readonly calculation:ReadyProduct;readonly dependencies:null}
 |{readonly status:'conditional';readonly upperBound:'unbounded';readonly maximumConnectedHours:null;readonly maximumAttained:false;readonly calculation:null;readonly dependencies:null}
 |{readonly status:'unavailable';readonly code:'invalid-budget'|'dependency-unavailable'|'calculation-unavailable';readonly reason:string;readonly upperBound:null;readonly maximumConnectedHours:null;readonly maximumAttained:null;readonly calculation:ExactProductResult|null;readonly dependencies:readonly HoursDependency[]|null}
);
const metadata:HoursMetadata=Object.freeze({kind:'projection',boundKind:'upper-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',timeBasis:'connected-time',units:Object.freeze({sourceDistance:'km',maximumConnectedHours:'h'})});
const dependencyReason='Dependências temporais do vínculo não resolvidas; consulte os diagnósticos preservados.';

export function projectDeclaredRevenueUpperHours(sourceDistance:DeclaredRevenueUpperDistance,limits:ExactLimits):DeclaredRevenueUpperHours{throw new Error('WORKER_IMPLEMENTATION_REQUIRED');}
