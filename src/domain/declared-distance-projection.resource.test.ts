/** MPL-2.0; FT-003.44.3t.1; fixture canonica recuperada e oraculos literais independentes. */
import {describe,expect,it} from 'vitest';
import type {ExactRational} from './exact';
import type {DeclaredProportionalDistanceLink} from './declared-distance-link-schema';
import type {NumericParameter} from './model';
import {resolveDeclaredProportionalDistanceLink} from './declared-distance-link-resolution';
import {projectDeclaredDistance} from './declared-distance-projection';
import {calculateExactProduct} from './exact-product';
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
const cases:readonly {id:string;r:string;t:string;failed:'creditedRevenue'|'connectedHours';ready:'creditedRevenue'|'connectedHours'}[]=[
  {id:'revenue-resource-only',r:'9',t:'1',failed:'creditedRevenue',ready:'connectedHours'},
  {id:'hours-resource-only',r:'1',t:'9',failed:'connectedHours',ready:'creditedRevenue'},
];
describe('Projecao declarada - produtos independentes sob recurso',()=>{
  function checkMetadata(result:ReturnType<typeof projectDeclaredDistance>):void {
    expect(result.kind).toBe('projection');
    expect(result.financialAdmission).toBe('not-evaluated');
    expect(result.physicalAdmission).toBe('not-evaluated');
    expect(result.distanceBasis).toBe('total-distance');
    expect(result.units).toStrictEqual({ totalKilometers: 'km', creditedRevenue: 'BRL', connectedHours: 'h' });
  }
  it('preserva o produto que cabe quando o outro excede a materialização',()=>{
    const tiny={maxInputLength:256,maxDigits:1};
    for(const fixture of cases){
      const local=parameters.map(p=>({...p,input:{status:'provided' as const,value:p.id==='r'?fixture.r:fixture.t}}));
      const k:ExactRational={numerator:'9',denominator:'1'};
      const before=JSON.stringify([local,k,tiny]);
      const link=resolveDeclaredProportionalDistanceLink(declaration,local,limits,context);
      expect(link.status,fixture.id).toBe('parameters-checked');
      if(link.status==='unavailable')throw Error('Vínculo canônico deveria ter coeficientes positivos.');
      expect(link.scopeMatch.status).toBe('scope-matched');
      expect(link.revenue.status).toBe('positive');expect(link.time.status).toBe('positive');
      const linkBefore=JSON.stringify(link);
      const native=calculateExactProduct('multiply',{numerator:'9',denominator:'1'},{...k},tiny);
      expect(native).toMatchObject({status:'unavailable',code:'resource-budget'});
      if(native.status!=='unavailable')throw Error('9×9 deveria exceder um dígito.');
      const result=projectDeclaredDistance(link,k,tiny);
      expect(result.status,fixture.id).toBe('conditional');
      if(result.status!=='conditional')throw Error('Falha de produto não deveria apagar a projeção parcial.');
      checkMetadata(result);
      expect(result.totalKilometers).toStrictEqual({numerator:'9',denominator:'1'});
      expect(result.normalization).toStrictEqual({status:'ready',value:{numerator:'9',denominator:'1'}});
      expect(result.comparison).toStrictEqual({status:'ready',order:1});
      expect(result[fixture.failed],fixture.id).toStrictEqual(native);
      expect(native.reason.trim().length).toBeGreaterThan(0);
      expect(result[fixture.ready],fixture.id).toStrictEqual({status:'ready',value:{numerator:'9',denominator:'1'}});
      expect(Object.is(result.link,link)).toBe(true);
      expect(Object.is(result.totalKilometers,result.normalization.value)).toBe(true);
      expect(JSON.stringify([local,k,tiny])).toBe(before);
      expect(JSON.stringify(link)).toBe(linkBefore);
      expect(Object.isFrozen(k)).toBe(false);expect(Object.isFrozen(tiny)).toBe(false);
    }
  });
});
