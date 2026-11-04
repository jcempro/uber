/** MPL-2.0; FT45.8; vetores independentes do contrato45.6 e enum canônico, sem esperado obtido da função testada. */
import {describe,expect,it} from 'vitest';
import type {CostRecognition} from './model';
import type {CostRecognitionMetadataField} from './cost-recognition-metadata';
import {partitionCostRecognitionMetadata,type CostRecognitionPartitionResult,type CostRecognitionPartitionFailureCode} from './cost-recognition-partition';
const recognitions:readonly CostRecognition[]=["planned-outflow","planned-reserve","actual-payment","economic-accrual"];

function item(id:string,recognition:CostRecognition,eventId:string|null=null,reserveId:string|null=null):Record<string,unknown> {return{id,recognition,eventId,reconcilesReserveId:reserveId};}
function captured(id:string,recognition:CostRecognition,eventId:string|null=null,reserveId:string|null=null) {return{status:'captured',costItemId:id,recognition,eventId,reconcilesReserveId:reserveId,costAdmission:'not-evaluated',reconciliation:'not-evaluated'};}
function emptyGroups() {return Object.fromEntries(recognitions.map(key=>[key,[]]));}
function frozen(value:unknown):void {if(value!==null&&typeof value==='object'){expect(Object.isFrozen(value)).toBe(true);for(const child of Object.values(value))frozen(child);}}
function unavailable(result:CostRecognitionPartitionResult,code:CostRecognitionPartitionFailureCode):void {
 expect(result).toMatchObject({status:'unavailable',code,groups:null,issues:null,costAdmission:'not-evaluated',reconciliation:'not-evaluated'});
 if(result.status!=='unavailable')throw new Error('Falha da coleção esperada');
 expect(result.reason.trim().length).toBeGreaterThan(0);frozen(result);
}
describe('Índice estrutural de reconhecimento — orçamento e preservação',()=>{
 for(const budget of [-1,NaN,Infinity,-Infinity,0.5,Number.MAX_SAFE_INTEGER+1])it('budget inválido '+String(budget)+' precede input',()=>{
  const revoked=Proxy.revocable([],{});revoked.revoke();
  expect(()=>Array.isArray(revoked.proxy)).toThrow();
  unavailable(partitionCostRecognitionMetadata(revoked.proxy,budget),'invalid-budget');
 });
 const roots:readonly unknown[]=[null,undefined,{},'object',false,1,()=>null,{get length(){throw new Error('Não duck-type a coleção');}}];
 for(const[index,root]of roots.entries())it('raiz inválida '+index,()=>unavailable(partitionCostRecognitionMetadata(root,1),'invalid-cost-collection'));
 const badLengths:readonly unknown[]=[undefined,'1',-1,NaN,Infinity,0.5,Number.MAX_SAFE_INTEGER+1];
 for(const[index,length]of badLengths.entries())it('length inválido '+index+' sem elementos',()=>{
  let lengths=0,elements=0;
  const watched=new Proxy([],{
   get(target,key):unknown {if(key==='length'){lengths++;return length;}elements++;throw new Error('Não ler elementos; tamanho real '+target.length);}
  });
  unavailable(partitionCostRecognitionMetadata(watched,Number.MAX_SAFE_INTEGER),'invalid-cost-collection');
  expect(lengths).toBe(1);expect(elements).toBe(0);
 });
 for(const budget of [0,1])it('overlimit '+budget+' não trunca prefixo',()=>{
  let lengths=0,elements=0;
  const watched=new Proxy([item('a','planned-outflow'),item('b','actual-payment')],{
   get(target,key):unknown {if(key==='length'){lengths++;return target.length;}elements++;throw new Error('Prefixo não pode ser examinado; tamanho '+target.length);}
  });
  unavailable(partitionCostRecognitionMetadata(watched,budget),'collection-limit-exceeded');
  expect(lengths).toBe(1);expect(elements).toBe(0);
 });
 for(const budget of [0,Number.MAX_SAFE_INTEGER])it('array vazio com orçamento válido '+budget,()=>{
  const input:unknown[]=[];const result=partitionCostRecognitionMetadata(input,budget);
  expect(result).toEqual({status:'partitioned',groups:emptyGroups(),issues:[],costAdmission:'not-evaluated',reconciliation:'not-evaluated'});
  frozen(result);expect(Object.isFrozen(input)).toBe(false);
 });
 it('quatro grupos preservam índices, ordem, duplicatas e snapshots próprios',()=>{
  const first=item(' z ','planned-outflow'),shared=item(' z ','actual-payment',' event ',' reserve ');
  const input=[first,shared,item(' reserve ','planned-reserve'),item(' a ','planned-outflow',' event ',' reserve '),item(' econ ','economic-accrual',null,' reserve '),shared,first];
  const groups={
   'planned-outflow':[{index:0,metadata:captured(' z ','planned-outflow')},{index:3,metadata:captured(' a ','planned-outflow',' event ',' reserve ')},{index:6,metadata:captured(' z ','planned-outflow')}],
   'planned-reserve':[{index:2,metadata:captured(' reserve ','planned-reserve')}],
   'actual-payment':[{index:1,metadata:captured(' z ','actual-payment',' event ',' reserve ')},{index:5,metadata:captured(' z ','actual-payment',' event ',' reserve ')}],
   'economic-accrual':[{index:4,metadata:captured(' econ ','economic-accrual',null,' reserve ')}]
  };
  const expected={status:'partitioned',groups,issues:[],costAdmission:'not-evaluated',reconciliation:'not-evaluated'},before=JSON.stringify(input);
  const result=partitionCostRecognitionMetadata(input,7),again=partitionCostRecognitionMetadata(input,7);
  expect(result).toEqual(expected);expect(again).toEqual(expected);frozen(result);frozen(again);
  if(result.status==='unavailable'||again.status==='unavailable')throw new Error('Partições esperadas');
  expect(result.groups).not.toBe(again.groups);for(const key of recognitions)expect(result.groups[key]).not.toBe(again.groups[key]);
  expect(JSON.stringify(input)).toBe(before);expect(Object.isFrozen(input)).toBe(false);for(const value of input)expect(Object.isFrozen(value)).toBe(false);
  const snapshot=JSON.stringify(result);for(const value of input)Object.assign(value,{id:'changed',recognition:'unknown',eventId:'changed',reconcilesReserveId:null});input.push(item('new','planned-outflow'));
  expect(JSON.stringify(result)).toBe(snapshot);
 });
 it('sparse e inválidos ficam em issues e não impedem registro posterior',()=>{
  const input:unknown[]=[];input.length=5;input[0]=item('r','planned-reserve');input[2]={id:'bad',recognition:'unknown',eventId:null,reconcilesReserveId:null};input[4]=item('p','actual-payment');
  const result=partitionCostRecognitionMetadata(input,5);
  expect(result.status).toBe('partial');if(result.status==='unavailable')throw new Error('Resultado parcial esperado');
  expect(result.groups).toEqual({...emptyGroups(),'planned-reserve':[{index:0,metadata:captured('r','planned-reserve')}],'actual-payment':[{index:4,metadata:captured('p','actual-payment')}]});
  expect(result.issues.map(x=>({index:x.index,field:x.diagnostic.field,code:x.diagnostic.code}))).toEqual([{index:1,field:null,code:'invalid-recognition-metadata'},{index:2,field:'recognition',code:'invalid-recognition-metadata'},{index:3,field:null,code:'invalid-recognition-metadata'}]);
  for(const issue of result.issues){expect(issue.diagnostic.reason.trim().length).toBeGreaterThan(0);expect(issue.diagnostic.costAdmission).toBe('not-evaluated');expect(issue.diagnostic.reconciliation).toBe('not-evaluated');}
  expect(result.costAdmission).toBe('not-evaluated');expect(result.reconciliation).toBe('not-evaluated');frozen(result);
 });
 it('coleção totalmente inválida é partial, não cobertura vazia',()=>{
  const result=partitionCostRecognitionMetadata([undefined,null,{},0],4);
  expect(result.status).toBe('partial');if(result.status==='unavailable')throw new Error('Resultado parcial esperado');
  expect(result.groups).toEqual(emptyGroups());expect(result.issues.map(x=>x.index)).toEqual([0,1,2,3]);
  expect(result.costAdmission).toBe('not-evaluated');expect(result.reconciliation).toBe('not-evaluated');frozen(result);
 });
 it('length e cada índice/helper são observados uma vez; sem iterator/freeze de entrada',()=>{
  const raw=[item('a','planned-outflow'),{id:'bad',recognition:'unknown',eventId:null,reconcilesReserveId:null},item('c','economic-accrual')];
  const reads:Record<CostRecognitionMetadataField,number>[]=raw.map(()=>({id:0,recognition:0,eventId:0,reconcilesReserveId:0}));
  let freezeAttempts=0,lengthReads=0;const indexReads=[0,0,0];
  const records=raw.map((record,index)=>{
   const counters=reads[index];if(!counters)throw new Error('Contadores ausentes');
   return new Proxy(record,{
    get(target,key):unknown {if(key!=='id'&&key!=='recognition'&&key!=='eventId'&&key!=='reconcilesReserveId')throw new Error('Campo extra');counters[key]++;if(counters[key]>1)throw new Error('Helper/metadata repetido');return target[key];},
    preventExtensions():never {freezeAttempts++;throw new Error('Não congelar item');}
   });
  });
  const watched=new Proxy(records,{
   get(target,key):unknown {
    if(key==='length'){lengthReads++;if(lengthReads>1)throw new Error('Length repetido');return target.length;}
    if(key!=='0'&&key!=='1'&&key!=='2')throw new Error('Não usar iterator ou método do input');
    const index=Number(key);indexReads[index]=(indexReads[index]??0)+1;if(indexReads[index]!==1)throw new Error('Índice repetido');
    const value=target[index];if(!value)throw new Error('Fixture ausente');return value;
   },
   preventExtensions():never {freezeAttempts++;throw new Error('Não congelar coleção');}
  });
  const result=partitionCostRecognitionMetadata(watched,3);
  expect(result.status).toBe('partial');if(result.status==='unavailable')throw new Error('Resultado parcial esperado');
  expect(result.groups).toEqual({...emptyGroups(),'planned-outflow':[{index:0,metadata:captured('a','planned-outflow')}],'economic-accrual':[{index:2,metadata:captured('c','economic-accrual')}]});
  expect(result.issues.map(x=>({index:x.index,field:x.diagnostic.field}))).toEqual([{index:1,field:'recognition'}]);
  expect(lengthReads).toBe(1);expect(indexReads).toEqual([1,1,1]);expect(reads).toEqual([{id:1,recognition:1,eventId:1,reconcilesReserveId:1},{id:1,recognition:1,eventId:0,reconcilesReserveId:0},{id:1,recognition:1,eventId:1,reconcilesReserveId:1}]);
  expect(freezeAttempts).toBe(0);expect(Object.isFrozen(records)).toBe(false);for(const record of raw)expect(Object.isFrozen(record)).toBe(false);frozen(result);
 });
});
