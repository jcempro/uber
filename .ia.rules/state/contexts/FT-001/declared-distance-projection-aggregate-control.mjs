/** MPL-2.0; FT-003.44.3t.9; aplica rota pinada e verifica evidência sem suíte. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import {spawnSync} from 'node:child_process';
const root=fs.realpathSync('.'),base='.ia.rules/state/contexts/FT-001/',mp=base+'declared-distance-projection-aggregate-manifest.json',phase=process.argv[2],hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){if(path.isAbsolute(rel)||rel.includes('\\'))throw Error('relative path');let p=root;for(const a of rel.split('/')){if(!a||a==='..')throw Error('path');p=path.join(p,a);if(fs.existsSync(p)){const s=fs.lstatSync(p);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
function read(rel){guard(rel);return fs.readFileSync(rel,'utf8');}
read('AGENTS.md');read('.ia.rules/core/authority.md');const m=JSON.parse(read(mp));read(m.unitPath);
if(m.schema!==1||m.unit!=='FT-003.44.3t.9'||m.repoPath!=='D:/trampo/jcem.pro-uber')throw Error('manifest');
for(const[p,h]of Object.entries(m.pins))if(hash(read(p))!==h)throw Error('pin:'+p);
const baseline=JSON.parse(read(m.baselinePath));function protect(){for(const[p,h]of Object.entries(baseline.files))if(hash(read(p))!==h)throw Error('protected:'+p);}protect();
const code=read(m.skeletonPath);if(hash(code)!==m.afterSha256)throw Error('postimage');
if(phase==='--preflight'){if(hash(read(m.gatePath))!==m.beforeSha256)throw Error('preimage');const c=spawnSync(process.execPath,['--input-type=module','--check'],{input:code,encoding:'utf8',timeout:10000});if(c.error||c.status!==0)throw Error(c.error?.message||c.stderr);console.log(JSON.stringify({unit:m.unit,preflight:true,protectedFiles:129,effect:'none',runtimeTestsExecuted:false}));}
else if(phase==='apply'){
  guard(m.applyReceiptPath);const current=hash(read(m.gatePath));
  if(fs.existsSync(m.applyReceiptPath)){const r=JSON.parse(read(m.applyReceiptPath));if(r.afterSha256!==m.afterSha256||current!==m.afterSha256)throw Error('applied drift');console.log(JSON.stringify({...r,alreadyApplied:true}));}
  else{if(current!==m.beforeSha256)throw Error('preimage');fs.writeFileSync(m.gatePath,code);if(hash(read(m.gatePath))!==m.afterSha256)throw Error('postimage');protect();const r={schema:1,unit:m.unit,beforeSha256:m.beforeSha256,afterSha256:m.afterSha256,protectedFiles:129,route:'declared-distance-projection -> persisted evidence aggregate',runtimeTestsExecuted:false};fs.writeFileSync(m.applyReceiptPath,JSON.stringify(r,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify(r));}
}else if(phase==='verify'){
  const r=JSON.parse(read(m.applyReceiptPath));if(r.afterSha256!==m.afterSha256||hash(read(m.gatePath))!==m.afterSha256)throw Error('apply receipt');
  const run=spawnSync(process.execPath,[m.gatePath,'declared-distance-projection'],{cwd:root,stdio:'inherit',timeout:30000});protect();if(run.error)throw run.error;process.exit(run.status??1);
}else throw Error('usage --preflight|apply|verify');
