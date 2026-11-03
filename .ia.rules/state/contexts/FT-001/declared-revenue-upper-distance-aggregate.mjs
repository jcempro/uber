/** MPL-2.0; compõe evidências aceitas; não executa testes ou comandos. */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import ts from 'typescript';
const prefix='.ia.rules/state/contexts/FT-001/declared-revenue-upper-distance-aggregate';
const hash=v=>crypto.createHash('sha256').update(v).digest('hex');
const eq=(a,b,label)=>{if(JSON.stringify(a)!==JSON.stringify(b))throw Error(label);};
export function aggregateUpperDistanceEvidence(preflight=false){
 const root=fs.realpathSync('.');
 if(root.replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('root');
 function guard(rel){
  if(path.isAbsolute(rel)||rel.includes('\\'))throw Error('relative');
  let at=root;
  for(const part of rel.split('/')){
   if(!part||part==='..'||part==='.')throw Error('path');
   at=path.join(at,part);
   if(fs.existsSync(at)){
    const s=fs.lstatSync(at);
    if(s.isSymbolicLink()||(s.isFile()&&s.nlink!==1)||(s.isDirectory()&&fs.existsSync(path.join(at,'.git'))))throw Error('linked:'+rel);
   }
  }
 }
 function read(rel){guard(rel);return fs.readFileSync(rel,'utf8');}
 function save(rel,value){
  guard(rel);const text=JSON.stringify(value,null,2)+'\n';
  if(fs.existsSync(rel)){if(read(rel)!==text)throw Error('existing evidence drift:'+rel);}
  else fs.writeFileSync(rel,text,{flag:'wx'});
 }
 read('AGENTS.md');read('.ia.rules/core/authority.md');
 const m=JSON.parse(read(prefix+'-manifest.json'));read(m.unitPath);
 if(m.schema!==1||m.unit!=='FT-003.44.4c.3'||m.sourceCommit!=='90ab2e089572287a8f6d154931fa9b183ad5cd39')throw Error('manifest');
 for(const[p,h]of Object.entries(m.pins))if(hash(read(p))!==h)throw Error('pin:'+p);
 const old=JSON.parse(read(m.oldBaselinePath)),accepted=JSON.parse(read(m.oldReportPath)),intermediate=JSON.parse(read(m.sourceBaselinePath));
 if(old.schema!==1||old.priorTests!==566||old.fullSuiteRerun!==false||old.evidenceMode!=='partitioned-persisted'||Object.keys(old.files).length!==131||Object.keys(old.testCounts).length!==71||Object.values(old.testCounts).reduce((a,b)=>a+b,0)!==566)throw Error('old baseline');
 if(accepted.schema!==1||accepted.unit!=='FT-003.44.4b.3'||accepted.sourceCommit!==old.sourceCommit||accepted.mode!=='partitioned-persisted-evidence'||accepted.tests.knownPassed!==566||accepted.tests.files!==71||accepted.tests.fullSuiteRerun!==false||accepted.protectedFiles!==131||accepted.tests.failed!==0||accepted.tests.pending!==0||accepted.tests.todo!==0)throw Error('old acceptance');
 eq(accepted.tests.partitions.map(p=>p.tests),[559,7],'old partitions');
 for(const p of accepted.tests.partitions)if(m.pins[p.evidence]!==p.sha256)throw Error('partition pin');
 for(const name of ['types','lint','tests'])if(accepted.commands.filter(c=>c.name===name&&c.status===0&&c.evidenceOnly===true).length!==1)throw Error('old command');
 const expectedSourceFiles={...old.files,[m.sourcePath]:m.pins[m.sourcePath]};
 if(Object.hasOwn(old.files,m.sourcePath)||Object.hasOwn(old.files,m.testPath)||intermediate.schema!==1||intermediate.priorTests!==566||intermediate.fullSuiteRerun!==false||intermediate.sourceCommit!=='f4e9c8c5ad52a16c636870b476144dd9a4422f94')throw Error('source baseline');
 eq(intermediate.files,expectedSourceFiles,'source union');eq(intermediate.testCounts,old.testCounts,'source counts');
 for(const[p,h]of Object.entries(intermediate.files))if(hash(read(p))!==h)throw Error('protected:'+p);
 const check=JSON.parse(read(m.newCheckPath)),native=JSON.parse(read(m.newVitestPath));
 if(check.schema!==1||check.unit!=='FT-003.44.4c.2d'||check.sourcePath!==m.sourcePath||check.testPath!==m.testPath||check.sourceSha256!==m.pins[m.sourcePath]||check.testSha256!==m.pins[m.testPath]||check.protectedFiles!==132||check.priorAcceptedTests!==566||check.priorSuiteRerun!==false||check.tests.total!==7||check.tests.passed!==7||check.tests.caseCount!==22||check.tests.failed!==0||check.tests.pending!==0||check.tests.todo!==0||check.tests.reportSha256!==m.pins[m.newVitestPath]||check.commands.length!==3)throw Error('Upper verification');
 for(const name of ['types','lint','tests'])if(check.commands.filter(c=>c.name===name&&c.status===0).length!==1)throw Error('Upper command');
 eq(check.tests.groups,m.groups,'checked groups');
 const suites=native.testResults??[],assertions=suites.flatMap(s=>s.assertionResults??[]);
 if(native.success!==true||native.numTotalTests!==7||native.numPassedTests!==7||native.numFailedTests!==0||native.numPendingTests!==0||native.numTodoTests!==0||native.numFailedTestSuites!==0||native.numPendingTestSuites!==0||suites.length!==1||suites[0].status!=='passed'||suites[0].name.replaceAll('\\','/')!=='D:/trampo/jcem.pro-uber/'+m.testPath||assertions.length!==7||assertions.some((a,i)=>a.status!=='passed'||a.failureMessages?.length||a.title!==m.groups[i].title))throw Error('Upper native');
 const sf=ts.createSourceFile(m.testPath,read(m.testPath),ts.ScriptTarget.Latest,true),groups=[];
 function visit(n){
  if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='it'){
   if(!ts.isStringLiteral(n.arguments[0]))throw Error('it title');let cases=1;
   function count(c){if(ts.isVariableDeclaration(c)&&ts.isIdentifier(c.name)&&c.name.text==='cases'&&c.initializer&&ts.isArrayLiteralExpression(c.initializer))cases=c.initializer.elements.length;ts.forEachChild(c,count);}
   count(n.arguments[1]);groups.push({title:n.arguments[0].text,cases});
  }
  ts.forEachChild(n,visit);
 }
 visit(sf);if(sf.parseDiagnostics.length||groups.length!==7||groups.reduce((a,b)=>a+b.cases,0)!==22)throw Error('AST');eq(groups,m.groups,'AST groups');
 const testName='D:/trampo/jcem.pro-uber/'+m.testPath;
 if(Object.hasOwn(old.testCounts,testName))throw Error('overlap');
 const files={...intermediate.files,[m.testPath]:m.pins[m.testPath]},testCounts={...old.testCounts,[testName]:7};
 if(Object.keys(files).length!==133||Object.keys(testCounts).length!==72||Object.values(testCounts).reduce((a,b)=>a+b,0)!==573)throw Error('union');
 const baseline={schema:1,sourceCommit:m.sourceCommit,priorTests:573,evidenceMode:'partitioned-persisted',fullSuiteRerun:false,priorPartitionTests:566,newPartitionTests:7,files,testCounts};
 const report={schema:1,unit:m.unit,mode:'partitioned-persisted-evidence',sourceCommit:m.sourceCommit,sourceSha256:m.pins[m.sourcePath],testSha256:m.pins[m.testPath],groups,tests:{knownPassed:573,partitions:[...accepted.tests.partitions,{tests:7,files:1,cases:22,evidence:m.newVitestPath,sha256:m.pins[m.newVitestPath]}],fullSuiteRerun:false,files:72,failed:0,pending:0,todo:0},protectedFiles:133,commands:check.commands.map(c=>({name:c.name,status:c.status,evidenceOnly:true})),evidenceJob:'ea50714a-2b4f-4107-b7ee-2d8024e1b2fb',limits:m.limits};
 if(!preflight){save(m.baselinePath,baseline);save(m.reportPath,report);}
 console.log(JSON.stringify({unit:m.unit,preflight,knownPassed:573,partitions:[559,7,7],files:72,protectedFiles:133,fullSuiteRerun:false}));return report;
}
if(process.argv[2]==='aggregate')aggregateUpperDistanceEvidence();
else if(process.argv[2]==='--preflight')aggregateUpperDistanceEvidence(true);
