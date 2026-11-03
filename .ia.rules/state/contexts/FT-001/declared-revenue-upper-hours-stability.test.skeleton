import {calculateExactProduct} from './exact-product';
import {inspectExactLimits} from './exact-budget';
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueUpperDistance,type RevenueUpper} from './declared-revenue-upper-distance';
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
import {projectDeclaredRevenueUpperHours} from './declared-revenue-upper-hours';

describe('Extremo superior de receita em horas conectadas',()=>{
it("converte teto finito em horas com oráculos racionais independentes",()=>{
    const cases=[{revenue:{numerator:"15",denominator:"1"},hours:{numerator:"6",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},hours:{numerator:"3",denominator:"5"}}];
    for(const fixture of cases){
    const upper:RevenueUpper={case:"bounded",lower:{case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false},maximumCreditedRevenue:fixture.revenue,maximumAttained:true};
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
 expect(link.time.status).toBe("positive");
 expect(link.time.value).toStrictEqual({numerator:"1",denominator:"2"});
    const distance=projectDeclaredRevenueUpperDistance(upper,link,limits);
 expect(distance.status).toBe("conditional");
 if(distance.status!=="conditional")throw new Error("expected conditional distance");
 const result=projectDeclaredRevenueUpperHours(distance,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.upperBound).toBe("finite");
    if(result.upperBound!=="finite")throw new Error("expected finite");
    expect(result.maximumAttained).toBe(true);
    expect(result.maximumConnectedHours).toStrictEqual(fixture.hours);
    expect(result.calculation).toStrictEqual({status:"ready",value:fixture.hours});
    expect(result.dependencies).toBeNull();
    expect(result.sourceDistance).toBe(distance);
 expect(result.sourceDistance.sourceUpper).toBe(upper);
    expect(Object.isFrozen(upper)).toBe(false);
    expect(result.sourceDistance.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(result.units)).toBe(true);
    expect(result.maximumConnectedHours).toBe(result.calculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"upper-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      timeBasis:"connected-time",units:{sourceDistance:"km",maximumConnectedHours:"h"}
    });
    }
  });
it("preserva ausência de teto em horas com os dois limites inferiores canônicos",()=>{
    const cases:RevenueUpper["lower"][]=[
      {case:"minimum",minimumCreditedRevenue:{numerator:"15",denominator:"1"},infimumCreditedRevenue:{numerator:"15",denominator:"1"},minimumAttained:true},
      {case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false}
    ];
    for(const lower of cases){
      const upper:RevenueUpper={case:"unbounded",lower,maximumCreditedRevenue:null,maximumAttained:false};
      const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
      expect(link.status).toBe("parameters-checked");
      if(link.status!=="parameters-checked")throw new Error("expected checked link");
      expect(link.scopeMatch.status).toBe("scope-matched");
      expect(link.revenue.status).toBe("positive");
 expect(link.time.status).toBe("positive");
 expect(link.time.value).toStrictEqual({numerator:"1",denominator:"2"});
      const distance=projectDeclaredRevenueUpperDistance(upper,link,limits);
 expect(distance.status).toBe("conditional");
 if(distance.status!=="conditional")throw new Error("expected conditional distance");
 const result=projectDeclaredRevenueUpperHours(distance,limits);
      expect(result.status).toBe("conditional");
      if(result.status!=="conditional")throw new Error("expected conditional");
      expect(result.upperBound).toBe("unbounded");
      expect(result.maximumConnectedHours).toBeNull();
      expect(result.maximumAttained).toBe(false);
      expect(result.calculation).toBeNull();
      expect(result.dependencies).toBeNull();
      expect(result.sourceDistance).toBe(distance);
 expect(result.sourceDistance.sourceUpper).toBe(upper);
      expect(result.sourceDistance.link).toBe(link);
      expect(Object.isFrozen(upper)).toBe(false);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.units)).toBe(true);
      expect(result).toMatchObject({kind:"projection",boundKind:"upper-only",revenueDomain:"strictly-positive",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",distanceBasis:"total-distance",timeBasis:"connected-time",units:{sourceDistance:"km",maximumConnectedHours:"h"}});
    }
  });

it("diagnostica dependência temporal antes de converter teto finito ou ausente",()=>{
const lower:RevenueUpper["lower"]={case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false};

const configurations:NumericParameter[][]=[
 parameters.filter(p=>p.id!=='t'),
 parameters.map(p=>p.id==='t'?{...p,input:{status:'provided',value:'0'}}:p),
 parameters.map(p=>p.id==='t'?{...p,input:{status:'provided',value:'-1'}}:p),
 parameters.map(p=>p.id==='t'?{...p,unit:'BRL/km'}:p)
];
const cases=[{index:0,bounded:true},{index:0,bounded:false},{index:1,bounded:true},{index:1,bounded:false},{index:2,bounded:true},{index:2,bounded:false},{index:3,bounded:true},{index:3,bounded:false}];
for(const fixture of cases){
 const configured=configurations[fixture.index];if(configured===undefined)throw new Error('missing temporal fixture');
 const upper:RevenueUpper=fixture.bounded?{case:'bounded',lower,maximumCreditedRevenue:{numerator:'15',denominator:'1'},maximumAttained:true}:{case:'unbounded',lower,maximumCreditedRevenue:null,maximumAttained:false};
 const link=resolveDeclaredProportionalDistanceLink(declaration,configured,limits,context);
expect(link.status).toBe("partial");
if(link.status!=="partial")throw Error("expected partial link");
expect(link.time.status).toBe("unavailable");
expect(link.revenue.status).toBe("positive");
expect(link.scopeMatch.status).toBe("scope-matched");
expect(link.dependencies).toStrictEqual(["connected-time-rate"]);

      const distance=projectDeclaredRevenueUpperDistance(upper,link,limits);
      expect(distance.status).toBe("conditional");
      if(distance.status!=="conditional")throw Error("expected conditional");
      expect(distance.dependencies).toBeNull();
      expect(distance.sourceUpper).toBe(upper);
      expect(distance.link).toBe(link);
      if(upper.case==="bounded"){
        expect(distance.upperBound).toBe("finite");
        if(distance.upperBound!=="finite")throw Error("expected finite");
        expect(distance.maximumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
        expect(distance.maximumAttained).toBe(true);
        expect(distance.calculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
        expect(distance.maximumTotalDistance).toBe(distance.calculation.value);
      }else{
        expect(distance.upperBound).toBe("unbounded");
        expect(distance.maximumTotalDistance).toBeNull();
        expect(distance.maximumAttained).toBe(false);
        expect(distance.calculation).toBeNull();
      }
      expect(Object.isFrozen(distance)).toBe(true);
      expect(distance).toMatchObject({kind:"projection",boundKind:"upper-only",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated"});
    
 if(link.time.status!=='unavailable')throw new Error('expected unavailable time');
 const result=projectDeclaredRevenueUpperHours(distance,limits);
 expect(result.status).toBe('unavailable');
 if(result.status!=='unavailable')throw new Error('expected time-dependent hours');
 expect(result.code).toBe('dependency-unavailable');expect(result.dependencies).toStrictEqual(['connected-time-rate']);expect(result.reason.length).toBeGreaterThan(0);
 expect(result.upperBound).toBeNull();expect(result.maximumConnectedHours).toBeNull();expect(result.maximumAttained).toBeNull();expect(result.calculation).toBeNull();
 expect(result.sourceDistance).toBe(distance);expect(result.sourceDistance.sourceUpper).toBe(upper);expect(result.sourceDistance.link.time).toBe(link.time);
 expect(result.sourceDistance.link.time).toMatchObject({status:'unavailable',code:link.time.code,reason:link.time.reason});
 expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(result.dependencies)).toBe(true);
}

});

it('preserva falha anterior do teto em distância antes de acessar o LINK',()=>{
 const lower:RevenueUpper['lower']={case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};
 const upper:RevenueUpper={case:'bounded',lower,maximumCreditedRevenue:{numerator:'15',denominator:'1'},maximumAttained:true};
 const validLink=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
 const resourceParameters:NumericParameter[]=parameters.map(p=>p.id==='r'?{...p,input:{status:'provided',value:'.125'}}:p);
 const resourceLink=resolveDeclaredProportionalDistanceLink(declaration,resourceParameters,limits,context);
 const nine:RevenueUpper={case:'bounded',lower,maximumCreditedRevenue:{numerator:'9',denominator:'1'},maximumAttained:true};
 const cases=[
  {name:'missing-r',distance:projectDeclaredRevenueUpperDistance(upper,resolveDeclaredProportionalDistanceLink(declaration,parameters.filter(p=>p.id!=='r'),limits,context),limits),code:'dependency-unavailable'},
  {name:'invalid-link',distance:projectDeclaredRevenueUpperDistance(upper,resolveDeclaredProportionalDistanceLink({...declaration,kind:'invalid'},parameters,limits,context),limits),code:'dependency-unavailable'},
  {name:'producer-budget',distance:projectDeclaredRevenueUpperDistance(upper,validLink,{...limits,maxDigits:0}),code:'invalid-budget'},
  {name:'producer-resource',distance:projectDeclaredRevenueUpperDistance(nine,resourceLink,{...limits,maxDigits:1}),code:'calculation-unavailable'}
 ];
 for(const fixture of cases){
  const distance=fixture.distance;
  expect(distance.status).toBe('unavailable');
  if(distance.status!=='unavailable')throw new Error('expected unavailable source distance');
  expect(distance.code).toBe(fixture.code);expect(distance.reason.length).toBeGreaterThan(0);
  if(fixture.name==='producer-resource'){
   const native=distance.calculation;
   expect(native).not.toBeNull();
   if(native===null||native.status!=='unavailable')throw new Error('expected native resource diagnostic');
   expect(native.code).toBe('resource-budget');expect(native.reason.length).toBeGreaterThan(0);
  }
  let linkReads=0;
  const guarded=new Proxy(distance,{get(target,key,receiver){if(key==='link')linkReads++;return Reflect.get(target,key,receiver);}});
  const result=projectDeclaredRevenueUpperHours(guarded,limits);
  expect(linkReads).toBe(0);
  expect(result.status).toBe('unavailable');
  if(result.status!=='unavailable')throw new Error('expected source-dependent hours');
  expect(result.code).toBe('dependency-unavailable');expect(result.reason).toBe(distance.reason);
  expect(result.dependencies).toStrictEqual(['distance']);
  expect(result.upperBound).toBeNull();expect(result.maximumConnectedHours).toBeNull();expect(result.maximumAttained).toBeNull();
  expect(result.calculation).toBeNull();
  expect(result.sourceDistance).toBe(guarded);
  expect(result.sourceDistance.calculation).toBe(distance.calculation);
  expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(result.dependencies)).toBe(true);
 }
});

it('preserva diagnóstico próprio quando o produto temporal excede recursos',()=>{
 const lower:RevenueUpper['lower']={case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};
 const upper:RevenueUpper={case:'bounded',lower,maximumCreditedRevenue:{numerator:'9',denominator:'1'},maximumAttained:true};
 const configured:NumericParameter[]=parameters.map(p=>p.id==='r'?{...p,input:{status:'provided',value:'1'}}:p.id==='t'?{...p,input:{status:'provided',value:'8'}}:p);
 const link=resolveDeclaredProportionalDistanceLink(declaration,configured,limits,context);
 expect(link.status).toBe('parameters-checked');
 if(link.status!=='parameters-checked')throw new Error('expected checked temporal link');
 expect(link.time.value).toStrictEqual({numerator:'8',denominator:'1'});
 const distance=projectDeclaredRevenueUpperDistance(upper,link,limits);
 expect(distance.status).toBe('conditional');
 if(distance.status!=='conditional')throw new Error('expected available source distance');
 expect(distance.maximumTotalDistance).toStrictEqual({numerator:'9',denominator:'1'});
 const policy={...limits,maxDigits:1};
 const native=calculateExactProduct('multiply',{numerator:'9',denominator:'1'},{numerator:'8',denominator:'1'},policy);
 expect(native.status).toBe('unavailable');
 if(native.status!=='unavailable')throw new Error('expected native temporal resource failure');
 expect(native.code).toBe('resource-budget');expect(native.reason.length).toBeGreaterThan(0);
 const result=projectDeclaredRevenueUpperHours(distance,policy);
 expect(result.status).toBe('unavailable');
 if(result.status!=='unavailable')throw new Error('expected unavailable hours calculation');
 expect(result.code).toBe('calculation-unavailable');expect(result.reason).toBe(native.reason);
 expect(result.calculation).toStrictEqual(native);
 expect(result.upperBound).toBeNull();expect(result.maximumConnectedHours).toBeNull();expect(result.maximumAttained).toBeNull();expect(result.dependencies).toBeNull();
 expect(result.sourceDistance).toBe(distance);expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(policy)).toBe(false);
});
it('rejeita orçamento próprio antes de acessar propriedades da distância',()=>{
 const lower:RevenueUpper['lower']={case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};
 const upper:RevenueUpper={case:'bounded',lower,maximumCreditedRevenue:{numerator:'15',denominator:'1'},maximumAttained:true};
 const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
 const distance=projectDeclaredRevenueUpperDistance(upper,link,limits);
 expect(distance.status).toBe('conditional');
 const cases=[{maxInputLength:0,maxDigits:64},{maxInputLength:256,maxDigits:0}];
 for(const fixture of cases){
  const expected=inspectExactLimits(fixture);
  expect(expected.valid).toBe(false);
  if(expected.valid)throw new Error('expected invalid own budget');
  let lengthReads=0,digitReads=0,sourceReads=0;
  const policy={get maxInputLength(){lengthReads++;return fixture.maxInputLength;},get maxDigits(){digitReads++;return fixture.maxDigits;}};
  const guarded=new Proxy(distance,{get(target,key,receiver){sourceReads++;return Reflect.get(target,key,receiver);}});
  const result=projectDeclaredRevenueUpperHours(guarded,policy);
  expect(sourceReads).toBe(0);expect(lengthReads).toBe(1);expect(digitReads).toBe(1);
  expect(result.status).toBe('unavailable');
  if(result.status!=='unavailable')throw new Error('expected invalid own budget result');
  expect(result.code).toBe('invalid-budget');expect(result.reason).toBe(expected.reason);
  expect(result.upperBound).toBeNull();expect(result.maximumConnectedHours).toBeNull();expect(result.maximumAttained).toBeNull();
  expect(result.calculation).toBeNull();expect(result.dependencies).toBeNull();
  expect(result.sourceDistance).toBe(guarded);expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(policy)).toBe(false);
 }
});

it('preserva snapshots superiores e evita leitura de máximo unbounded',()=>{
 const cases=['finite','unbounded','dependency','budget','resource'];
 for(const mode of cases){
  const amount={numerator:mode==='resource'?'9':'15',denominator:'1'};
  const lower:RevenueUpper['lower']={case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};
  const upper:RevenueUpper=mode==='unbounded'?{case:'unbounded',lower,maximumCreditedRevenue:null,maximumAttained:false}:{case:'bounded',lower,maximumCreditedRevenue:amount,maximumAttained:true};
  const configured:NumericParameter[]=mode==='dependency'?parameters.filter(p=>p.id!=='t'):(mode==='resource'||mode==='unbounded')?parameters.map(p=>p.id==='r'?{...p,input:{status:'provided',value:'1'}}:p.id==='t'?{...p,input:{status:'provided',value:'8'}}:p):parameters;
  const link=resolveDeclaredProportionalDistanceLink(declaration,configured,limits,context);
  const produced=projectDeclaredRevenueUpperDistance(upper,link,limits);
  let maximumReads=0;const distance=new Proxy(produced,{get(target,key,receiver){if(key==='maximumTotalDistance')maximumReads++;return Reflect.get(target,key,receiver);}});
  expect(distance.status).toBe('conditional');
  const policy={maxInputLength:256,maxDigits:mode==='budget'?0:(mode==='resource'||mode==='unbounded')?1:64};
  const before=JSON.stringify({upper,link,distance,policy});maximumReads=0;
  const first=projectDeclaredRevenueUpperHours(distance,policy),second=projectDeclaredRevenueUpperHours(distance,policy);
  if(mode==='unbounded'){expect(maximumReads).toBe(0);expect(first.upperBound).toBe('unbounded');expect(first.calculation).toBeNull();}
  expect(first).toStrictEqual(second);expect(JSON.parse(JSON.stringify(first))).toStrictEqual(first);
  expect(JSON.stringify({upper,link,distance,policy})).toBe(before);
  expect(first.status).toBe(mode==='finite'||mode==='unbounded'?'conditional':'unavailable');
  if(first.status==='unavailable')expect(first.code).toBe(mode==='budget'?'invalid-budget':mode==='resource'?'calculation-unavailable':'dependency-unavailable');
  expect(first.sourceDistance).toBe(distance);expect(first.sourceDistance.sourceUpper).toBe(upper);
  expect(Object.isFrozen(first)).toBe(true);expect(Object.isFrozen(first.units)).toBe(true);
  if(first.dependencies!==null)expect(Object.isFrozen(first.dependencies)).toBe(true);
  for(const calculation of [first.calculation])if(calculation!==null){expect(Object.isFrozen(calculation)).toBe(true);if(calculation.status==='ready')expect(Object.isFrozen(calculation.value)).toBe(true);}
  expect(Object.isFrozen(amount)).toBe(false);expect(Object.isFrozen(policy)).toBe(false);
  const owned=(value:ReturnType<typeof projectDeclaredRevenueUpperHours>)=>{const {sourceDistance,...snapshot}=value;expect(sourceDistance).toBe(distance);return JSON.stringify(snapshot);};
  const signature=owned(first);
  amount.numerator='99';policy.maxDigits=2;policy.maxInputLength=32;
  expect(owned(first)).toBe(signature);
 }
});
});
