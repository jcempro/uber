/** MPL-2.0; FT-003.44.1b.1. Materialização mecânica do contrato explícito. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import ts from 'typescript';
const root=fs.realpathSync('.'),base='.ia.rules/state/contexts/FT-001/';
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
const hash=s=>crypto.createHash('sha256').update(s).digest('hex');
function guard(rel){let p=root;for(const part of rel.split('/')){if(!part||part==='..')throw Error('path');p=path.join(p,part);if(fs.existsSync(p)){const stat=fs.lstatSync(p);if(stat.isSymbolicLink()||stat.isFile()&&stat.nlink!==1||stat.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
function read(p){guard(p);return fs.readFileSync(p,'utf8');}
function save(p,s){guard(p);if(fs.existsSync(p)){if(read(p)!==s)throw Error('artifact differs:'+p);}else fs.writeFileSync(p,s);}
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+'distance-time-identifiability-source-unit.md',base+'distance-time-identifiability-source-correction-unit.md',base+'distance-time-identifiability-failed-047154.md'])read(p);
const raw=read(base+'distance-time-identifiability-source-contract.json');
const expectedContract='d80eb8531c2ab3d8628989b9cb294f5a8fbd6f31a490ebfc9de72b91cba48ccc';
if(hash(raw)!==expectedContract)throw Error('contract drift');
const c=JSON.parse(raw),receipt=base+'distance-time-identifiability-source-apply-check.json';
if(c.schema!==1||c.unit!=='FT-003.44.1b.1'||c.target!=='src/domain/unlinked-distance-time.ts'||c.interface!=='UnlinkedDistanceTimeAssessment'||c.function!=='calculateUnlinkedDistanceTimeAssessment')throw Error('contract identity');
if(hash(read(c.dependency))!==c.dependencySha256)throw Error('dependency drift');
const baselineRaw=read(base+'linear-revenue-intersection-baseline.json');
if(hash(baselineRaw)!=='4f41c9da9dc1a52d03086322c51c7f212b0f7fda18c1a4c25f3ee6e8d5d667b7')throw Error('baseline pin');
const baseline=JSON.parse(baselineRaw),protectedFiles={...baseline.files,[c.dependency]:c.dependencySha256,'src/domain/linear-revenue-intersection.test.ts':'1e262ad529e0086d4b03ef6d0c1552b0d8fcbb8faef63af223c96a394e715129'};
function protect(){for(const[p,h]of Object.entries(protectedFiles))if(hash(read(p))!==h)throw Error('protected:'+p);}protect();
const literal=v=>v===null?'null':JSON.stringify(v);
const declarations=fields=>Object.entries(fields).map(([k,v])=>'  readonly '+k+': '+literal(v)+';').join('\n');
const nestedDeclaration=(key,value)=>'  readonly '+key+': {\n'+declarations(value).split('\n').map(l=>'  '+l).join('\n')+'\n  };';
const valueFields=fields=>Object.entries(fields).map(([k,v])=>'    '+k+': '+literal(v)+',').join('\n');
const source='/** MPL-2.0; RCF8.4; FT-003.44.1. Ausência declarada de vínculo receita/distância/tempo. */\n'
+"import type {ExactLimits} from './exact-budget';\n"
+"import {calculateConditionalLinearRevenueIntersection,type LinearRevenueIntersectionInput,type LinearRevenueIntersectionResult} from './linear-revenue-intersection';\n\n"
+'export interface '+c.interface+' {\n'+declarations(c.fields)+'\n  readonly revenue: LinearRevenueIntersectionResult;\n'+nestedDeclaration('distance',c.distance)+'\n'+nestedDeclaration('hours',c.hours)+'\n}\n\n'
+'export function '+c.function+'(input:LinearRevenueIntersectionInput,limits:ExactLimits):'+c.interface+' {\n'
+'  const revenue=calculateConditionalLinearRevenueIntersection(input,limits);\n'
+'  const distance=Object.freeze({\n'+valueFields(c.distance)+'\n  });\n'
+'  const hours=Object.freeze({\n'+valueFields(c.hours)+'\n  });\n'
+'  return Object.freeze({\n'+valueFields(c.fields)+'\n    revenue,distance,hours,\n  });\n}\n';
// reason tem contrato string; os demais discriminantes são literais readonly.
const finalSource=source.replaceAll(/readonly reason: "[^"\n]*";/g,'readonly reason: string;');
if(ts.createSourceFile(c.target,finalSource,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS).parseDiagnostics.length)throw Error('syntax');
if(hash(finalSource)!=='5a8b6ade87a196501c77c1ee8a96323ed61efa0c48b3a38cad58091affb9edae')throw Error('postimage');
const output={schema:1,unit:c.unit,sourcePath:c.target,sourceSha256:hash(finalSource),contractSha256:hash(raw),protectedFiles:Object.keys(protectedFiles).length,dependencySha256:c.dependencySha256,limits:'Source materialization only;types/lint separate;behavior/tests/full app pending.'};
if(process.argv.includes('--preflight')){console.log(JSON.stringify({...output,readOnly:true,...(process.argv.includes('--preview')?{sourcePreview:finalSource}:{})}));process.exit(0);}
guard(c.target);guard(receipt);
if(fs.existsSync(receipt)){const old=JSON.parse(read(receipt));if(old.sourceSha256!==output.sourceSha256||read(c.target)!==finalSource)throw Error('applied drift');console.log(JSON.stringify({...output,alreadyApplied:true}));process.exit(0);}
if(fs.existsSync(c.target))throw Error('target exists without receipt');
save(base+'distance-time-identifiability.implementation.skeleton',finalSource);
fs.writeFileSync(c.target,finalSource);protect();save(receipt,JSON.stringify(output,null,2)+'\n');console.log(JSON.stringify(output));
