const fs=require('node:fs'),c=require('node:crypto'),ts=require('typescript');
const sha=x=>c.createHash('sha256').update(x).digest('hex'),base='.ia.rules/state/contexts/FT-001/',target='src/domain/declared-distance-link-competence.test.ts',old=fs.readFileSync(target,'utf8');
if(sha(old)!=='ba9aeb3f71cc85f574528c2aedb14f0bed72c0a442a421a185b8039ebd0fec30')throw Error('preimage');
const compared={status:'compared',comparison:{status:'literal-equal',left:'literal',right:'literal',periodCompatibility:'not-evaluated',financialAdmission:'not-evaluated'}},unavailable={status:'unavailable',code:'parameter-unavailable'},invalid={status:'unavailable',code:'invalid-competence'},positive={status:'positive'},nonpositive={status:'unavailable',code:'non-positive'};
const rows=[
['missing-revenue','partial',unavailable,positive,['credited-revenue-rate'],unavailable,compared],
['missing-time','partial',positive,unavailable,['connected-time-rate'],compared,unavailable],
['invalid-revenue','parameters-checked',positive,positive,[],invalid,compared],
['invalid-time','parameters-checked',positive,positive,[],compared,invalid],
['invalid-both','parameters-checked',positive,positive,[],invalid,invalid],
['zero-revenue','partial',nonpositive,positive,['credited-revenue-rate'],compared,compared],
['zero-time','partial',positive,nonpositive,['connected-time-rate'],compared,compared],
['zero-both','partial',nonpositive,nonpositive,['credited-revenue-rate','connected-time-rate'],compared,compared],
['outside-link-scope','partial',positive,positive,['link-scope'],compared,compared]
].map(([mutation,status,revenue,time,dependencies,expectedRevenue,expectedTime])=>({mutation,source:{status,revenue,time,dependencies},revenue:expectedRevenue,time:expectedTime}));
const prior=JSON.parse(fs.readFileSync(base+'declared-link-competence-literal-package.json','utf8'));
let template=prior.template;const replacements=[];
function replace(a,b){if(template.split(a).length!==2)throw Error('nonunique template transformation '+a);replacements.push([a,b]);template=template.replace(a,b);}
replace("'Competências disponíveis — tabela literal independente'","'Competência — dependências e admissões independentes'");
replace("for (const row of literalCases) it(row.id","for (const row of competenceDependencyCases) it(row.mutation");
for(const value of ['row.link','row.revenue','row.time'])replace('{competence: '+value+'}',"{competence: 'literal'}");
replace("    const source = resolveDeclaredProportionalDistanceLink",[
"    switch (row.mutation) {",
"      case 'missing-revenue': fixture.parameters = fixture.parameters.filter(p => p.id !== 'r'); break;",
"      case 'missing-time': fixture.parameters = fixture.parameters.filter(p => p.id !== 't'); break;",
"      case 'invalid-revenue': Object.assign(revenueParam.provenance, {competence:7}); break;",
"      case 'invalid-time': Object.assign(timeParam.provenance, {competence:{}}); break;",
"      case 'invalid-both': Object.assign(revenueParam.provenance, {competence:7}); Object.assign(timeParam.provenance, {competence:{}}); break;",
"      case 'zero-revenue': Object.assign(revenueParam.input, {status:'provided',value:'0'}); break;",
"      case 'zero-time': Object.assign(timeParam.input, {status:'provided',value:'0'}); break;",
"      case 'zero-both': Object.assign(revenueParam.input, {status:'provided',value:'0'}); Object.assign(timeParam.input, {status:'provided',value:'0'}); break;",
"      case 'outside-link-scope': Object.assign(fixture.input.provenance.scope, {kind:'vehicle',vehicleId:'outside'}); break;",
"      default: throw new Error('Mutação desconhecida');",
"    }",
"    const argsBefore = JSON.stringify(fixture);",
"    const source = resolveDeclaredProportionalDistanceLink"].join('\n'));
replace("    expect(source).toMatchObject({status:'parameters-checked',revenue:{status:'positive'},time:{status:'positive'}});","    expect(source).toMatchObject(row.source);\n    if (source.status === 'unavailable') throw new Error('LINK estrutural deveria estar disponível');\n    if (row.mutation === 'outside-link-scope') expect(source.scopeMatch.status).not.toBe('scope-matched');");
for(const k of ['revenue','time'])replace("expect(result."+k+").toEqual({status:'compared',comparison:{status:row."+k+"Status,left:row.link,right:row."+k+",periodCompatibility:'not-evaluated',financialAdmission:'not-evaluated'}});","expect(result."+k+").toEqual(row."+k+");");
replace("    if (result.revenue.status !== 'compared' || result.time.status !== 'compared') throw new Error('Comparação ausente');\n    for (const value of [result, result.revenue, result.time, result.revenue.comparison, result.time.comparison]) expect(Object.isFrozen(value)).toBe(true);","    for (const value of [result,result.revenue,result.time]) expect(Object.isFrozen(value)).toBe(true);\n    for (const pair of [result.revenue,result.time]) if (pair.status === 'compared') expect(Object.isFrozen(pair.comparison)).toBe(true);");
replace("expect(JSON.stringify(source)).toBe(before);","expect(JSON.stringify(source)).toBe(before);\n    expect(JSON.stringify(fixture)).toBe(argsBefore);");
const data='const competenceDependencyCases = '+JSON.stringify(rows)+';\n',candidate=old+'\n'+data+'\n'+template;
if(ts.createSourceFile(target,candidate,ts.ScriptTarget.Latest,true,ts.ScriptKind.TS).parseDiagnostics.length)throw Error('syntax');
const pack={schema:1,unit:'FT44.5.4d',target,preSha256:sha(old),postSha256:sha(candidate),evidencePath:prior.evidencePath,evidenceSha256:prior.evidenceSha256,templateOrigin:base+'declared-link-competence-literal-package.json',templateOriginSha256:sha(fs.readFileSync(base+'declared-link-competence-literal-package.json')),replacements,cases:rows,data,template,candidate,expectedTests:16,protectedFiles:140,expectationsOrigin:'Independent FT44.5.4/RCF8.4/8.5 diagnostic contract; missing parameter or invalid competence blocks only dependent pair; zero coefficient or LINK scope mismatch cannot gate literal metadata. No financial/physical/period certification.'};
fs.writeFileSync(base+'declared-link-competence-dependencies-package.json',JSON.stringify(pack)+'\n');
console.log(JSON.stringify({packageSha256:sha(fs.readFileSync(base+'declared-link-competence-dependencies-package.json')),postSha256:pack.postSha256,expectedTests:16,bytes:Buffer.byteLength(candidate)}));

