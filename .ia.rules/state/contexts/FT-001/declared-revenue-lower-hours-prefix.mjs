/** MPL-2.0; checkpoint parcial determinístico, sem inferência/testes funcionais. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import ts from 'typescript';
const p='.ia.rules/state/contexts/FT-001/declared-revenue-lower-hours-prefix',hash=x=>crypto.createHash('sha256').update(x).digest('hex'),root=fs.realpathSync('.');
if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
function guard(rel){if(path.isAbsolute(rel)||rel.includes('\\'))throw Error('relative');let at=root;for(const part of rel.split('/')){if(!part||part==='..'||part==='.')throw Error('path');at=path.join(at,part);if(fs.existsSync(at)){const s=fs.lstatSync(at);if(s.isSymbolicLink()||(s.isFile()&&s.nlink!==1)||(s.isDirectory()&&fs.existsSync(path.join(at,'.git'))))throw Error('linked');}}}
function read(rel){guard(rel);return fs.readFileSync(rel,'utf8');}
function save(rel,obj){guard(rel);const text=JSON.stringify(obj,null,2)+'\n';if(fs.existsSync(rel)){if(read(rel)!==text)throw Error('receipt drift');}else fs.writeFileSync(rel,text,{flag:'wx'});}
read('AGENTS.md');read('.ia.rules/core/authority.md');const m=JSON.parse(read(p+'-manifest.json'));read(m.unitPath);
if(m.schema!==1||m.unit!=='FT-003.44.4d.1a'||m.target!=='src/domain/declared-revenue-lower-hours.ts')throw Error('manifest');
for(const[x,h]of Object.entries(m.pins))if(hash(read(x))!==h)throw Error('pin:'+x);
const baseline=JSON.parse(read(m.baselinePath));if(baseline.priorTests!==573||Object.keys(baseline.files).length!==133)throw Error('baseline');
function protect(){for(const[x,h]of Object.entries(baseline.files))if(hash(read(x))!==h)throw Error('protected:'+x);}protect();
const after=read(m.template);if(hash(after)!==m.afterSha256||!after.startsWith(read(m.prelude)))throw Error('template');
function verifyTypeAndShape(source){
 const sf=ts.createSourceFile(m.target,source,ts.ScriptTarget.Latest,true),fn=sf.statements.filter(ts.isFunctionDeclaration),st=fn[0]?.body?.statements;
 if(sf.parseDiagnostics.length||fn.length!==1||st?.length!==4||!ts.isVariableStatement(st[0])||!ts.isIfStatement(st[1])||!ts.isIfStatement(st[2])||!ts.isThrowStatement(st[3])||fn[0].name?.text!=='projectDeclaredRevenueLowerHours')throw Error('prefix AST');
 if(st[1].expression.getText(sf)!=='!snapshot.valid'||st[2].expression.getText(sf)!=="sourceDistance.status==='unavailable'"||!st[3].getText(sf).includes('WORKER_IMPLEMENTATION_REQUIRED'))throw Error('guard order');
 const cfg=ts.readConfigFile('tsconfig.json',ts.sys.readFile);if(cfg.error)throw Error('tsconfig');const options=ts.parseJsonConfigFileContent(cfg.config,ts.sys,root).options,abs=path.resolve(m.target),host=ts.createCompilerHost(options),get=host.getSourceFile.bind(host),exists=host.fileExists.bind(host);
 host.getSourceFile=(n,v,...r)=>path.resolve(n).toLowerCase()===abs.toLowerCase()?ts.createSourceFile(n,source,v,true):get(n,v,...r);host.fileExists=n=>path.resolve(n).toLowerCase()===abs.toLowerCase()||exists(n);
 const errors=ts.getPreEmitDiagnostics(ts.createProgram([abs],{...options,noEmit:true,incremental:false,noUnusedLocals:false,noUnusedParameters:false},host)).map(d=>ts.flattenDiagnosticMessageText(d.messageText,'\n'));if(errors.length)throw Error(JSON.stringify(errors));
}
const phase=process.argv[2];
if(phase==='--preflight'){verifyTypeAndShape(after);console.log(JSON.stringify({preflight:true,effect:'none',partial:true,officialChecks:false}));}
else if(phase==='patch'){
 const before=read(m.target),h=hash(before);if(h!==m.beforeSha256&&h!==m.afterSha256)throw Error('preimage');
 if(h===m.beforeSha256){fs.writeFileSync(m.target,after);if(hash(read(m.target))!==m.afterSha256)throw Error('postimage');}
 protect();save(p+'-apply-check.json',{schema:1,unit:m.unit,beforeSha256:m.beforeSha256,afterSha256:m.afterSha256,partial:true});console.log(JSON.stringify({patched:true,partial:true,afterSha256:m.afterSha256}));
}else if(phase==='verify'){
 const source=read(m.target);if(hash(source)!==m.afterSha256)throw Error('postimage');const receipt=JSON.parse(read(p+'-apply-check.json'));if(receipt.afterSha256!==m.afterSha256)throw Error('apply receipt');verifyTypeAndShape(source);protect();
 save(p+'-check.json',{schema:1,unit:m.unit,sourceSha256:m.afterSha256,partial:true,remaining:'WORKER_IMPLEMENTATION_REQUIRED',virtualTypeErrors:0,unusedChecks:false,officialChecks:false,functionalTests:false,protectedFiles:133,priorAcceptedTests:573});console.log(JSON.stringify({verified:true,partial:true,virtualTypeErrors:0,officialChecks:false,functionalTests:false,protectedFiles:133}));
}else throw Error('phase');
