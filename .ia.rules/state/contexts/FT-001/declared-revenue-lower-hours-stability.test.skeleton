import {calculateExactProduct} from './exact-product';
import {inspectExactLimits} from './exact-budget';
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueLowerDistance,type RevenueLower} from './declared-revenue-lower-distance';
const limits={maxInputLength:256,maxDigits:64};
const declaration:DeclaredProportionalDistanceLink={
  "kind": "declared-proportional-total-distance",
  "id": " link ",
  "reason": " hipótese explícita ",
  "provenance": {
    "kind": "illustrative-hypothesis",
    "source": " Premissa sintética, sem prova física ",
    "date": null,
    "competence": null,
    "scope": {
      "kind": "vehicle",
      "vehicleId": "v"
    },
    "reliability": "conditional"
  },
  "creditedRevenuePerTotalKilometerParameterId": "r",
  "connectedHoursPerTotalKilometerParameterId": "t"
};
const parameters:NumericParameter[]=[
  {
    "id": "r",
    "name": "Coeficiente sintético",
    "unit": "BRL/km",
    "category": "fixture",
    "input": {
      "status": "provided",
      "value": "1.25"
    },
    "provenance": {
      "kind": "illustrative-hypothesis",
      "source": " Premissa sintética, sem prova física ",
      "date": null,
      "competence": null,
      "scope": {
        "kind": "vehicle",
        "vehicleId": "v"
      },
      "reliability": "conditional"
    },
    "required": true,
    "constraints": {
      "minimum": "0",
      "maximum": null,
      "minimumInclusive": true,
      "maximumInclusive": true
    },
    "dependencies": []
  },
  {
    "id": "t",
    "name": "Coeficiente sintético",
    "unit": "h/km",
    "category": "fixture",
    "input": {
      "status": "provided",
      "value": ".5"
    },
    "provenance": {
      "kind": "illustrative-hypothesis",
      "source": " Premissa sintética, sem prova física ",
      "date": null,
      "competence": null,
      "scope": {
        "kind": "scenario",
        "scenarioId": "s"
      },
      "reliability": "conditional"
    },
    "required": true,
    "constraints": {
      "minimum": "0",
      "maximum": null,
      "minimumInclusive": true,
      "maximumInclusive": true
    },
    "dependencies": []
  }
];
const context={"vehicleId":"v","scenarioId":"s"};
import {projectDeclaredRevenueLowerHours} from './declared-revenue-lower-hours';

describe('Limite inferior de receita em horas conectadas',()=>{
it("converte mínimo em horas com oráculos racionais independentes",()=>{
    const cases=[{revenue:{numerator:"15",denominator:"1"},hours:{numerator:"6",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},hours:{numerator:"3",denominator:"5"}}];
    for(const fixture of cases){
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:fixture.revenue,
      infimumCreditedRevenue:fixture.revenue,
      minimumAttained:true
    };
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
 expect(link.time.status).toBe("positive");
 expect(link.time.value).toStrictEqual({numerator:"1",denominator:"2"});
    const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
 expect(distance.status).toBe("conditional");
 if(distance.status!=="conditional")throw new Error("expected conditional distance");
 const result=projectDeclaredRevenueLowerHours(distance,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(true);
    expect(result.minimumConnectedHours).toStrictEqual(fixture.hours);
    expect(result.infimumConnectedHours).toStrictEqual(fixture.hours);
    expect(result.minimumCalculation).toStrictEqual({status:"ready",value:fixture.hours});
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:fixture.hours});
    expect(result.dependencies).toBeNull();
    expect(result.sourceDistance).toBe(distance);
 expect(result.sourceDistance.sourceLower).toBe(lower);
    expect(result.sourceDistance.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.minimumCalculation).not.toBeNull();
    if(result.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(result.minimumConnectedHours).toBe(result.minimumCalculation.value);
    expect(result.infimumConnectedHours).toBe(result.infimumCalculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      timeBasis:"connected-time",units:{sourceDistance:"km",minimumConnectedHours:"h",infimumConnectedHours:"h"}
    });
    }
  });
