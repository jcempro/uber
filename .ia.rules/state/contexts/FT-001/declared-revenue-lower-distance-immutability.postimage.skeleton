/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredRevenueLowerDistance,type RevenueLower} from './declared-revenue-lower-distance';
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
describe('Limite inferior de receita em distancia',()=>{
  it("converte minimo atingido com oraculos racionais independentes",()=>{
    const cases=[{revenue:{numerator:"15",denominator:"1"},distance:{numerator:"12",denominator:"1"}},{revenue:{numerator:"3",denominator:"2"},distance:{numerator:"6",denominator:"5"}}];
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
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(true);
    expect(result.minimumTotalDistance).toStrictEqual(fixture.distance);
    expect(result.infimumTotalDistance).toStrictEqual(fixture.distance);
    expect(result.minimumCalculation).toStrictEqual({status:"ready",value:fixture.distance});
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:fixture.distance});
    expect(result.dependencies).toBeNull();
    expect(result.sourceLower).toBe(lower);
    expect(result.link).toBe(link);
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.minimumCalculation).not.toBeNull();
    if(result.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(result.minimumTotalDistance).toBe(result.minimumCalculation.value);
    expect(result.infimumTotalDistance).toBe(result.infimumCalculation.value);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    }
  });
  it("preserva infimo zero sem inventar minimo",()=>{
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
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional");
    expect(result.minimumAttained).toBe(false);
    expect(result.minimumTotalDistance).toBeNull();
    expect(result.infimumTotalDistance).toStrictEqual({numerator:"0",denominator:"1"});
    expect(result.minimumCalculation).toBeNull();
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"0",denominator:"1"}});
    expect(result.dependencies).toBeNull();
    expect(result.sourceLower).toBe(lower);
    expect(result.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(lower)).toBe(false);
    expect(result.infimumTotalDistance).toBe(result.infimumCalculation.value);
  });
  it("converte receita mesmo com tempo ausente",()=>{
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:{numerator:"15",denominator:"1"},
      infimumCreditedRevenue:{numerator:"15",denominator:"1"},
      minimumAttained:true
    };
    const parametersWithoutT=parameters.filter(p=>p.id!=='t');
    const link=resolveDeclaredProportionalDistanceLink(declaration,parametersWithoutT,limits,context);
    expect(link.status).toBe("partial");
    if(link.status!=="partial")throw new Error("expected partial link");
    expect(link.time.status).toBe("unavailable");
    expect(link.revenue.status).toBe("positive");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.dependencies).toStrictEqual(["connected-time-rate"]);
    const result=projectDeclaredRevenueLowerDistance(lower,link,limits);
    expect(result.status).toBe("conditional");
    if(result.status!=="conditional")throw new Error("expected conditional projection");
    expect(result.minimumAttained).toBe(true);
    expect(result.minimumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
    expect(result.infimumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
    expect(result.minimumCalculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
    expect(result.infimumCalculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
    expect(result.dependencies).toBeNull();
    expect(result.sourceLower).toBe(lower);
    expect(result.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(result.minimumCalculation).not.toBeNull();
    if(result.minimumCalculation===null)throw new Error("expected minimum calculation");
    expect(result.minimumTotalDistance).toBe(result.minimumCalculation.value);
    expect(result.infimumTotalDistance).toBe(result.infimumCalculation.value);
  });
  it("na falha do infimo preserva diagnostico sem calcular minimo",()=>{
    const lower:RevenueLower={
      case:"minimum",
      minimumCreditedRevenue:{numerator:"9",denominator:"1"},
      infimumCreditedRevenue:{numerator:"9",denominator:"1"},
      minimumAttained:true
    };
    const tiny={maxInputLength:256,maxDigits:1};
    const parametersWithR0125=parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'provided',value:'0.125'}}:p);
    const link=resolveDeclaredProportionalDistanceLink(declaration,parametersWithR0125,limits,context);
    const productResult=calculateExactProduct('divide',lower.infimumCreditedRevenue,{numerator:'1',denominator:'8'},tiny);
    expect(productResult.status).toBe('unavailable');
    if(productResult.status!=='unavailable')throw new Error('expected native failure');
    expect(productResult.code).toBe('resource-budget');
    expect(productResult.reason.trim().length).toBeGreaterThan(0);
    expect(link.status).toBe("parameters-checked");
    if(link.status!=="parameters-checked")throw new Error("expected checked link");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.revenue.status).toBe("positive");
    expect(link.revenue.value).toStrictEqual({numerator:"1",denominator:"8"});
    const result=projectDeclaredRevenueLowerDistance(lower,link,tiny);
    expect(result.status).toBe('unavailable');
    if(result.status!=='unavailable')throw new Error('expected projection failure');
    expect(result.code).toBe('calculation-unavailable');
    expect(result.reason).toBe(productResult.reason);
    expect(result.infimumCalculation).toStrictEqual(productResult);
    expect(result.minimumCalculation).toBeNull();
    expect(result.minimumTotalDistance).toBeNull();
    expect(result.infimumTotalDistance).toBeNull();
    expect(result.minimumAttained).toBeNull();
    expect(result.dependencies).toBeNull();
    expect(result.sourceLower).toBe(lower);
    expect(result.link).toBe(link);
    expect(result).toMatchObject({
      kind:"projection",
      boundKind:"lower-only",
      revenueDomain:"strictly-positive",
      financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",
      distanceBasis:"total-distance",
      units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}
    });
    expect(Object.isFrozen(result)).toBe(true);
    expect(Object.isFrozen(lower)).toBe(false);
    expect(Object.isFrozen(tiny)).toBe(false);
  });
  it("rejeita orçamento inválido antes de acessar limite inferior",()=>{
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
      const sentinel:RevenueLower={
        get case():'minimum'{reads++;return 'minimum';},
        get minimumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get infimumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get minimumAttained():true{reads++;return true;},
      };
      let lengthReads=0,digitReads=0;
      const policy={get maxInputLength(){lengthReads++;return fixture.policy.maxInputLength;},get maxDigits(){digitReads++;return fixture.policy.maxDigits;}};
      const result=projectDeclaredRevenueLowerDistance(sentinel,link,policy);
      expect(reads,fixture.id).toBe(0);
      expect(lengthReads,fixture.id).toBe(1);
      expect(digitReads,fixture.id).toBe(1);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:'invalid-budget',minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,dependencies:null,minimumCalculation:null,infimumCalculation:null});
      if(result.status!=='unavailable')throw Error('Projeção deveria estar indisponível.');
      expect(result.reason,fixture.id).toBe(native.reason);
      expect(result.reason.trim().length).toBeGreaterThan(0);
      expect(result).toMatchObject({kind:'projection',boundKind:'lower-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',units:{sourceLower:'BRL',minimumTotalDistance:'km',infimumTotalDistance:'km'}});
      expect(result.sourceLower).toBe(sentinel);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(policy)).toBe(false);
      expect(Object.is(result.link,link),fixture.id).toBe(true);
      expect(Object.isFrozen(sentinel),fixture.id).toBe(false);
      expect(JSON.stringify(fixture.policy),fixture.id).toBe(before);
    }
  });
  it('preserva dependências do vínculo sem materializar receita',()=>{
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
      const lower:RevenueLower={
        get case():'minimum'{reads++;return 'minimum';},
        get minimumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get infimumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get minimumAttained():true{reads++;return true;},
      };
      const result=projectDeclaredRevenueLowerDistance(lower,fixture.link,limits);
      expect(reads,fixture.id).toBe(0);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:'dependency-unavailable',dependencies:fixture.deps,minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null});
      if(result.status!=='unavailable')throw Error('Dependências pendentes não deveriam permitir cálculo.');
      expect(result.reason.trim().length,fixture.id).toBeGreaterThan(0);
      expect(result.dependencies,fixture.id).toStrictEqual(fixture.deps);
      expect(Object.isFrozen(result),fixture.id).toBe(true);
      expect(Object.isFrozen(result.dependencies),fixture.id).toBe(true);
      expect(result.sourceLower,fixture.id).toBe(lower);
      expect(result.link,fixture.id).toBe(fixture.link);
      expect(Object.isFrozen(lower),fixture.id).toBe(false);
      expect(JSON.stringify(fixture.link),fixture.id).toBe(before);
      expect(result).toMatchObject({kind:'projection',boundKind:'lower-only',revenueDomain:'strictly-positive',financialAdmission:'not-evaluated',physicalAdmission:'not-evaluated',distanceBasis:'total-distance',units:{sourceLower:'BRL',minimumTotalDistance:'km',infimumTotalDistance:'km'}});
    }
  });
  it('preserva entradas e snapshots calculados com JSON determinístico',()=>{
    const cases=[
      {id:'minimum',value:'15',allPositive:false,missingR:false,rate:'1.25',policy:{maxInputLength:256,maxDigits:64},expected:{status:'conditional'}},
      {id:'all-positive',value:'0',allPositive:true,missingR:false,rate:'1.25',policy:{maxInputLength:256,maxDigits:64},expected:{status:'conditional'}},
      {id:'dependency',value:'15',allPositive:false,missingR:true,rate:'1.25',policy:{maxInputLength:256,maxDigits:64},expected:{status:'unavailable',code:'dependency-unavailable'}},
      {id:'budget',value:'15',allPositive:false,missingR:false,rate:'1.25',policy:{maxInputLength:256,maxDigits:0},expected:{status:'unavailable',code:'invalid-budget'}},
      {id:'resource',value:'9',allPositive:false,missingR:false,rate:'0.125',policy:{maxInputLength:256,maxDigits:1},expected:{status:'unavailable',code:'calculation-unavailable'}},
    ];
    for(const fixture of cases){
      const amount={numerator:fixture.value,denominator:'1'},policy={...fixture.policy};
      const lower:RevenueLower=fixture.allPositive?{case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:amount,minimumAttained:false}:{case:'minimum',minimumCreditedRevenue:amount,infimumCreditedRevenue:amount,minimumAttained:true};
      const local=parameters.map((p):NumericParameter=>p.id==='r'?{...p,input:{status:'provided',value:fixture.rate}}:p).filter(p=>!fixture.missingR||p.id!=='r');
      const link=resolveDeclaredProportionalDistanceLink(declaration,local,limits,context),before=JSON.stringify([lower,policy,link]);
      const a=projectDeclaredRevenueLowerDistance(lower,link,policy),b=projectDeclaredRevenueLowerDistance(lower,link,policy);
      expect(a,fixture.id).toMatchObject(fixture.expected);
      expect(b,fixture.id).toStrictEqual(a);
      expect(JSON.stringify(b),fixture.id).toBe(JSON.stringify(a));
      expect(JSON.parse(JSON.stringify(a)),fixture.id).toStrictEqual(a);
      expect(JSON.stringify([lower,policy,link]),fixture.id).toBe(before);
      expect(a.sourceLower,fixture.id).toBe(lower);expect(a.link,fixture.id).toBe(link);
      expect(Object.isFrozen(lower),fixture.id).toBe(false);expect(Object.isFrozen(amount),fixture.id).toBe(false);expect(Object.isFrozen(policy),fixture.id).toBe(false);
      expect(Object.isFrozen(a),fixture.id).toBe(true);expect(Object.isFrozen(a.units),fixture.id).toBe(true);
      if(a.dependencies!==null)expect(Object.isFrozen(a.dependencies),fixture.id).toBe(true);
      for(const calc of [a.minimumCalculation,a.infimumCalculation])if(calc!==null){expect(Object.isFrozen(calc),fixture.id).toBe(true);if(calc.status==='ready')expect(Object.isFrozen(calc.value),fixture.id).toBe(true);}
      const owned=()=>JSON.stringify([a.status,a.status==='unavailable'?[a.code,a.reason]:null,a.minimumTotalDistance,a.infimumTotalDistance,a.minimumAttained,a.minimumCalculation,a.infimumCalculation,a.dependencies,a.units]);
      const captured=owned();amount.numerator='99';policy.maxDigits=2;policy.maxInputLength=32;
      expect(owned(),fixture.id).toBe(captured);
      expect(a.sourceLower,fixture.id).toBe(lower);
    }
  });
});
