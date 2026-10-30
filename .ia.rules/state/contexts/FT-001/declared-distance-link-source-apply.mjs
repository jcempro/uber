/** MPL-2.0; FT-003.44.2b. Materialização de contrato estrutural por tabela explícita. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import ts from 'typescript';
const root=fs.realpathSync('.'),base='.ia.rules/state/contexts/FT-001/',receipt=base+'declared-distance-link-source-apply-check.json',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){let p=root;for(const part of rel.split('/')){if(!part||part==='..')throw Error('path');p=path.join(p,part);if(fs.existsSync(p)){const s=fs.lstatSync(p);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
function read(p){guard(p);return fs.readFileSync(p,'utf8');}function save(p,s){guard(p);if(fs.existsSync(p)){if(read(p)!==s)throw Error('artifact differs:'+p);}else fs.writeFileSync(p,s);}
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+'optional-link-contract-decision.md',base+'declared-distance-link-source-unit.md'])read(p);
const raw=read(base+'declared-distance-link-source-contract.json');if(hash(raw)!=='400166eb29a9e76a9897853db81d04785845659c0799e84c8f7bc846afd970c4')throw Error('contract drift');const c=JSON.parse(raw);
if(c.schema!==1||c.unit!=='FT-003.44.2b'||c.target!=='src/domain/declared-distance-link-schema.ts'||c.interface!=='DeclaredProportionalDistanceLink'||c.export!=='DECLARED_PROPORTIONAL_DISTANCE_LINK_STRUCTURE_SCHEMA'||c.modelKind!=='declared-proportional-total-distance')throw Error('contract identity');
const snapshot=JSON.parse(read(base+'unlinked-distance-time-baseline.json'));
if(snapshot.priorTests!==517||Object.keys(snapshot.files).length!==113||Object.keys(snapshot.testCounts).length!==58)throw Error('baseline shape');
const protectedFiles={...snapshot.files,'src/domain/unlinked-distance-time.test.ts':'c75aeadf3470fb49e507f24bc0ce89cd68a2022fcb033f97591664fac2c203d9'};
if(protectedFiles['src/domain/model.ts']!=='2c49be9dc99d29ae2d882584f63d59478bf5024fc34b30b5ea67456f5f4f2573'||protectedFiles['src/domain/provenance-schema.ts']!=='727f2fc79a8d3d30cb717202eb06038a063628a41cc84e90dfacd0e069f2e4d5')throw Error('canonical source pins');
function protect(){for(const[p,h]of Object.entries(protectedFiles))if(hash(read(p))!==h)throw Error('protected:'+p);}protect();
const types={'model-kind':JSON.stringify(c.modelKind),'non-blank':'string','canonical-provenance':'Provenance'},schemas={'model-kind':'literal('+JSON.stringify(c.modelKind)+')','non-blank':'nonBlankTextSchema','canonical-provenance':'PROVENANCE_STRUCTURE_SCHEMA'};
if(Object.values(c.fields).some(k=>!Object.hasOwn(types,k)))throw Error('field kind');
const source='/** MPL-2.0; RCF8.4; FT-003.44.2. '+c.semantics+' */\n'
+"import {check,literal,pipe,strictObject,string,type GenericSchema} from 'valibot';\nimport type {Provenance} from './model';\nimport {PROVENANCE_STRUCTURE_SCHEMA} from './provenance-schema';\n\n"
+'export interface '+c.interface+' {\n'+Object.entries(c.fields).map(([name,kind])=>'  readonly '+name+': '+types[kind]+';').join('\n')+'\n}\n\n'
+"const nonBlankTextSchema=pipe(string(),check((value:string)=>value.trim().length>0,'Informe texto não vazio.'));\n\n"
+'/** Somente estrutura; IDs/unidades/positividade/escopo e fundamento físico/factual não avaliados. */\n'
+'export const '+c.export+':GenericSchema<'+c.interface+'>=strictObject({\n'+Object.entries(c.fields).map(([name,kind])=>'  '+name+': '+schemas[kind]+',').join('\n')+'\n});\n';
if(ts.createSourceFile(c.target,source,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS).parseDiagnostics.length)throw Error('source syntax');
const r={schema:1,unit:c.unit,sourcePath:c.target,sourceSha256:hash(source),contractSha256:hash(raw),protectedFiles:Object.keys(protectedFiles).length,limits:'Structural declaration/types/lint only;no numerical or factual admission,solver,activation,behavior tests/full app pending.'};
if(process.argv.includes('--preflight')){console.log(JSON.stringify({...r,readOnly:true,...(process.argv.includes('--preview')?{sourcePreview:source}:{})}));process.exit(0);}
if(hash(source)!=='62f444daed3bc46c3dd78e3c27042778753ee6ccc75b8d4e64e5e66b0e1c7e89')throw Error('source postimage');guard(receipt);guard(c.target);
if(fs.existsSync(receipt)){const previous=JSON.parse(read(receipt));if(previous.sourceSha256!==r.sourceSha256||read(c.target)!==source)throw Error('applied drift');console.log(JSON.stringify({...r,alreadyApplied:true}));process.exit(0);}
if(fs.existsSync(c.target))throw Error('target exists without receipt');save(base+'declared-distance-link.implementation.skeleton',source);fs.writeFileSync(c.target,source);protect();save(receipt,JSON.stringify(r,null,2)+'\n');console.log(JSON.stringify(r));
