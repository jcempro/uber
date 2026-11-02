/** MPL-2.0; preparação mecânica t.8 reaproveita script t.7 aceito. */
import fs from 'node:fs';import path from 'node:path';
const b='.ia.rules/state/contexts/FT-001/',p=b+'declared-distance-projection-immutability-tests-preparation.mjs';
if(fs.realpathSync('.').replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
for(const rel of ['AGENTS.md','.ia.rules/core/authority.md',b+'declared-distance-projection-immutability-tests-unit.md',p]){let at=process.cwd();for(const part of rel.split('/')){at=path.join(at,part);if(fs.existsSync(at)){const s=fs.lstatSync(at);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(at,'.git')))throw Error('linked');}}if(rel!==p)fs.readFileSync(rel,'utf8');}
let s=fs.readFileSync(b+'declared-distance-projection-resource-tests-preparation.mjs','utf8');
function replace(a,c){if(s.split(a).length!==2)throw Error('anchor:'+a);s=s.replace(a,c);}
s=s.replaceAll('FT-003.44.3t.7','FT-003.44.3t.8').replaceAll('declared-distance-projection-resource-tests','declared-distance-projection-immutability-tests').replaceAll('declared-distance-projection.resource.test.ts','declared-distance-projection.immutability.test.ts');
replace("sourceCommit='870a7ced4d106ffba79155bae19dd4fe9af4f1b0'","sourceCommit='aad933b339266048e056d30ba068a3402601e0ff'");
replace("const accepted='src/domain/declared-distance-projection.budget.test.ts'","const accepted='src/domain/declared-distance-projection.resource.test.ts'");
replace('2fc9dbdc43dcbf22d3b3bfbd3e00127cd544af71030fc251bf03e23fe9b48234','54db21cb6b7ea291aa6e982f06c140d5a7319af36ba6e1d0f14ca6a50687213a');
replace('declared-distance-projection-invalid-budget-tests-baseline.json','declared-distance-projection-resource-tests-baseline.json');
replace('baseline.priorTests!==556||Object.keys(baseline.files).length!==126||Object.keys(baseline.testCounts).length!==67','baseline.priorTests!==557||Object.keys(baseline.files).length!==127||Object.keys(baseline.testCounts).length!==68');
replace('baseline.priorTests=557','baseline.priorTests=558');
replace(`.replace('const limits=',"import {calculateExactProduct} from './exact-product';\\nconst limits=")`,'');
const start=s.indexOf('const code=shared+'),end=s.indexOf('const cfg=',start);if(start<0||end<start)throw Error('code boundaries');
const body=`const cases:readonly {id:'ready'|'dependency'|'negative'|'invalid-budget'|'invalid-k';k:ExactRational;invalidLink:boolean;policy:{maxInputLength:number;maxDigits:number}}[]=[
  {id:'ready',k:{numerator:'6',denominator:'4'},invalidLink:false,policy:{maxInputLength:256,maxDigits:64}},
  {id:'dependency',k:{numerator:'12',denominator:'1'},invalidLink:true,policy:{maxInputLength:256,maxDigits:64}},
  {id:'negative',k:{numerator:'-1',denominator:'1'},invalidLink:false,policy:{maxInputLength:256,maxDigits:64}},
  {id:'invalid-budget',k:{numerator:'12',denominator:'1'},invalidLink:false,policy:{maxInputLength:256,maxDigits:0}},
  {id:'invalid-k',k:{numerator:'x',denominator:'1'},invalidLink:false,policy:{maxInputLength:256,maxDigits:64}},
];
describe('Projecao declarada - imutabilidade e snapshots',()=>{
  HELPER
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
`;
s=s.slice(0,start)+'const code=shared+'+JSON.stringify(body).replace('HELPER','PLACEHOLDER_HELPER')+'.replace(\'PLACEHOLDER_HELPER\',helper);\n'+s.slice(end);
const gs=s.indexOf("patch(\",profile="),ge=s.indexOf('const baselinePath=',gs);if(gs<0||ge<gs)throw Error('gate boundaries');
const patchBlock=`patch(",profile=projectionCore||projectionPartial||projectionScope||projectionUnavailable||projectionDistance||projectionBudget||projectionResource?",",projectionImmutability=requestedProfile==='declared-distance-projection-immutability',profile=projectionCore||projectionPartial||projectionScope||projectionUnavailable||projectionDistance||projectionBudget||projectionResource||projectionImmutability?");
patch("(projectionResource?'declared-distance-projection-resource-tests':","(projectionImmutability?'declared-distance-projection-immutability-tests':projectionResource?'declared-distance-projection-resource-tests':");
patch("(projectionResource?'FT-003.44.3t.7':","(projectionImmutability?'FT-003.44.3t.8':projectionResource?'FT-003.44.3t.7':");
patch("(projectionResource||projectionBudget||projectionDistance||projectionUnavailable||projectionScope?1:","(projectionImmutability||projectionResource||projectionBudget||projectionDistance||projectionUnavailable||projectionScope?1:");
for(const[a,c]of [[557,558],[127,128],[68,69]])patch('(projectionResource?'+a+':','(projectionImmutability?'+c+':projectionResource?'+a+':');
patch("(projectionResource?'870a7ced4d106ffba79155bae19dd4fe9af4f1b0':","(projectionImmutability?'"+sourceCommit+"':projectionResource?'870a7ced4d106ffba79155bae19dd4fe9af4f1b0':");
patch("(projectionResource?'src/domain/declared-distance-projection.resource.test.ts':","(projectionImmutability?'src/domain/declared-distance-projection.immutability.test.ts':projectionResource?'src/domain/declared-distance-projection.resource.test.ts':");
`;
s=s.slice(0,gs)+patchBlock+s.slice(ge);
replace('cf71f72437ccdc0d9c96fafb289be195482cdc62b650a8231a42e8ccee82e3d4','b7d7bf810e2c5c8dc79849989325901e90841d3cb30ffd35ea4a2b681704b0ae');
replace("profile:'declared-distance-projection-resource'","profile:'declared-distance-projection-immutability'");
replace('priorTests:557,protectedFiles:127,oldSuites:68,newTests:1,cases:2','priorTests:558,protectedFiles:128,oldSuites:69,newTests:1,cases:5');
replace('Produtos independentes sob recurso;imutabilidade/agregado/global pendentes.','Imutabilidade/JSON/determinismo;agregado/global pendentes.');
replace('protectedFiles:127,oldSuites:68,priorTests:557,cases:2','protectedFiles:128,oldSuites:69,priorTests:558,cases:5');
fs.writeFileSync(p,s,{flag:'wx'});console.log(JSON.stringify({prepared:p,caseCount:5,execution:'not-run'}));
