/** MPL-2.0; reaproveitamento mecânico da preparação t.6 para t.7. */
import fs from 'node:fs';import path from 'node:path';
const b='.ia.rules/state/contexts/FT-001/',p=b+'declared-distance-projection-resource-tests-preparation.mjs';
if(fs.realpathSync('.').replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
for(const rel of ['AGENTS.md','.ia.rules/core/authority.md',b+'declared-distance-projection-resource-tests-unit.md',p]){let at=process.cwd();for(const part of rel.split('/')){at=path.join(at,part);if(fs.existsSync(at)){const s=fs.lstatSync(at);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(at,'.git')))throw Error('linked');}}if(rel!==p)fs.readFileSync(rel,'utf8');}
let s=fs.readFileSync(b+'declared-distance-projection-invalid-budget-tests-preparation.mjs','utf8');
function replace(a,c){if(s.split(a).length!==2)throw Error('anchor:'+a);s=s.replace(a,c);}
s=s.replaceAll('FT-003.44.3t.6','FT-003.44.3t.7').replaceAll('declared-distance-projection-invalid-budget-tests','declared-distance-projection-resource-tests').replaceAll('declared-distance-projection.budget.test.ts','declared-distance-projection.resource.test.ts');
replace("sourceCommit='71407a0756a2723e7448d12aadf598c04e5f86a0'","sourceCommit='870a7ced4d106ffba79155bae19dd4fe9af4f1b0'");
replace("const accepted='src/domain/declared-distance-projection.distance.test.ts'","const accepted='src/domain/declared-distance-projection.budget.test.ts'");
replace('ecdefed05f767e7d054d4838270f43109cf9087eeb2ef98ca44567c40fc1a241','2fc9dbdc43dcbf22d3b3bfbd3e00127cd544af71030fc251bf03e23fe9b48234');
replace('declared-distance-projection-invalid-distance-tests-baseline.json','declared-distance-projection-invalid-budget-tests-baseline.json');
replace('baseline.priorTests!==555||Object.keys(baseline.files).length!==125||Object.keys(baseline.testCounts).length!==66','baseline.priorTests!==556||Object.keys(baseline.files).length!==126||Object.keys(baseline.testCounts).length!==67');
replace('baseline.priorTests=556','baseline.priorTests=557');
replace("import {inspectExactLimits} from './exact-budget';","import {calculateExactProduct} from './exact-product';");
const start=s.indexOf('const code=shared+`'),end=s.indexOf('const cfg=',start);if(start<0||end<start)throw Error('code boundaries');
const body=`const cases:readonly {id:string;r:string;t:string;failed:'creditedRevenue'|'connectedHours';ready:'creditedRevenue'|'connectedHours'}[]=[
  {id:'revenue-resource-only',r:'9',t:'1',failed:'creditedRevenue',ready:'connectedHours'},
  {id:'hours-resource-only',r:'1',t:'9',failed:'connectedHours',ready:'creditedRevenue'},
];
describe('Projecao declarada - produtos independentes sob recurso',()=>{
  HELPER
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
`;
s=s.slice(0,start)+'const code=shared+'+JSON.stringify(body).replace('HELPER','PLACEHOLDER_HELPER')+'.replace(\'PLACEHOLDER_HELPER\',helper);\n'+s.slice(end);
const gs=s.indexOf("patch(\",profile="),ge=s.indexOf('const baselinePath=',gs);if(gs<0||ge<gs)throw Error('gate boundaries');
const patchBlock=`patch(",profile=projectionCore||projectionPartial||projectionScope||projectionUnavailable||projectionDistance||projectionBudget?",",projectionResource=requestedProfile==='declared-distance-projection-resource',profile=projectionCore||projectionPartial||projectionScope||projectionUnavailable||projectionDistance||projectionBudget||projectionResource?");
patch("(projectionBudget?'declared-distance-projection-invalid-budget-tests':","(projectionResource?'declared-distance-projection-resource-tests':projectionBudget?'declared-distance-projection-invalid-budget-tests':");
patch("(projectionBudget?'FT-003.44.3t.6':","(projectionResource?'FT-003.44.3t.7':projectionBudget?'FT-003.44.3t.6':");
patch("(projectionBudget||projectionDistance||projectionUnavailable||projectionScope?1:","(projectionResource||projectionBudget||projectionDistance||projectionUnavailable||projectionScope?1:");
for(const[a,c]of [[556,557],[126,127],[67,68]])patch('(projectionBudget?'+a+':','(projectionResource?'+c+':projectionBudget?'+a+':');
patch("(projectionBudget?'71407a0756a2723e7448d12aadf598c04e5f86a0':","(projectionResource?'"+sourceCommit+"':projectionBudget?'71407a0756a2723e7448d12aadf598c04e5f86a0':");
patch("(projectionBudget?'src/domain/declared-distance-projection.budget.test.ts':","(projectionResource?'src/domain/declared-distance-projection.resource.test.ts':projectionBudget?'src/domain/declared-distance-projection.budget.test.ts':");
`;
s=s.slice(0,gs)+patchBlock+s.slice(ge);
replace('76893c5063d477126e0d425b1c72a67860c5b771cc51047285f6628fff768493','cf71f72437ccdc0d9c96fafb289be195482cdc62b650a8231a42e8ccee82e3d4');
replace("'src/domain/exact-budget.ts','src/domain/exact-budget.test.ts'","'src/domain/exact-product.ts','src/domain/exact-product.test.ts'");
replace("profile:'declared-distance-projection-invalid-budget'","profile:'declared-distance-projection-resource'");
replace('priorTests:556,protectedFiles:126,oldSuites:67','priorTests:557,protectedFiles:127,oldSuites:68');
replace('Orçamento inválido antes de K;2grupos eglobal pendentes.','Produtos independentes sob recurso;imutabilidade/agregado/global pendentes.');
replace('protectedFiles:126,oldSuites:67,priorTests:556','protectedFiles:127,oldSuites:68,priorTests:557');
fs.writeFileSync(p,s,{flag:'wx'});console.log(JSON.stringify({prepared:p,caseCount:2,execution:'not-run'}));
