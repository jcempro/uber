/** MPL-2.0; reconciliação do formato AST antes de qualquer job. */
import fs from 'node:fs';import crypto from 'node:crypto';import path from 'node:path';
const b='.ia.rules/state/contexts/FT-001/',p=b+'declared-distance-projection-invalid-budget-tests',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(fs.realpathSync('.').replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
for(const rel of [p+'-manifest.json',p+'.test.skeleton',p+'-format-reconcile.json']){let at=process.cwd();for(const part of rel.split('/')){at=path.join(at,part);if(fs.existsSync(at)){const s=fs.lstatSync(at);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(at,'.git')))throw Error('linked');}}}
for(const rel of ['AGENTS.md','.ia.rules/core/authority.md',p+'-unit.md'])fs.readFileSync(rel,'utf8');
const old=fs.readFileSync(p+'-manifest.json','utf8');if(hash(old)!=='e2063c588bf55b26bb956ce566a570b1186f70e7abab6e81b117ce4f2af62fd7')throw Error('manifest drift');
const m=JSON.parse(old),code=fs.readFileSync(p+'.test.skeleton','utf8'),before=m.testSha256,after=hash(code);
if(code.split('const cases:readonly {id:string;policy:{maxInputLength:number;maxDigits:number}}[]=[').length!==2||code.includes('] as const;'))throw Error('format');
m.testSha256=after;m.pins[p+'.test.skeleton']=after;const next=JSON.stringify(m,null,2)+'\n';
fs.writeFileSync(p+'-format-reconcile.json',JSON.stringify({schema:1,stage:'preflight-before-job',cause:'as const wraps ArrayLiteralExpression; driver counts only direct literal',correction:'explicit readonly array type, unchanged cases/assertions',beforeSha256:before,afterSha256:after,manifestSha256:hash(next)},null,2)+'\n',{flag:'wx'});
fs.writeFileSync(p+'-manifest.json',next);console.log(JSON.stringify({testSha256:after,manifestSha256:hash(next)}));
