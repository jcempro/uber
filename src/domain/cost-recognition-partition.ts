/** MPL-2.0; RCF8.1/8.3; FT45.6. Índice estrutural de metadados; não soma nem admite custos ou reconciliação. */
import type {CostRecognition} from './model';
import {inspectCostRecognitionMetadata,type CostRecognitionMetadataResult} from './cost-recognition-metadata';
type CapturedMetadata=Extract<CostRecognitionMetadataResult,{status:'captured'}>;
type FailedMetadata=Extract<CostRecognitionMetadataResult,{status:'unavailable'}>;
export interface CostRecognitionMetadataEntry {readonly index:number;readonly metadata:CapturedMetadata;}
export interface CostRecognitionMetadataIssue {readonly index:number;readonly diagnostic:FailedMetadata;}
export type CostRecognitionMetadataGroups=Readonly<Record<CostRecognition,readonly CostRecognitionMetadataEntry[]>>;
export type CostRecognitionPartitionFailureCode='invalid-budget'|'invalid-cost-collection'|'collection-limit-exceeded';
type NotAdmitted={readonly costAdmission:'not-evaluated';readonly reconciliation:'not-evaluated'};
export type CostRecognitionPartitionResult=NotAdmitted & (
 |{readonly status:'unavailable';readonly code:CostRecognitionPartitionFailureCode;readonly reason:string;readonly groups:null;readonly issues:null}
 |{readonly status:'partitioned'|'partial';readonly groups:CostRecognitionMetadataGroups;readonly issues:readonly CostRecognitionMetadataIssue[]}
);
type MutableRecognitionGroups=Record<CostRecognition,CostRecognitionMetadataEntry[]>;
function createGroups():MutableRecognitionGroups {return {"planned-outflow":[],"planned-reserve":[],"actual-payment":[],"economic-accrual":[]};}
function failure(code:CostRecognitionPartitionFailureCode,reason:string):CostRecognitionPartitionResult {
 return Object.freeze({status:'unavailable',code,reason,groups:null,issues:null,costAdmission:'not-evaluated',reconciliation:'not-evaluated'});
}
function finish(groups:MutableRecognitionGroups,issues:CostRecognitionMetadataIssue[]):CostRecognitionPartitionResult {
 const frozen=Object.freeze({"planned-outflow":Object.freeze(groups["planned-outflow"]),"planned-reserve":Object.freeze(groups["planned-reserve"]),"actual-payment":Object.freeze(groups["actual-payment"]),"economic-accrual":Object.freeze(groups["economic-accrual"])});
 return Object.freeze({status:issues.length===0?'partitioned':'partial',groups:frozen,issues:Object.freeze(issues),costAdmission:'not-evaluated',reconciliation:'not-evaluated'});
}
export function partitionCostRecognitionMetadata(input:unknown,maxItems:number):CostRecognitionPartitionResult {
  // Corpo da função partitionCostRecognitionMetadata
  
  if (!Number.isSafeInteger(maxItems) || maxItems < 0) {
    return failure('invalid-budget', 'maxItems deve ser um inteiro seguro não negativo');
  }
  
  if (!Array.isArray(input)) {
    return failure('invalid-cost-collection', 'input deve ser um array');
  }
  
  const length: unknown = input.length;
  
  if (typeof length !== 'number' || !Number.isSafeInteger(length) || length < 0) {
    return failure('invalid-cost-collection', 'comprimento de input deve ser um inteiro seguro não negativo');
  }
  
  if (length > maxItems) {
    return failure('collection-limit-exceeded', `input excede o limite de ${maxItems} itens`);
  }
  
  const groups = createGroups();
  const issues: CostRecognitionMetadataIssue[] = [];
  
  for (let index = 0; index < length; index++) {
    const element: unknown = input[index];
    const metadataResult = inspectCostRecognitionMetadata(element);
  
    if (metadataResult.status === 'captured') {
      groups[metadataResult.recognition].push(Object.freeze({ index, metadata: metadataResult }));
    } else {
      issues.push(Object.freeze({ index, diagnostic: metadataResult }));
    }
  }
  
  return finish(groups, issues);
}
