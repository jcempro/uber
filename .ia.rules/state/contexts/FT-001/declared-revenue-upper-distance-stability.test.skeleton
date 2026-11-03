/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueUpperDistance,type RevenueUpper} from './declared-revenue-upper-distance';
import {calculateExactProduct} from './exact-product';
import {inspectExactLimits} from './exact-budget';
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
describe('Extremo superior de receita em distância',()=>{
  it("converte teto finito com oráculos racionais independentes",()=>{
    const cases=[{revenue:{numerator:"15",denominator:"1"},distance:{numerator:"12",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},distance:{numerator:"6",denominator:"5"}}];
    for(const fixture of cases){
    const upper:RevenueUpper={case:"bounded",lower:{case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false},maximumCreditedRevenue:fixture.revenue,maximumAttained:true};
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
    const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.upperBound).toBe("finite");
    if(result.upperBound!=="finite")throw new Error("expected finite");
    expect(result.maximumAttained).toBe(true);
    expect(result.maximumTotalDistance).toStrictEqual(fixture.distance);
    expect(result.calculation).toStrictEqual({status:"ready",value:fixture.distance});
    expect(result.dependencies).toBeNull();
    expect(result.sourceUpper).toBe(upper);
    expect(Object.isFrozen(upper)).toBe(false);
    expect(result.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.maximumTotalDistance).toBe(result.calculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"upper-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}
    });
    }
  });
  it("preserva ausência de teto com os dois limites inferiores canônicos",()=>{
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
      const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
      expect(result.status).toBe("conditional");
      if(result.status!=="conditional")throw new Error("expected conditional");
      expect(result.upperBound).toBe("unbounded");
      expect(result.maximumTotalDistance).toBeNull();
      expect(result.maximumAttained).toBe(false);
      expect(result.calculation).toBeNull();
      expect(result.dependencies).toBeNull();
      expect(result.sourceUpper).toBe(upper);
      expect(result.link).toBe(link);
      expect(Object.isFrozen(upper)).toBe(false);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.units)).toBe(true);
      expect(result).toMatchObject({kind:"projection",boundKind:"upper-only",revenueDomain:"strictly-positive",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",distanceBasis:"total-distance",units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}});
    }
  });
  it("projeta limites superiores mesmo com tempo ausente",()=>{
    const lower:RevenueUpper["lower"]={case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false};
    const cases:RevenueUpper[]=[{case:"bounded",lower,maximumCreditedRevenue:{numerator:"15",denominator:"1"},maximumAttained:true},{case:"unbounded",lower,maximumCreditedRevenue:null,maximumAttained:false}];
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters.filter(p=>p.id!=="t"),limits,context);
    expect(link.status).toBe("partial");
    if(link.status!=="partial")throw Error("expected partial link");
    expect(link.time.status).toBe("unavailable");
    expect(link.revenue.status).toBe("positive");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.dependencies).toStrictEqual(["connected-time-rate"]);
    for(const upper of cases){
      const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
      expect(result.status).toBe("conditional");
      if(result.status!=="conditional")throw Error("expected conditional");
      expect(result.dependencies).toBeNull();
      expect(result.sourceUpper).toBe(upper);
      expect(result.link).toBe(link);
      if(upper.case==="bounded"){
        expect(result.upperBound).toBe("finite");
        if(result.upperBound!=="finite")throw Error("expected finite");
        expect(result.maximumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
        expect(result.maximumAttained).toBe(true);
        expect(result.calculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
        expect(result.maximumTotalDistance).toBe(result.calculation.value);
      }else{
        expect(result.upperBound).toBe("unbounded");
        expect(result.maximumTotalDistance).toBeNull();
        expect(result.maximumAttained).toBe(false);
        expect(result.calculation).toBeNull();
      }
      expect(Object.isFrozen(result)).toBe(true);
      expect(result).toMatchObject({kind:"projection",boundKind:"upper-only",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated"});
    }
  });
  it('preserva dependências do vínculo sem materializar teto',()=>{
    const globalParameters=parameters.map((p):NumericParameter=>({...p,provenance:{...p.provenance,scope:{kind:'global'}}}));
    const zeroRevenue=parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'provided',value:'0'}}:p);
    type Case={id:string;link:ReturnType<typeof resolveDeclaredProportionalDistanceLink>;native:object;deps:readonly string[]};
    const cases:readonly Case[]=[
      {id:'invalid-link',link:resolveDeclaredProportionalDistanceLink(null,parameters,limits,context),native:{status:'unavailable',code:'invalid-link'},deps:['link']},
      {id:'producer-budget-only',link:resolveDeclaredProportionalDistanceLink(declaration,parameters,{maxInputLength:0,maxDigits:64},context),native:{status:'unavailable',code:'invalid-budget'},deps:['link']},
      {id:'scope-outside-only',link:resolveDeclaredProportionalDistanceLink(declaration,globalParameters,limits,{vehicleId:'other',scenarioId:'s'}),native:{status:'partial',scopeMatch:{status:'outside-scope'},revenue:{status:'positive'}},deps:['link-scope']},
      {id:'scope-context-missing',link:resolveDeclaredProportionalDistanceLink(declaration,globalParameters,limits),native:{status:'partial',scopeMatch:{status:'unavailable',code:'missing-context-id'},revenue:{status:'positive'}},deps:['link-scope']},
      {id:'revenue-missing',link:resolveDeclaredProportionalDistanceLink(declaration,parameters.filter(p=>p.id!=='r'),limits,context),native:{status:'partial',scopeMatch:{status:'scope-matched'},revenue:{status:'unavailable'},time:{status:'positive'}},deps:['credited-revenue-rate']},
      {id:'revenue-zero',link:resolveDeclaredProportionalDistanceLink(declaration,zeroRevenue,limits,context),native:{status:'partial',scopeMatch:{status:'scope-matched'},revenue:{status:'unavailable',code:'non-positive'}},deps:['credited-revenue-rate']},
      {id:'outside-and-revenue-missing',link:resolveDeclaredProportionalDistanceLink(declaration,globalParameters.filter(p=>p.id!=='r'),limits,{vehicleId:'other',scenarioId:'s'}),native:{status:'partial',scopeMatch:{status:'outside-scope'},revenue:{status:'unavailable'}},deps:['link-scope','credited-revenue-rate']},
      {id:'revenue-and-time-missing',link:resolveDeclaredProportionalDistanceLink(declaration,[],limits,context),native:{status:'partial',scopeMatch:{status:'scope-matched'},revenue:{status:'unavailable'},time:{status:'unavailable'}},deps:['credited-revenue-rate']},
    ];
    for(const fixture of cases){
      expect(fixture.link,fixture.id).toMatchObject(fixture.native);
      const before=JSON.stringify(fixture.link);
      let reads=0;
      const upper:RevenueUpper={
        get case():'bounded'{reads++;return 'bounded';},
        get lower():RevenueUpper['lower']{reads++;return {case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};},
        get maximumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get maximumAttained():true{reads++;return true;},
      };
      const result=projectDeclaredRevenueUpperDistance(upper,fixture.link,limits);
      expect(reads,fixture.id).toBe(0);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:'dependency-unavailable',dependencies:fixture.deps,upperBound:null,maximumTotalDistance:null,maximumAttained:null,calculation:null});
      if(result.status!=='unavailable')throw Error('Dependências pendentes não deveriam permitir cálculo.');
      expect(result.reason.trim().length,fixture.id).toBeGreaterThan(0);
      expect(result.dependencies,fixture.id).toStrictEqual(fixture.deps);
      expect(Object.isFrozen(result),fixture.id).toBe(true);
      expect(Object.isFrozen(result.dependencies),fixture.id).toBe(true);
      expect(result.sourceUpper,fixture.id).toBe(upper);
      expect(result.link,fixture.id).toBe(fixture.link);
      expect(Object.isFrozen(upper),fixture.id).toBe(false);
      expect(JSON.stringify(fixture.link),fixture.id).toBe(before);
      expect(result).toMatchObject({kind:'projection',boundKind:'upper-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',units:{sourceMaximum:'BRL',maximumTotalDistance:'km'}});
    }
  });
  it("preserva diagnóstico nativo quando o teto excede recursos",()=>{
    const upper:RevenueUpper={case:"bounded",lower:{case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false},maximumCreditedRevenue:{numerator:"9",denominator:"1"},maximumAttained:true};
    const tiny={maxInputLength:256,maxDigits:1};
    const parametersWithR0125=parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'provided',value:'0.125'}}:p);
    const link=resolveDeclaredProportionalDistanceLink(declaration,parametersWithR0125,limits,context);
    const productResult=calculateExactProduct('divide',upper.maximumCreditedRevenue,{numerator:'1',denominator:'8'},tiny);
    expect(productResult.status).toBe('unavailable');
    if(productResult.status!=='unavailable')throw new Error('expected native failure');
    expect(productResult.code).toBe('resource-budget');
    expect(productResult.reason.trim().length).toBeGreaterThan(0);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
    expect(link.revenue.value).toStrictEqual({numerator:"1",denominator:"8"});
    const result=projectDeclaredRevenueUpperDistance(upper,link,tiny);
    expect(result.status).toBe('unavailable');
    if(result.status!=='unavailable')throw new Error('expected projection failure');
    expect(result.code).toBe('calculation-unavailable');
    expect(result.reason).toBe(productResult.reason);
    expect(result.calculation).toStrictEqual(productResult);
    expect(result.upperBound).toBeNull();
    expect(result.maximumTotalDistance).toBeNull();
    expect(result.maximumAttained).toBeNull();
    expect(result.dependencies).toBeNull();
    expect(result.sourceUpper).toBe(upper);
    expect(result.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"upper-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(upper)).toBe(false);
    expect(Object.isFrozen(tiny)).toBe(false);
  });
  it("rejeita orçamento inválido antes de acessar Upper ou LINK",()=>{
    const cases:readonly {id:string;policy:{maxInputLength:number;maxDigits:number}}[]=[
  {id:'invalid-input-length',policy:{maxInputLength:0,maxDigits:64}},
  {id:'invalid-digit-budget',policy:{maxInputLength:256,maxDigits:0}},
];
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe('parameters-checked');
    for(const fixture of cases){
      const before=JSON.stringify(fixture.policy);
      const native=inspectExactLimits(fixture.policy);
      expect(native.valid,fixture.id).toBe(false);
      if(native.valid)throw Error('Orçamento deveria ser inválido.');
      let reads=0;
      const sentinel:RevenueUpper={
        get case():'bounded'{reads++;return 'bounded';},
        get lower():RevenueUpper['lower']{reads++;return {case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};},
        get maximumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get maximumAttained():true{reads++;return true;},
      };
      let linkReads=0;const guardedLink=new Proxy(link,{get(target,key,receiver){linkReads++;return Reflect.get(target,key,receiver);}});
      let lengthReads=0,digitReads=0;
      const policy={get maxInputLength(){lengthReads++;return fixture.policy.maxInputLength;},get maxDigits(){digitReads++;return fixture.policy.maxDigits;}};
      const result=projectDeclaredRevenueUpperDistance(sentinel,guardedLink,policy);
      expect(reads,fixture.id).toBe(0);
      expect(linkReads,fixture.id).toBe(0);
      expect(lengthReads,fixture.id).toBe(1);
      expect(digitReads,fixture.id).toBe(1);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:'invalid-budget',upperBound:null,maximumTotalDistance:null,maximumAttained:null,dependencies:null,calculation:null});
      if(result.status!=='unavailable')throw Error('Projeção deveria estar indisponível.');
      expect(result.reason,fixture.id).toBe(native.reason);
      expect(result.reason.trim().length).toBeGreaterThan(0);
      expect(result).toMatchObject({kind:'projection',boundKind:'upper-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',units:{sourceMaximum:'BRL',maximumTotalDistance:'km'}});
      expect(result.sourceUpper).toBe(sentinel);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(policy)).toBe(false);
      expect(Object.is(result.link,guardedLink),fixture.id).toBe(true);
      expect(Object.isFrozen(sentinel),fixture.id).toBe(false);
      expect(JSON.stringify(fixture.policy),fixture.id).toBe(before);
    }
  });
  it('preserva entradas e snapshots Upper com JSON determinístico',()=>{
    const cases=[
      {id:'finite',value:'15',unbounded:false,missingR:false,rate:'1.25',policy:{maxInputLength:256,maxDigits:64},expected:{status:'conditional'}},
      {id:'unbounded',value:'0',unbounded:true,missingR:false,rate:'1.25',policy:{maxInputLength:256,maxDigits:64},expected:{status:'conditional'}},
      {id:'dependency',value:'15',unbounded:false,missingR:true,rate:'1.25',policy:{maxInputLength:256,maxDigits:64},expected:{status:'unavailable',code:'dependency-unavailable'}},
      {id:'budget',value:'15',unbounded:false,missingR:false,rate:'1.25',policy:{maxInputLength:256,maxDigits:0},expected:{status:'unavailable',code:'invalid-budget'}},
      {id:'resource',value:'9',unbounded:false,missingR:false,rate:'0.125',policy:{maxInputLength:256,maxDigits:1},expected:{status:'unavailable',code:'calculation-unavailable'}},
    ];
    for(const fixture of cases){
      const amount={numerator:fixture.value,denominator:'1'},policy={...fixture.policy};
      const canonicalLower:RevenueUpper['lower']={case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};
      const upper:RevenueUpper=fixture.unbounded?{case:'unbounded',lower:canonicalLower,maximumCreditedRevenue:null,maximumAttained:false}:{case:'bounded',lower:canonicalLower,maximumCreditedRevenue:amount,maximumAttained:true};
      const local=parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'provided',value:fixture.rate}}:p).filter(p=>!fixture.missingR||p.id!=='r');
      const link=resolveDeclaredProportionalDistanceLink(declaration,local,limits,context),before=JSON.stringify([upper,policy,link]);
      const a=projectDeclaredRevenueUpperDistance(upper,link,policy),b=projectDeclaredRevenueUpperDistance(upper,link,policy);
      expect(a,fixture.id).toMatchObject(fixture.expected);
      expect(b,fixture.id).toStrictEqual(a);
      expect(JSON.stringify(b),fixture.id).toBe(JSON.stringify(a));
      expect(JSON.parse(JSON.stringify(a)),fixture.id).toStrictEqual(a);
      expect(JSON.stringify([upper,policy,link]),fixture.id).toBe(before);
      expect(a.sourceUpper,fixture.id).toBe(upper);expect(a.link,fixture.id).toBe(link);
      expect(Object.isFrozen(upper),fixture.id).toBe(false);expect(Object.isFrozen(amount),fixture.id).toBe(false);expect(Object.isFrozen(policy),fixture.id).toBe(false);
      expect(Object.isFrozen(a),fixture.id).toBe(true);expect(Object.isFrozen(a.units),fixture.id).toBe(true);
      if(a.dependencies!==null)expect(Object.isFrozen(a.dependencies),fixture.id).toBe(true);
      for(const calc of [a.calculation])if(calc!==null){expect(Object.isFrozen(calc),fixture.id).toBe(true);if(calc.status==='ready')expect(Object.isFrozen(calc.value),fixture.id).toBe(true);}
      const owned=()=>JSON.stringify([a.status,a.status==='unavailable'?[a.code,a.reason]:null,a.upperBound,a.maximumTotalDistance,a.maximumAttained,a.calculation,a.dependencies,a.units]);
      const captured=owned();amount.numerator='99';policy.maxDigits=2;policy.maxInputLength=32;
      expect(owned(),fixture.id).toBe(captured);
      expect(a.sourceUpper,fixture.id).toBe(upper);
    }
  });
});
