/** MPL-2.0; FT45.4; expectativas do tipo canônico CostRecognition e contrato45.2, não da implementação. Captura estrutural não admite custo/reconciliação. */
import {describe,expect,it} from 'vitest';
import type {CostRecognition} from './model';
import {inspectCostRecognitionMetadata,type CostRecognitionMetadataField,type CostRecognitionMetadataResult} from './cost-recognition-metadata';
const recognitions: readonly CostRecognition[] = ["planned-outflow","planned-reserve","actual-payment","economic-accrual"];

const fields: readonly CostRecognitionMetadataField[] = ['id','recognition','eventId','reconcilesReserveId'];
function metadata(recognition:CostRecognition,eventId:string|null,reserveId:string|null):Record<string,unknown> {
  return {id:' cost ',recognition,eventId,reconcilesReserveId:reserveId};
}
function unavailable(result:CostRecognitionMetadataResult,field:CostRecognitionMetadataField|null):void {
  expect(result).toMatchObject({status:'unavailable',code:'invalid-recognition-metadata',field,costAdmission:'not-evaluated',reconciliation:'not-evaluated'});
  if(result.status!=='unavailable')throw new Error('Falha estrutural esperada');
  expect(result.reason.trim().length).toBeGreaterThan(0);
  expect(Object.isFrozen(result)).toBe(true);
}
describe('Metadados de reconhecimento — contrato independente',()=>{
  const events:readonly(string|null)[]=[null,' event '],reserves:readonly(string|null)[]=[null,' reserve '];
  for(const recognition of recognitions)for(const eventId of events)for(const reconcilesReserveId of reserves) {
    it('captura '+recognition+'/'+String(eventId)+'/'+String(reconcilesReserveId),()=>{
      const input=metadata(recognition,eventId,reconcilesReserveId);
      const expected={status:'captured',costItemId:' cost ',recognition,eventId,reconcilesReserveId,costAdmission:'not-evaluated',reconciliation:'not-evaluated'};
      expect(Object.isFrozen(input)).toBe(false);
      const before=JSON.stringify(input),result=inspectCostRecognitionMetadata(input);
      expect(result).toEqual(expected);expect(Object.isFrozen(result)).toBe(true);
      expect(JSON.stringify(input)).toBe(before);expect(Object.isFrozen(input)).toBe(false);
      Object.assign(input,{id:'changed',recognition:'unknown',eventId:'changed',reconcilesReserveId:'changed'});
      expect(result).toEqual(expected);
    });
  }
  const rules:readonly{field:CostRecognitionMetadataField;values:readonly unknown[]}[]=[
    {field:'id',values:[undefined,null,0,false,{},[],'',' \t']},
    {field:'recognition',values:[undefined,null,0,false,{},[],'','unknown','actual-payment ',' ACTUAL-PAYMENT']},
    {field:'eventId',values:[undefined,0,false,{},[],'',' \t']},
    {field:'reconcilesReserveId',values:[undefined,0,false,{},[],'',' \t']}
  ];
  for(const rule of rules) {
    for(const [index,value]of rule.values.entries())it(rule.field+' inválido '+index,()=>{
      const input=metadata('planned-outflow',null,null);input[rule.field]=value;
      unavailable(inspectCostRecognitionMetadata(input),rule.field);
    });
    it(rule.field+' omitido difere de null',()=>{
      const input=metadata('planned-outflow',null,null);Reflect.deleteProperty(input,rule.field);
      unavailable(inspectCostRecognitionMetadata(input),rule.field);
    });
  }
  const roots:readonly unknown[]=[null,undefined,0,'object',true,()=>null,Object.assign([],metadata('planned-outflow',null,null))];
  for(const [index,root]of roots.entries())it('raiz inválida '+index,()=>unavailable(inspectCostRecognitionMetadata(root),null));
  const stops:readonly(CostRecognitionMetadataField|null)[]=[null,...fields];
  for(const failedField of stops)it('ordem/uma leitura/'+String(failedField),()=>{
    const target=metadata('planned-outflow',null,null);
    if(failedField!==null)target[failedField]=0;
    const stopIndex=failedField===null?fields.length-1:fields.indexOf(failedField);
    const reads:Record<CostRecognitionMetadataField,number>={id:0,recognition:0,eventId:0,reconcilesReserveId:0};
    let freezeAttempts=0;
    const watched=new Proxy(target,{
      get(object,key):unknown {
        if(key!=='id'&&key!=='recognition'&&key!=='eventId'&&key!=='reconcilesReserveId')throw new Error('Campo fora do contrato');
        reads[key]++;
        if(reads[key]>1||fields.indexOf(key)>stopIndex)throw new Error('Leitura repetida ou posterior à falha');
        return object[key];
      },
      preventExtensions():never {freezeAttempts++;throw new Error('Não congelar entrada');}
    });
    const result=inspectCostRecognitionMetadata(watched);
    if(failedField===null)expect(result).toEqual({status:'captured',costItemId:' cost ',recognition:'planned-outflow',eventId:null,reconcilesReserveId:null,costAdmission:'not-evaluated',reconciliation:'not-evaluated'});
    else unavailable(result,failedField);
    expect(Object.isFrozen(result)).toBe(true);
    for(const [index,field]of fields.entries())expect(reads[field]).toBe(index<=stopIndex?1:0);
    expect(freezeAttempts).toBe(0);expect(Object.isFrozen(target)).toBe(false);
  });
});
