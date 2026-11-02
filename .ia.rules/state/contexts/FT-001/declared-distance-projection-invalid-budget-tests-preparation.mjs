/** MPL-2.0; preparação determinística FT-003.44.3t.6; não executa testes. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import ts from 'typescript';
const root=fs.realpathSync('.'),base='.ia.rules/state/contexts/FT-001/',prefix='declared-distance-projection-invalid-budget-tests',target='src/domain/declared-distance-projection.budget.test.ts',sourceCommit='71407a0756a2723e7448d12aadf598c04e5f86a0',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){let p=root;for(const a of rel.split('/')){if(!a||a==='..')throw Error('path');p=path.join(p,a);if(fs.existsSync(p)){const s=fs.lstatSync(p);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
function read(p){guard(p);return fs.readFileSync(p,'utf8');}function save(p,s){guard(p);if(fs.existsSync(p))throw Error('exists:'+p);fs.writeFileSync(p,s);}
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+prefix+'-unit.md'])read(p);guard(target);if(fs.existsSync(target))throw Error('target exists');
const accepted='src/domain/declared-distance-projection.distance.test.ts',test=read(accepted);if(hash(test)!=='ecdefed05f767e7d054d4838270f43109cf9087eeb2ef98ca44567c40fc1a241')throw Error('accepted distance drift');
const baseline=JSON.parse(read(base+'declared-distance-projection-invalid-distance-tests-baseline.json'));if(baseline.priorTests!==555||Object.keys(baseline.files).length!==125||Object.keys(baseline.testCounts).length!==66)throw Error('baseline');baseline.files[accepted]=hash(test);baseline.testCounts[root.replaceAll('\\','/')+'/'+accepted]=1;baseline.priorTests=556;baseline.sourceCommit=sourceCommit;for(const[p,h]of Object.entries(baseline.files))if(hash(read(p))!==h)throw Error('protected:'+p);const baselineText=JSON.stringify(baseline,null,2)+'\n';
const sf=ts.createSourceFile(accepted,test,ts.ScriptTarget.Latest,true);let fn;function visit(n){if(ts.isFunctionDeclaration(n)&&n.name?.text==='checkMetadata')fn=n;ts.forEachChild(n,visit);}visit(sf);if(!fn||fn.body.statements.length!==5)throw Error('metadata');const helper=fn.getText(sf);
const core=read(base+'declared-distance-projection-tests.core.fixture.skeleton');if(hash(core)!=='b41bd11b087842e1d20a504182b248cabaed99bd8a5c3c362e2869ec8b256f3d')throw Error('fixture drift');const at=core.indexOf('const cases:');if(at<0)throw Error('fixture boundary');const shared=core.slice(0,at).replace('const limits=',"import {inspectExactLimits} from './exact-budget';\nconst limits=");
const code=shared+`const cases:readonly {id:string;policy:{maxInputLength:number;maxDigits:number}}[]=[
  {id:'invalid-input-length',policy:{maxInputLength:0,maxDigits:64}},
  {id:'invalid-digit-budget',policy:{maxInputLength:256,maxDigits:0}},
];
describe('Projecao declarada - orçamento inválido antes de K',()=>{
  ${helper}
  it('rejeita orçamento inválido sem materializar K nem inventar produtos',()=>{
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
    expect(link.status).toBe('parameters-checked');
    for(const fixture of cases){
      const before=JSON.stringify(fixture.policy);
      const native=inspectExactLimits(fixture.policy);
      expect(native.valid,fixture.id).toBe(false);
      if(native.valid)throw Error('Orçamento deveria ser inválido.');
      let reads=0;
      const sentinel:ExactRational={
        get numerator():string{reads++;throw Error('K lido antes da rejeição do orçamento.');},
        get denominator():string{reads++;throw Error('K lido antes da rejeição do orçamento.');},
      };
      const result=projectDeclaredDistance(link,sentinel,fixture.policy);
      expect(reads,fixture.id).toBe(0);
      expect(result,fixture.id).toMatchObject({status:'unavailable',code:'invalid-budget',totalKilometers:null,normalization:null,comparison:null,creditedRevenue:null,connectedHours:null});
      if(result.status!=='unavailable')throw Error('Projeção deveria estar indisponível.');
      expect(result.reason,fixture.id).toBe(native.reason);
      expect(result.reason.trim().length).toBeGreaterThan(0);
      checkMetadata(result);
      expect(Object.is(result.link,link),fixture.id).toBe(true);
      expect(Object.isFrozen(sentinel),fixture.id).toBe(false);
      expect(JSON.stringify(fixture.policy),fixture.id).toBe(before);
    }
  });
});
`;
const cfg=ts.readConfigFile('tsconfig.json',ts.sys.readFile);if(cfg.error)throw Error('tsconfig');const options=ts.parseJsonConfigFileContent(cfg.config,ts.sys,root).options,abs=path.resolve(target),host=ts.createCompilerHost(options),get=host.getSourceFile.bind(host),exists=host.fileExists.bind(host);host.getSourceFile=(n,v,...rest)=>path.resolve(n).toLowerCase()===abs.toLowerCase()?ts.createSourceFile(n,code,v,true):get(n,v,...rest);host.fileExists=n=>path.resolve(n).toLowerCase()===abs.toLowerCase()||exists(n);const errors=ts.getPreEmitDiagnostics(ts.createProgram([abs],{...options,noEmit:true,incremental:false},host)).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n'));if(errors.length)throw Error(JSON.stringify(errors));
const gp=base+'maintenance-adoption-schema-verify.mjs',oldGate=read(gp);if(hash(oldGate)!=='76893c5063d477126e0d425b1c72a67860c5b771cc51047285f6628fff768493')throw Error('gate drift');let gate=oldGate;const patches=[];function patch(a,b){if(gate.split(a).length!==2)throw Error('gate anchor:'+a);gate=gate.replace(a,b);patches.push({before:a,after:b,count:1});}
patch(",profile=projectionCore||projectionPartial||projectionScope||projectionUnavailable||projectionDistance?",",projectionBudget=requestedProfile==='declared-distance-projection-invalid-budget',profile=projectionCore||projectionPartial||projectionScope||projectionUnavailable||projectionDistance||projectionBudget?");
patch("(projectionDistance?'declared-distance-projection-invalid-distance-tests':","(projectionBudget?'declared-distance-projection-invalid-budget-tests':projectionDistance?'declared-distance-projection-invalid-distance-tests':");
patch("(projectionDistance?'FT-003.44.3t.5':","(projectionBudget?'FT-003.44.3t.6':projectionDistance?'FT-003.44.3t.5':");
patch("(projectionDistance||projectionUnavailable||projectionScope?1:","(projectionBudget||projectionDistance||projectionUnavailable||projectionScope?1:");
for(const[a,b]of [[555,556],[125,126],[66,67]])patch('(projectionDistance?'+a+':','(projectionBudget?'+b+':projectionDistance?'+a+':');
patch("(projectionDistance?'fe652168475290d50520a746b9aff023ab030ed6':","(projectionBudget?'"+sourceCommit+"':projectionDistance?'fe652168475290d50520a746b9aff023ab030ed6':");
patch("(projectionDistance?'src/domain/declared-distance-projection.distance.test.ts':","(projectionBudget?'src/domain/declared-distance-projection.budget.test.ts':projectionDistance?'src/domain/declared-distance-projection.distance.test.ts':");
const baselinePath=base+prefix+'-baseline.json',skeletonPath=base+prefix+'.test.skeleton',unitPath=base+prefix+'-unit.md',pins={[gp]:hash(gate),[baselinePath]:hash(baselineText),[skeletonPath]:hash(code)};for(const p of [unitPath,base+'projection-case-unit.mjs',base+'verification-diagnostics.mjs',base+'declared-distance-projection-proposal-unit.md','src/domain/exact-budget.ts','src/domain/exact-budget.test.ts','package.json','scripts/check-runtime.mts','RCF.md','.ia.rules/state/requests/FT-001/autocalc-evolution.md'])pins[p]=hash(read(p));
const manifest={schema:1,repoPath:'D:/trampo/jcem.pro-uber',unit:'FT-003.44.3t.6',prefix,profile:'declared-distance-projection-invalid-budget',unitPath,baselinePath,skeletonPath,testPath:target,testSha256:hash(code),priorTests:556,protectedFiles:126,oldSuites:67,newTests:1,cases:2,limits:'Orçamento inválido antes de K;2grupos eglobal pendentes.',pins};
const artifacts=[[baselinePath,baselineText],[skeletonPath,code],[base+prefix+'-manifest.json',JSON.stringify(manifest,null,2)+'\n'],[base+prefix+'-gate-patch.json',JSON.stringify({schema:1,beforeSha256:hash(oldGate),afterSha256:hash(gate),patches},null,2)+'\n']];for(const[p]of artifacts){guard(p);if(fs.existsSync(p))throw Error('exists:'+p);}for(const[p,s]of artifacts)save(p,s);guard(gp);fs.writeFileSync(gp,gate);console.log(JSON.stringify({unit:manifest.unit,sourceCommit,protectedFiles:126,oldSuites:67,priorTests:556,cases:2,virtualTypeErrors:0,testSha256:hash(code),driverSha256:hash(read(base+'projection-case-unit.mjs')),manifestSha256:hash(read(base+prefix+'-manifest.json')),gateSha256:hash(gate)}));
