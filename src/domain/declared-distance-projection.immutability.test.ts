/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {ExactRational} from './exact';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredDistance} from './declared-distance-projection';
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
const cases:readonly {id:'ready'|'dependency'|'negative'|'invalid-budget'|'invalid-k';k:ExactRational;invalidLink:boolean;policy:{maxInputLength:number;maxDigits:number}}[]=[
  {id:'ready',k:{numerator:'6',denominator:'4'},invalidLink:false,policy:{maxInputLength:256,maxDigits:64}},
  {id:'dependency',k:{numerator:'12',denominator:'1'},invalidLink:true,policy:{maxInputLength:256,maxDigits:64}},
  {id:'negative',k:{numerator:'-1',denominator:'1'},invalidLink:false,policy:{maxInputLength:256,maxDigits:64}},
  {id:'invalid-budget',k:{numerator:'12',denominator:'1'},invalidLink:false,policy:{maxInputLength:256,maxDigits:0}},
  {id:'invalid-k',k:{numerator:'x',denominator:'1'},invalidLink:false,policy:{maxInputLength:256,maxDigits:64}},
];
describe('Projecao declarada - imutabilidade e snapshots',()=>{
  function checkMetadata(result:ReturnType<typeof projectDeclaredDistance>):void {
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
  }
  function checkFrozenProduct(value:ReturnType<typeof projectDeclaredDistance>['creditedRevenue']):void {
    if(value===null)return;
    expect(Object.isFrozen(value)).toBe(true);
    if(value.status==='ready')expect(Object.isFrozen(value.value)).toBe(true);
    else if(value.code==='dependency-unavailable')expect(Object.isFrozen(value.dependencies)).toBe(true);
  }
  it('conserva entradas mutáveis e resultados congelados determinísticos sem alias de K ou limites',()=>{
    for(const fixture of cases){
      const k={...fixture.k},policy={...fixture.policy};
      const link=resolveDeclaredProportionalDistanceLink(fixture.invalidLink?null:declaration,parameters,limits,context);
      expect(link.status,fixture.id).toBe(fixture.invalidLink?'unavailable':'parameters-checked');
      const before=JSON.stringify([declaration,parameters,limits,context,k,policy,link]);
      const first=projectDeclaredDistance(link,k,policy),second=projectDeclaredDistance(link,k,policy);
      expect(JSON.stringify([declaration,parameters,limits,context,k,policy,link]),fixture.id).toBe(before);
      expect(second,fixture.id).toStrictEqual(first);
      expect(JSON.parse(JSON.stringify(first)),fixture.id).toStrictEqual(first);
      checkMetadata(first);
      expect(Object.is(first.link,link)).toBe(true);expect(Object.is(second.link,link)).toBe(true);
      for(const result of [first,second]){
        expect(Object.isFrozen(result)).toBe(true);expect(Object.isFrozen(result.units)).toBe(true);
        if(result.normalization!==null){
          expect(Object.isFrozen(result.normalization)).toBe(true);
          if(result.normalization.status==='ready')expect(Object.isFrozen(result.normalization.value)).toBe(true);
        }
        if(result.comparison!==null)expect(Object.isFrozen(result.comparison)).toBe(true);
        checkFrozenProduct(result.creditedRevenue);checkFrozenProduct(result.connectedHours);
        if(result.status==='conditional'){
          expect(Object.isFrozen(result.totalKilometers)).toBe(true);
          expect(Object.is(result.totalKilometers,result.normalization.value)).toBe(true);
        }
      }
      if(fixture.id==='ready'){
        expect(first).toMatchObject({status:'conditional',totalKilometers:{numerator:'3',denominator:'2'},creditedRevenue:{status:'ready',value:{numerator:'15',denominator:'8'}},connectedHours:{status:'ready',value:{numerator:'3',denominator:'4'}}});
      }else if(fixture.id==='dependency'){
        expect(first).toMatchObject({status:'conditional',totalKilometers:{numerator:'12',denominator:'1'},creditedRevenue:{status:'unavailable',code:'dependency-unavailable',dependencies:['link']},connectedHours:{status:'unavailable',code:'dependency-unavailable',dependencies:['link']}});
      }else{
        const codes={'negative':'negative-distance','invalid-budget':'invalid-budget','invalid-k':'distance-unavailable'} as const;
        expect(first).toMatchObject({status:'unavailable',code:codes[fixture.id],totalKilometers:null,creditedRevenue:null,connectedHours:null});
      }
      expect(Object.isFrozen(k),fixture.id).toBe(false);expect(Object.isFrozen(policy),fixture.id).toBe(false);
      const snapshot=JSON.stringify([first,second]);
      k.numerator='999';k.denominator='7';policy.maxDigits=1;policy.maxInputLength=1;
      expect(JSON.stringify([first,second]),fixture.id).toBe(snapshot);
    }
  });
});
