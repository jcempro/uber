/** MPL-2.0; transposição exata preparada pelo supervisor, sem inferência. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const root=fs.realpathSync('.'),p='.ia.rules/state/contexts/FT-001/declared-revenue-lower-hours-body',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){if(path.isAbsolute(rel)||rel.includes('\\'))throw Error('relative');let at=root;for(const s of rel.split('/')){if(!s||s==='..'||s==='.')throw Error('path');at=path.join(at,s);if(fs.existsSync(at)){const x=fs.lstatSync(at);if(x.isSymbolicLink()||(x.isFile()&&x.nlink!==1)||(x.isDirectory()&&fs.existsSync(path.join(at,'.git'))))throw Error('linked');}}}
function read(rel){guard(rel);return fs.readFileSync(rel,'utf8');}
read('AGENTS.md');read('.ia.rules/core/authority.md');const m=JSON.parse(read(p+'-manifest.json'));read(m.unitPath);
if(m.schema!==1||m.unit!=='FT-003.44.4d.1b'||m.target!=='src/domain/declared-revenue-lower-hours.ts')throw Error('manifest');
for(const[x,h]of Object.entries(m.pins))if(hash(read(x))!==h)throw Error('pin:'+x);
const baseline=JSON.parse(read(m.baselinePath));if(baseline.priorTests!==573||Object.keys(baseline.files).length!==133)throw Error('baseline');
function protect(){for(const[x,h]of Object.entries(baseline.files))if(hash(read(x))!==h)throw Error('protected:'+x);}protect();
const source=read(m.target),after=read(m.template);if(hash(after)!==m.afterSha256||!after.startsWith(m.acceptedPrefix)||after.includes('WORKER_IMPLEMENTATION_REQUIRED'))throw Error('template');
const beforeHash=hash(source);if(beforeHash!==m.beforeSha256&&beforeHash!==m.afterSha256)throw Error('preimage');
if(beforeHash===m.beforeSha256){fs.writeFileSync(m.target,after);if(hash(read(m.target))!==m.afterSha256)throw Error('postimage');}protect();
const receipt={schema:1,unit:m.unit,beforeSha256:m.beforeSha256,afterSha256:m.afterSha256,sourcePath:m.sourcePath,sourceSha256:m.pins[m.sourcePath],functionalTests:false},out=p+'-apply-check.json',text=JSON.stringify(receipt,null,2)+'\n';guard(out);if(fs.existsSync(out)){if(read(out)!==text)throw Error('receipt drift');}else fs.writeFileSync(out,text,{flag:'wx'});
console.log(JSON.stringify({patched:true,afterSha256:m.afterSha256,protectedFiles:133,functionalTests:false}));
