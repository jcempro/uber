const fs=require('node:fs'),p=require('node:path'),c=require('node:crypto');
const root=fs.realpathSync('D:/trampo/jcem.pro-uber');process.chdir(root);
const sha=x=>c.createHash('sha256').update(x).digest('hex'),fileSha=f=>sha(fs.readFileSync(f));
const base='.ia.rules/state/contexts/FT-001/';
for(const f of ['AGENTS.md','.ia.rules/core/authority.md',base+'declared-link-competence-aggregate-unit.md']){fs.readFileSync(f,'utf8');console.log('read '+f);}
const oldPath=base+'scoped-competence-aggregate-baseline.json',oldSha='5fc95487ea71caf9a59b7329b419cf52897d8c5d270bb00830816f7ec15329eb';
if(fileSha(oldPath)!==oldSha)throw Error('old baseline');
const old=JSON.parse(fs.readFileSync(oldPath,'utf8'));
if(old.knownPassed!==608||old.testFileCount!==75||old.protectedFileCount!==139||Object.keys(old.files).length!==139||Object.values(old.testCounts).reduce((a,b)=>a+b,0)!==608)throw Error('old counts');
const source='src/domain/declared-distance-link-competence.ts',test='src/domain/declared-distance-link-competence.test.ts';
const files={...old.files,[source]:'5b7b11d844c5945fb8c344b56efe972ffe9381bf6014b091a2246b21ce155d3c',[test]:'ed97c80672256248e12df342d772e15cb6f83737b24580724f0513624746b578'};
function guard(){for(const[f,h]of Object.entries(files))if(fileSha(f)!==h)throw Error('protected '+f);if(fileSha(oldPath)!==oldSha)throw Error('old baseline changed');}
guard();
const testCounts={...old.testCounts,['D:/trampo/jcem.pro-uber/'+test]:16};
if(Object.keys(files).length!==141||Object.keys(testCounts).length!==76||Object.values(testCounts).reduce((a,b)=>a+b,0)!==624)throw Error('new counts');
const evidence={
sourceJob:'d60ff85d-d163-4758-8147-5b0d1d0e183c',executionKind:'deterministic',
commands:[{id:'apply_test',exitCode:0},{id:'typecheck',exitCode:0},{id:'lint',exitCode:0},{id:'link_test',exitCode:0}],
testFile:test,passed:16,sourceCommit:'d5365cd811c26175aca3b36d39aebd9d25512518',
receiptId:'bae4164c44c6c2bc47f9c684fa582145b67acee03d2bff1db365006e071f23fe',q8s:{score:10,revision:1},
acceptancePath:base+'declared-link-competence-dependencies-acceptance.md',
acceptanceSha256:fileSha(base+'declared-link-competence-dependencies-acceptance.md')
};
const baseline={
schema:'declared-link-competence-baseline/v1',sourceCommit:evidence.sourceCommit,evidenceMode:'partitioned-persisted',
knownPassed:624,testFileCount:76,protectedFileCount:141,fullSuiteRerun:false,
previous:{path:oldPath,sha256:oldSha,sourceCommit:old.sourceCommit,knownPassed:608},
partitions:{...old.partitions,declaredLinkCompetence:16},
limitations:[...old.limitations,
'16 current comparator tests replace its earlier1/7 test results, not add them again.',
'Owned diagnostic objects are frozen snapshots; source remains a borrowed original reference.',
'LINK competence single read was reviewed statically, not by an executed getter probe.',
'Calculation-unavailable coefficient and parameter-null in a linked source were not artificially fabricated or claimed as runtime coverage.',
'No solver/UI integration, economic period compatibility, factual/financial/physical admission or complete global FT acceptance is implied.'],
files,testCounts,evidence
};
const baselinePath=base+'declared-link-competence-aggregate-baseline.json',baselineText=JSON.stringify(baseline)+'\n';
const report={schema:'declared-link-competence-aggregate-check/v1',baselinePath,baselineSha256:sha(baselineText),previousBaselineSha256:oldSha,knownPassed:624,testFileCount:76,protectedFileCount:141,partitions:baseline.partitions,evidence,newValidationCommandsExecuted:[],fullSuiteRerun:false};
const reportPath=base+'declared-link-competence-aggregate-check.json',reportText=JSON.stringify(report)+'\n';
const parent=fs.realpathSync(base);if(!parent.startsWith(root+p.sep))throw Error('boundary');
for(let dir=parent;dir!==root;dir=p.dirname(dir)){if(fs.existsSync(p.join(dir,'.git'))||p.dirname(dir)===dir||fs.lstatSync(dir).isSymbolicLink())throw Error('nested git/link');}
for(const[f,text]of [[baselinePath,baselineText],[reportPath,reportText]]){
if(fs.existsSync(f)){const st=fs.lstatSync(f);if(st.isSymbolicLink()||st.nlink!==1||fs.realpathSync(f)!==p.join(parent,p.basename(f))||fs.readFileSync(f,'utf8')!==text)throw Error('output conflict');console.log('already applied '+f);}
else fs.writeFileSync(f,text,{flag:'wx'});
}
guard();
console.log(JSON.stringify({knownPassed:624,testFileCount:76,protectedFileCount:141,partitions:baseline.partitions,baselineSha256:fileSha(baselinePath),checkSha256:fileSha(reportPath),newValidationCommandsExecuted:[],fullSuiteRerun:false}));