it("preserva ínfimo zero em horas sem inventar mínimo",()=>{
    const lower:RevenueLower={
      case:"all-positive",
      minimumCreditedRevenue:null,
      infimumCreditedRevenue:{numerator:"0",denominator:"1"},
      minimumAttained:false
    };
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
 expect(link.time.status).toBe("positive");
 expect(link.time.value).toStrictEqual({numerator:"1",denominator:"2"});
    const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
 expect(distance.status).toBe("conditional");
 if(distance.status!=="conditional")throw new Error("expected conditional distance");
 const result=projectDeclaredRevenueLowerHours(distance,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(false);
    expect(result.minimumConnectedHours).toBeNull();
    expect(result.infimumConnectedHours).toStrictEqual({numerator:"0",denominator:"1"});
    expect(result.minimumCalculation).toBeNull();
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"0",denominator:"1"}});
    expect(result.dependencies).toBeNull();
    expect(result.sourceDistance).toBe(distance);
 expect(result.sourceDistance.sourceLower).toBe(lower);
    expect(result.sourceDistance.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      timeBasis:"connected-time",units:{sourceDistance:"km",minimumConnectedHours:"h",infimumConnectedHours:"h"}
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(lower)).toBe(false);
    expect(result.infimumConnectedHours).toBe(result.infimumCalculation.value);
  });

