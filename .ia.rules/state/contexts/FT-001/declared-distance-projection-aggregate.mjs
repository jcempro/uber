/** MPL-2.0; FT-003.44.3t.9; agrega evidência já executada, sem nova suíte. */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';
const base='.ia.rules/state/contexts/FT-001/',manifestPath=base+'declared-distance-projection-aggregate-manifest.json';
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
export function assertProjectionResults(report,counts,groups){
  if(!report.success||report.numTotalTests!==559||report.numPassedTests!==559||report.numFailedTests!==0||report.numPendingTests!==0||report.numTodoTests!==0||report.numFailedTestSuites!==0||report.numPendingTestSuites!==0||report.numPassedTestSuites!==report.numTotalTestSuites)throw Error('unpassed final suite');
  if(report.testResults?.length!==70||Object.keys(counts).length!==70||groups.length!==8||groups.reduce((n,g)=>n+g.itCount,0)!==12)throw Error('aggregate shape');
  const seen=new Set();let total=0;
  for(const suite of report.testResults){const name=suite.name.replaceAll('\\','/');if(seen.has(name)||!Object.hasOwn(counts,name)||suite.status!=='passed'||suite.assertionResults?.length!==counts[name])throw Error('suite/count:'+name);seen.add(name);for(const a of suite.assertionResults){if(a.status!=='passed'||a.failureMessages?.length)throw Error('assertion:'+name);total++;}}
  if(total!==559||seen.size!==70)throw Error('assertion total');
  for(const g of groups){const n='D:/trampo/jcem.pro-uber/'+g.testPath;if(counts[n]!==g.itCount||!seen.has(n))throw Error('missing group:'+g.testPath);}
  return {total:559,passed:559,newAssertions:12,groups:8,suites:70,failed:0,pending:0,todo:0};
}
export function aggregateProjectionEvidence(){
  const root=fs.realpathSync('.');if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
  function guard(rel){if(path.isAbsolute(rel)||rel.includes('\\'))throw Error('relative path');let p=root;for(const a of rel.split('/')){if(!a||a==='..')throw Error('path');p=path.join(p,a);if(fs.existsSync(p)){const s=fs.lstatSync(p);if(s.isSymbolicLink()||s.isFile()&&s.nlink!==1||s.isDirectory()&&fs.existsSync(path.join(p,'.git')))throw Error('linked');}}}
  function read(rel){guard(rel);return fs.readFileSync(rel,'utf8');}
  read('AGENTS.md');read('.ia.rules/core/authority.md');const m=JSON.parse(read(manifestPath));read(m.unitPath);
  if(m.schema!==1||m.unit!=='FT-003.44.3t.9'||m.repoPath!=='D:/trampo/jcem.pro-uber'||m.sourceCommit!=='cf0ba0df1e5aa6cd9f5673f1406bf41715c46522')throw Error('manifest');
  for(const[p,h]of Object.entries(m.pins))if(hash(read(p))!==h)throw Error('pin:'+p);
  if(hash(read(m.gatePath))!==m.afterSha256)throw Error('gate postimage');
  const baseline=JSON.parse(read(m.baselinePath)),original=JSON.parse(read(m.originalBaselinePath));
  if(original.priorTests!==547||Object.keys(original.files).length!==121||Object.keys(original.testCounts).length!==62||baseline.priorTests!==559||Object.keys(baseline.files).length!==129||Object.keys(baseline.testCounts).length!==70)throw Error('baseline shape');
  for(const[p,h]of Object.entries(baseline.files))if(hash(read(p))!==h)throw Error('protected:'+p);
  for(const[p,h]of Object.entries(original.files))if(baseline.files[p]!==h)throw Error('original file:'+p);
  for(const[p,n]of Object.entries(original.testCounts))if(baseline.testCounts[p]!==n)throw Error('original suite:'+p);
  const check=JSON.parse(read(m.finalCheckPath));
  if(check.schema!==1||check.unit!=='FT-003.44.3t.8'||check.tests.total!==559||check.tests.passed!==559||check.tests.newSuite!==1||check.protectedFiles!==128||check.node!=='v24.22.1'||check.commands.length!==3)throw Error('final verification');
  for(const n of ['types','lint','tests'])if(check.commands.filter(c=>c.name===n&&c.status===0).length!==1)throw Error('command evidence:'+n);
  for(const[p,h]of Object.entries(check.files))if(baseline.files[p]!==h)throw Error('final file:'+p);
  const proof=assertProjectionResults(JSON.parse(read(m.finalVitestPath)),baseline.testCounts,m.groups);
  const result={schema:1,unit:m.unit,mode:'persisted-evidence',sourceCommit:m.sourceCommit,sourceSha256:baseline.files['src/domain/declared-distance-projection.ts'],tests:proof,protectedFiles:129,groups:m.groups,commands:check.commands.map(c=>({name:c.name,status:c.status,evidenceOnly:true})),evidence:{jobId:'a3ec2366-0687-4de0-a77c-b394dab2bc3a',finalCheckPath:m.finalCheckPath,finalCheckSha256:m.pins[m.finalCheckPath],finalVitestPath:m.finalVitestPath,finalVitestSha256:m.pins[m.finalVitestPath]},limits:m.limits};
  const text=JSON.stringify(result,null,2)+'\n';guard(m.reportPath);if(fs.existsSync(m.reportPath)){if(read(m.reportPath)!==text)throw Error('existing aggregate drift');}else fs.writeFileSync(m.reportPath,text,{flag:'wx'});
  console.log(JSON.stringify(result));return result;
}
