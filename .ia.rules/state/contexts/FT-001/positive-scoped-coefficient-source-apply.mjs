/** MPL-2.0; FT-003.44.2c.1. Aplica somente composição literal revisada. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import ts from 'typescript';
const root=fs.realpathSync('.'),base='.ia.rules/state/contexts/FT-001/',target='src/domain/positive-scoped-coefficient.ts',receipt=base+'positive-scoped-coefficient-source-apply-check.json',expected='ff423a7555b92c302e58c18543d1f45b0e421a2d40d99e2f14baebd84007eab2',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){let p=root;for(const part of rel.split('/')){if(!part||part==='..')throw Error('path');p=path.join(p,part);if(fs.existsSync(p)){const s=fs.lstatSync(p);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
function read(p){guard(p);return fs.readFileSync(p,'utf8');}function save(p,s){guard(p);if(fs.existsSync(p)){if(read(p)!==s)throw Error('artifact differs:'+p);}else fs.writeFileSync(p,s);}
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+'positive-scoped-coefficient-source-unit.md'])read(p);
const raw=read(base+'declared-distance-link-schema-baseline.json');if(hash(raw)!=='dceb82416b12500b210d426e92d3a155698543fa5ac7c83f6efa6bdd80d14e98')throw Error('baseline pin');const baseline=JSON.parse(raw);
if(baseline.priorTests!==525||Object.keys(baseline.files).length!==115||Object.keys(baseline.testCounts).length!==59)throw Error('baseline shape');
const protectedFiles={...baseline.files,'src/domain/declared-distance-link-schema.test.ts':'a1aace749691c938ed307eed86d6d10444f48da77d92269967521c954caf9ce5'};
function protect(){for(const[p,h]of Object.entries(protectedFiles))if(hash(read(p))!==h)throw Error('protected:'+p);}protect();
const source=read(base+'positive-scoped-coefficient.implementation.skeleton');if(hash(source)!==expected)throw Error('source pin');
const sf=ts.createSourceFile(target,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS),calls={inspectExactLimits:0,resolveScopedNumericParameter:0,compareExactRationals:0},forbidden=[];
function visit(n){if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&Object.hasOwn(calls,n.expression.text))calls[n.expression.text]++;if(ts.isAsExpression(n)||ts.isTypeAssertionExpression(n)||ts.isNonNullExpression(n)||n.kind===ts.SyntaxKind.BigIntLiteral)forbidden.push(ts.SyntaxKind[n.kind]);ts.forEachChild(n,visit);}visit(sf);
if(sf.parseDiagnostics.length||forbidden.length||Object.values(calls).some(n=>n!==1))throw Error('syntax/call shape');
const r={schema:1,unit:'FT-003.44.2c.1',sourcePath:target,sourceSha256:expected,protectedFiles:Object.keys(protectedFiles).length,calls,limits:'Source/structure only;types/lint separate,behavior tests/full link/factual admission/solver/app pending.'};
if(process.argv.includes('--preflight')){console.log(JSON.stringify({...r,readOnly:true}));process.exit(0);}
guard(target);guard(receipt);if(fs.existsSync(receipt)){const old=JSON.parse(read(receipt));if(old.sourceSha256!==expected||read(target)!==source)throw Error('applied drift');console.log(JSON.stringify({...r,alreadyApplied:true}));process.exit(0);}
if(fs.existsSync(target))throw Error('target exists without receipt');fs.writeFileSync(target,source);protect();save(receipt,JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r));