it("preserva K disponível e diagnostica dependência temporal nas horas",()=>{
const cases:{parameters:NumericParameter[]}[]=[
 {parameters:parameters.filter(p=>p.id!=='t')},
 {parameters:parameters.map(p=>p.id==='t'?{...p,input:{status:'provided',value:'0'}}:p)},
 {parameters:parameters.map(p=>p.id==='t'?{...p,input:{status:'provided',value:'-1'}}:p)},
 {parameters:parameters.map(p=>p.id==='t'?{...p,unit:'BRL/km'}:p)}
];
for(const fixture of cases){

    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:{numerator:"15",denominator:"1"},
      infimumCreditedRevenue:{numerator:"15",denominator:"1"},
      minimumAttained:true
    };
    const parametersWithoutT=fixture.parameters;
    const link=resolveDeclaredProportionalDistanceLink(declaration,parametersWithoutT,limits,context);
    expect(link.status).toBe("partial");
    if(link.status!=="partial")throw new Error("expected partial link");
    expect(link.time.status).toBe("unavailable");
    expect(link.revenue.status).toBe("positive");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.dependencies).toStrictEqual(["connected-time-rate"]);
    const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(distance.status).toBe("conditional");
    if(distance.status!=="conditional")throw new Error("expected conditional projection");
    expect(distance.minimumAttained).toBe(true);
    expect(distance.minimumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
    expect(distance.infimumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
    expect(distance.minimumCalculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
    expect(distance.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
    expect(distance.dependencies).toBeNull();
    expect(distance.sourceLower).toBe(lower);
    expect(distance.link).toBe(link);
    expect(distance).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    expect(Object.isFrozen(distance)).toBe(true);
    expect(distance.minimumCalculation).not.toBeNull();
    if(distance.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(distance.minimumTotalDistance).toBe(distance.minimumCalculation.value);
    expect(distance.infimumTotalDistance).toBe(distance.infimumCalculation.value);
  
 if(link.time.status!=='unavailable')throw new Error('expected unavailable time');
 const result=projectDeclaredRevenueLowerHours(distance,limits);
 expect(result.status).toBe('unavailable');
 if(result.status!=='unavailable')throw new Error('expected unavailable hours');
 expect(result.code).toBe('dependency-unavailable');
 expect(result.dependencies).toStrictEqual(['connected-time-rate']);
 expect(result.reason.length).toBeGreaterThan(0);
 expect(result.minimumConnectedHours).toBeNull();expect(result.infimumConnectedHours).toBeNull();expect(result.minimumAttained).toBeNull();
 expect(result.minimumCalculation).toBeNull();expect(result.infimumCalculation).toBeNull();
 expect(result.sourceDistance).toBe(distance);expect(result.sourceDistance.link.time).toBe(link.time);
 expect(result.sourceDistance.link.time).toMatchObject({status:'unavailable',code:link.time.code,reason:link.time.reason});
 expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(result.dependencies)).toBe(true);

}
});

it('preserva falha anterior da distância antes de acessar o LINK',()=>{
 const lower:RevenueLower={case:'minimum',minimumCreditedRevenue:{numerator:'15',denominator:'1'},infimumCreditedRevenue:{numerator:'15',denominator:'1'},minimumAttained:true};
 const validLink=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
 const resourceParameters:NumericParameter[]=parameters.map(p=>p.id==='r'?{...p,input:{status:'provided',value:'.125'}}:p);
 const resourceLink=resolveDeclaredProportionalDistanceLink(declaration,resourceParameters,limits,context);
 const nine:RevenueLower={case:'minimum',minimumCreditedRevenue:{numerator:'9',denominator:'1'},infimumCreditedRevenue:{numerator:'9',denominator:'1'},minimumAttained:true};
 const cases=[
  {name:'missing-r',distance:projectDeclaredRevenueLowerDistance(lower,resolveDeclaredProportionalDistanceLink(declaration,parameters.filter(p=>p.id!=='r'),limits,context),limits),code:'dependency-unavailable'},
  {name:'invalid-link',distance:projectDeclaredRevenueLowerDistance(lower,resolveDeclaredProportionalDistanceLink({...declaration,kind:'invalid'},parameters,limits,context),limits),code:'dependency-unavailable'},
  {name:'producer-budget',distance:projectDeclaredRevenueLowerDistance(lower,validLink,{...limits,maxDigits:0}),code:'invalid-budget'},
  {name:'producer-resource',distance:projectDeclaredRevenueLowerDistance(nine,resourceLink,{...limits,maxDigits:1}),code:'calculation-unavailable'}
 ];
 for(const fixture of cases){
  const distance=fixture.distance;
  expect(distance.status).toBe('unavailable');
  if(distance.status!=='unavailable')throw new Error('expected unavailable source distance');
  expect(distance.code).toBe(fixture.code);expect(distance.reason.length).toBeGreaterThan(0);
  if(fixture.name==='producer-resource'){
   const native=distance.infimumCalculation;
   expect(native).not.toBeNull();
   if(native===null||native.status!=='unavailable')throw new Error('expected native resource diagnostic');
   expect(native.code).toBe('resource-budget');expect(native.reason.length).toBeGreaterThan(0);
  }
  let linkReads=0;
  const guarded=new Proxy(distance,{get(target,key,receiver){if(key==='link')linkReads++;return Reflect.get(target,key,receiver);}});
  const result=projectDeclaredRevenueLowerHours(guarded,limits);
  expect(linkReads).toBe(0);
  expect(result.status).toBe('unavailable');
  if(result.status!=='unavailable')throw new Error('expected source-dependent hours');
  expect(result.code).toBe('dependency-unavailable');expect(result.reason).toBe(distance.reason);
  expect(result.dependencies).toStrictEqual(['distance']);
  expect(result.minimumConnectedHours).toBeNull();expect(result.infimumConnectedHours).toBeNull();expect(result.minimumAttained).toBeNull();
  expect(result.minimumCalculation).toBeNull();expect(result.infimumCalculation).toBeNull();
  expect(result.sourceDistance).toBe(guarded);
  expect(result.sourceDistance.minimumCalculation).toBe(distance.minimumCalculation);
  expect(result.sourceDistance.infimumCalculation).toBe(distance.infimumCalculation);
  expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(result.dependencies)).toBe(true);
 }
});

it('preserva diagnóstico próprio quando o produto temporal excede recursos',()=>{
 const lower:RevenueLower={case:'minimum',minimumCreditedRevenue:{numerator:'9',denominator:'1'},infimumCreditedRevenue:{numerator:'9',denominator:'1'},minimumAttained:true};
 const configured:NumericParameter[]=parameters.map(p=>p.id==='r'?{...p,input:{status:'provided',value:'1'}}:p.id==='t'?{...p,input:{status:'provided',value:'8'}}:p);
 const link=resolveDeclaredProportionalDistanceLink(declaration,configured,limits,context);
 expect(link.status).toBe('parameters-checked');
 if(link.status!=='parameters-checked')throw new Error('expected checked temporal link');
 expect(link.time.value).toStrictEqual({numerator:'8',denominator:'1'});
 const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
 expect(distance.status).toBe('conditional');
 if(distance.status!=='conditional')throw new Error('expected available source distance');
 expect(distance.infimumTotalDistance).toStrictEqual({numerator:'9',denominator:'1'});
 const policy={...limits,maxDigits:1};
 const native=calculateExactProduct('multiply',{numerator:'9',denominator:'1'},{numerator:'8',denominator:'1'},policy);
 expect(native.status).toBe('unavailable');
 if(native.status!=='unavailable')throw new Error('expected native temporal resource failure');
 expect(native.code).toBe('resource-budget');expect(native.reason.length).toBeGreaterThan(0);
 const result=projectDeclaredRevenueLowerHours(distance,policy);
 expect(result.status).toBe('unavailable');
 if(result.status!=='unavailable')throw new Error('expected unavailable hours calculation');
 expect(result.code).toBe('calculation-unavailable');expect(result.reason).toBe(native.reason);
 expect(result.infimumCalculation).toStrictEqual(native);expect(result.minimumCalculation).toBeNull();
 expect(result.minimumConnectedHours).toBeNull();expect(result.infimumConnectedHours).toBeNull();expect(result.minimumAttained).toBeNull();expect(result.dependencies).toBeNull();
 expect(result.sourceDistance).toBe(distance);expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(policy)).toBe(false);
});
it('rejeita orçamento próprio antes de acessar propriedades da distância',()=>{
 const lower:RevenueLower={case:'minimum',minimumCreditedRevenue:{numerator:'15',denominator:'1'},infimumCreditedRevenue:{numerator:'15',denominator:'1'},minimumAttained:true};
 const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
 const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
 expect(distance.status).toBe('conditional');
 const cases=[{maxInputLength:0,maxDigits:64},{maxInputLength:256,maxDigits:0}];
 for(const fixture of cases){
  const expected=inspectExactLimits(fixture);
  expect(expected.valid).toBe(false);
  if(expected.valid)throw new Error('expected invalid own budget');
  let lengthReads=0,digitReads=0,sourceReads=0;
  const policy={get maxInputLength(){lengthReads++;return fixture.maxInputLength;},get maxDigits(){digitReads++;return fixture.maxDigits;}};
  const guarded=new Proxy(distance,{get(target,key,receiver){sourceReads++;return Reflect.get(target,key,receiver);}});
  const result=projectDeclaredRevenueLowerHours(guarded,policy);
  expect(sourceReads).toBe(0);expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
  expect(result.status).toBe('unavailable');
  if(result.status!=='unavailable')throw new Error('expected invalid own budget result');
  expect(result.code).toBe('invalid-budget');expect(result.reason).toBe(expected.reason);
  expect(result.minimumConnectedHours).toBeNull();expect(result.infimumConnectedHours).toBeNull();expect(result.minimumAttained).toBeNull();
  expect(result.minimumCalculation).toBeNull();expect(result.infimumCalculation).toBeNull();expect(result.dependencies).toBeNull();
  expect(result.sourceDistance).toBe(guarded);expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(policy)).toBe(false);
 }
});

