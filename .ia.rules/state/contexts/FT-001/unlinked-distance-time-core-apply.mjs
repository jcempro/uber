/** MPL-2.0; FT-003.44.1c. Reuso AST de sete casos aceitos + captura de entradas. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import ts from 'typescript';import {spawnSync} from 'node:child_process';
const root=fs.realpathSync('.'),base='.ia.rules/state/contexts/FT-001/',prefix='unlinked-distance-time',sourcePath='src/domain/'+prefix+'.ts',testPath='src/domain/'+prefix+'.test.ts',verifier=base+'maintenance-adoption-schema-verify.mjs',receipt=base+prefix+'-build-check.json',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){let p=root;for(const part of rel.split('/')){if(!part||part==='..')throw Error('path');p=path.join(p,part);if(fs.existsSync(p)){const s=fs.lstatSync(p);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
function read(p){guard(p);return fs.readFileSync(p,'utf8');}function save(p,s){guard(p);if(fs.existsSync(p)){if(read(p)!==s)throw Error('artifact differs:'+p);}else fs.writeFileSync(p,s);}
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+prefix+'-unit.md'])read(p);
const expectedTest='c75aeadf3470fb49e507f24bc0ce89cd68a2022fcb033f97591664fac2c203d9',expectedGate='ee83dcef903bf1a63a73e8eb6fb5b4c7ddd696f727f94e6e316719d2284e8427';
guard(receipt);if(fs.existsSync(receipt)){const r=JSON.parse(read(receipt));if(hash(read(testPath))!==expectedTest||hash(read(verifier))!==expectedGate)throw Error('applied drift');console.log(JSON.stringify({...r,alreadyApplied:true}));process.exit(0);}
const oldBaseline=read(base+'linear-revenue-intersection-baseline.json');if(hash(oldBaseline)!=='4f41c9da9dc1a52d03086322c51c7f212b0f7fda18c1a4c25f3ee6e8d5d667b7')throw Error('baseline pin');
const old=JSON.parse(oldBaseline),intersectionPath='src/domain/linear-revenue-intersection.ts',acceptedPath='src/domain/linear-revenue-intersection.test.ts',accepted=read(acceptedPath),sourceSha256=hash(read(sourcePath));
if(sourceSha256!=='5a8b6ade87a196501c77c1ee8a96323ed61efa0c48b3a38cad58091affb9edae'||hash(accepted)!=='1e262ad529e0086d4b03ef6d0c1552b0d8fcbb8faef63af223c96a394e715129'||hash(read(intersectionPath))!=='c30b097532355cc9eee2c0062663c0eea515eb76b5a327bd1eaf7f65417a68d6')throw Error('source/test pin');
const baseline={...old,sourceCommit:'f93e49a06a4151374a076cc40f116cb39262e31e',priorTests:517,files:{...old.files,[intersectionPath]:hash(read(intersectionPath)),[acceptedPath]:hash(accepted),[sourcePath]:sourceSha256},testCounts:{...old.testCounts,[path.resolve(acceptedPath).replaceAll('\\','/')]:33}};
if(old.priorTests!==484||Object.keys(old.files).length!==110||Object.keys(old.testCounts).length!==57||Object.keys(baseline.files).length!==113||Object.keys(baseline.testCounts).length!==58||Object.values(baseline.testCounts).reduce((a,b)=>a+b,0)!==517)throw Error('baseline shape');
function protect(){for(const[p,h]of Object.entries(baseline.files))if(hash(read(p))!==h)throw Error('protected:'+p);}protect();
const sf=ts.createSourceFile(acceptedPath,accepted,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS),functions=new Map(),tests=new Map();function walk(n){if(ts.isFunctionDeclaration(n)&&n.name)functions.set(n.name.text,n.getText(sf));if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='it'&&ts.isStringLiteral(n.arguments[0]))tests.set(n.arguments[0].text,n.getText(sf)+';');ts.forEachChild(n,walk);}walk(sf);
const names=['intervalo positivo com incidências completas','igualdade positiva produz ponto fechado','mínimo acima do máximo produz vazio','teto independente da receita conserva mínimo','teto ausente conserva margem e dependência única','comparação final indisponível conserva os dois limites calculáveis'];
if(names.some(n=>!tests.has(n))||['r','baseInput','root','intersectionFrozen'].some(n=>!functions.has(n)))throw Error('accepted nodes');
function once(s,a,b){if(s.split(a).length!==2)throw Error('exact transform:'+a);return s.replace(a,b);}
const rootHelper=once(functions.get('root'),'const result = calculateConditionalLinearRevenueIntersection(input, policy);','const composed = calculateUnlinkedDistanceTimeAssessment(input, policy);\n  assertUnlinked(composed);\n  const result = composed.revenue;');
const rootFailureName='recurso insuficiente na entrada comum preserva diagnóstico sem executar derivados';
if(!tests.has(rootFailureName))throw Error('accepted root failure');
const rootFailureTest=once(once(tests.get(rootFailureName),'const result=calculateConditionalLinearRevenueIntersection(','const composed=calculateUnlinkedDistanceTimeAssessment('),"if(result.status!=='unavailable')","assertUnlinked(composed);const result=composed.revenue;\n  if(result.status!=='unavailable')");
const assertion=`function assertUnlinked(result: ReturnType<typeof calculateUnlinkedDistanceTimeAssessment>) {
  expect(result.kind).toBe('projection');
  expect(result.linkage).toBe('not-provided');
  expect(result.physicalFeasibility).toBe('not-evaluated');
  expect(result.distance).toMatchObject({status:'not-identifiable',code:'missing-revenue-distance-link',minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null});
  expect(result.hours).toMatchObject({status:'not-identifiable',code:'missing-revenue-time-link',minimumConnectedHours:null,infimumConnectedHours:null,minimumAttained:null});
  expect(result.distance.reason.trim().length).toBeGreaterThan(0);
  expect(result.hours.reason.trim().length).toBeGreaterThan(0);
  expect(result).not.toHaveProperty('globalFeasibility');
  intersectionFrozen(result);
}`;
const capture=`it('captura K e política uma vez sem inferir ótimo físico nem congelar inputs',()=>{
  let distanceReads=0,lengthReads=0,digitReads=0;
  const initial=baseInput(),input={...initial,model:{...initial.model}},distance=input.totalDistance;
  Object.defineProperty(input,'totalDistance',{enumerable:true,configurable:true,get(){distanceReads++;return distanceReads===1?distance:r('0');}});
  const limits={get maxInputLength(){lengthReads++;return lengthReads===1?256:0;},get maxDigits(){digitReads++;return digitReads===1?64:0;}};
  const result=calculateUnlinkedDistanceTimeAssessment(input,limits);
  assertUnlinked(result);
  expect(result.revenue).toMatchObject({status:'conditional',value:{assessment:{status:'ready',value:{case:'bounded',lower:{case:'minimum',minimumCreditedRevenue:r('6800','7')},maximumCreditedRevenue:r('3200','3')}}}});
  expect([distanceReads,lengthReads,digitReads]).toStrictEqual([1,1,1]);
  expect(Object.isFrozen(input)).toBe(false);expect(Object.isFrozen(limits)).toBe(false);
  const snapshot=JSON.stringify(result);
  input.fixedCosts=r('999');input.model.reason='mutado';Object.defineProperty(input,'totalDistance',{value:r('1'),writable:true,enumerable:true,configurable:true});
  expect(JSON.stringify(result)).toBe(snapshot);
});`;
const after="/** MPL-2.0; FT-003.44.1c; expectativas financeiras de RCF8.4 reutilizadas por AST. */\nimport {describe,it,expect} from 'vitest';\nimport {calculateUnlinkedDistanceTimeAssessment} from './unlinked-distance-time';\nimport type {LinearRevenueIntersectionInput} from './linear-revenue-intersection';\nconst policy={maxInputLength:256,maxDigits:64};\n"+['r','baseInput','intersectionFrozen'].map(n=>functions.get(n)).join('\n\n')+'\n\n'+assertion+'\n\n'+rootHelper+"\n\ndescribe('unlinked-distance-time',()=>{\n"+names.map(n=>tests.get(n)).join('\n\n')+'\n\n'+rootFailureTest+'\n\n'+capture+'\n});\n';
if(ts.createSourceFile(testPath,after,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS).parseDiagnostics.length)throw Error('test syntax');
let gate=read(verifier);const gateBeforeSha256=hash(gate);if(gateBeforeSha256!=='502770ff1995227629a14bd6e82f7e3a4e6fe74dd5a4e1c79d209273a057fb1b')throw Error('gate preimage');function replace(a,b){gate=once(gate,a,b);}
replace("'revenue-intersection'].includes(profile)","'revenue-intersection','unlinked-distance-time'].includes(profile)");
replace("const prefix=profile==='revenue-intersection'?","const prefix=profile==='unlinked-distance-time'?'unlinked-distance-time':profile==='revenue-intersection'?");
replace('unit=intersectionResource?',"unit=profile==='unlinked-distance-time'?'FT-003.44.1c':intersectionResource?");
replace('requiredNew=intersectionResource?',"requiredNew=profile==='unlinked-distance-time'?8:intersectionResource?");
replace('const generated=intersectionResource?',"if(profile==='unlinked-distance-time'&&(snapshot.priorTests!==517||Object.keys(snapshot.files).length!==113||Object.keys(snapshot.testCounts).length!==58||snapshot.sourceCommit!=='f93e49a06a4151374a076cc40f116cb39262e31e'))throw Error('unlinked baseline');\nconst generated=intersectionResource?");
replace("if(profile==='rates'&&generated.sourceSha256", "if(profile==='unlinked-distance-time'&&(generated.sourcePath!=='src/domain/unlinked-distance-time.ts'||generated.testPath!=='src/domain/unlinked-distance-time.test.ts'||generated.sourceSha256!=='5a8b6ade87a196501c77c1ee8a96323ed61efa0c48b3a38cad58091affb9edae'||fs.readFileSync(generated.testPath,'utf8')!==fs.readFileSync(base+'unlinked-distance-time.core.test.skeleton','utf8')))throw Error('unlinked reviewed source/test');\nif(profile==='rates'&&generated.sourceSha256");
const r={schema:1,unit:'FT-003.44.1c',sourcePath,testPath,sourceSha256,testSha256:hash(after),acceptedTestSha256:hash(accepted),gateBeforeSha256,gateAfterSha256:hash(gate),protectedFiles:113,reusedCases:[...names,rootFailureName],limits:'Unlinked composition only;8 integration cases;valid links/unknown K/full identifiability/ledger/UI/app pending.'};
if(process.argv.includes('--preflight')){const check=spawnSync(process.execPath,['--check','--input-type=module'],{input:gate,encoding:'utf8',timeout:10000,maxBuffer:20000});if(check.status!==0)throw Error('gate syntax:'+check.stderr);console.log(JSON.stringify({...r,readOnly:true,gateSyntax:check.status,...(process.argv.includes('--preview')?{capturePreview:capture,rootPreview:rootHelper}:{})}));process.exit(0);}
if(hash(after)!==expectedTest||hash(gate)!==expectedGate)throw Error('postimage');guard(testPath);if(fs.existsSync(testPath))throw Error('test exists without receipt');
save(base+prefix+'-baseline.json',JSON.stringify(baseline,null,2)+'\n');save(base+prefix+'.core.test.skeleton',after);save(base+prefix+'.gate-before.mjs.txt',read(verifier));fs.writeFileSync(testPath,after);fs.writeFileSync(verifier,gate);protect();save(receipt,JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r));