it('preserva entradas e snapshots de horas com JSON determinístico',()=>{
 const cases=['minimum','zero','dependency','budget','resource'];
 for(const mode of cases){
  const amount={numerator:mode==='resource'?'9':'15',denominator:'1'};
  const lower:RevenueLower=mode==='zero'?{case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false}:{case:'minimum',minimumCreditedRevenue:amount,infimumCreditedRevenue:amount,minimumAttained:true};
  const configured:NumericParameter[]=mode==='dependency'?parameters.filter(p=>p.id!=='t'):mode==='resource'?parameters.map(p=>p.id==='r'?{...p,input:{status:'provided',value:'1'}}:p.id==='t'?{...p,input:{status:'provided',value:'8'}}:p):parameters;
  const link=resolveDeclaredProportionalDistanceLink(declaration,configured,limits,context);
  const distance=projectDeclaredRevenueLowerDistance(lower,link,limits);
  expect(distance.status).toBe('conditional');
  const policy={maxInputLength:256,maxDigits:mode==='budget'?0:mode==='resource'?1:64};
  const before=JSON.stringify({lower,link,distance,policy});
  const first=projectDeclaredRevenueLowerHours(distance,policy),second=projectDeclaredRevenueLowerHours(distance,policy);
  expect(first).toStrictEqual(second);expect(JSON.parse(JSON.stringify(first))).toStrictEqual(first);
  expect(JSON.stringify({lower,link,distance,policy})).toBe(before);
  expect(first.status).toBe(mode==='minimum'||mode==='zero'?'conditional':'unavailable');
  if(first.status==='unavailable')expect(first.code).toBe(mode==='budget'?'invalid-budget':mode==='resource'?'calculation-unavailable':'dependency-unavailable');
  expect(first.sourceDistance).toBe(distance);expect(first.sourceDistance.sourceLower).toBe(lower);
  expect(Object.isFrozen(first)).toBe(true);expect(Object.isFrozen(first.units)).toBe(true);
  if(first.dependencies!==null)expect(Object.isFrozen(first.dependencies)).toBe(true);
  for(const calculation of [first.minimumCalculation,first.infimumCalculation])if(calculation!==null){expect(Object.isFrozen(calculation)).toBe(true);if(calculation.status==='ready')expect(Object.isFrozen(calculation.value)).toBe(true);}
  expect(Object.isFrozen(amount)).toBe(false);expect(Object.isFrozen(policy)).toBe(false);
  const owned=(value:ReturnType<typeof projectDeclaredRevenueLowerHours>)=>{const {sourceDistance,...snapshot}=value;expect(sourceDistance).toBe(distance);return JSON.stringify(snapshot);};
  const signature=owned(first);
  amount.numerator='99';policy.maxDigits=2;policy.maxInputLength=32;
  expect(owned(first)).toBe(signature);
 }
});
});
