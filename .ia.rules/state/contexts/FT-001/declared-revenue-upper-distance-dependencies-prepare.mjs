/** MPL-2.0; preparação por AST e substituições exatas, sem testes/efeitos no alvo. */
import fs from 'node:fs';import crypto from 'node:crypto';import ts from 'typescript';
const base='.ia.rules/state/contexts/FT-001/',prefix='declared-revenue-upper-distance-dependencies',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(fs.realpathSync('.').replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('repo');
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+prefix+'-unit.md'])fs.readFileSync(p,'utf8');
const previous=JSON.parse(fs.readFileSync(base+'declared-revenue-upper-distance-unbounded-manifest.json','utf8')),old=fs.readFileSync(previous.target,'utf8'),lower=fs.readFileSync('src/domain/declared-revenue-lower-distance.test.ts','utf8');
if(hash(old)!=='0d7887a222aa2b3140639cdfd4d645f1f83dad609b1c02c7854031c14f991c78'||hash(lower)!=='33a2afe5fbb736b01ded438c9aa86c2aa0a970eb85afb45e1f1e1f73f8d020f1'||!old.endsWith('});\n'))throw Error('preimage');
const sf=ts.createSourceFile('lower.test.ts',lower,ts.ScriptTarget.Latest,true),found=[];
function visit(n){if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='it'&&ts.isStringLiteral(n.arguments[0])&&n.arguments[0].text==='preserva dependências do vínculo sem materializar receita')found.push(n.getText(sf));ts.forEachChild(n,visit);}visit(sf);if(found.length!==1)throw Error('AST source');
function once(s,a,b){if(s.split(a).length!==2)throw Error('anchor:'+a);return s.replace(a,b);}
let deps=found[0];
deps=once(deps,'preserva dependências do vínculo sem materializar receita','preserva dependências do vínculo sem materializar teto');
const start=deps.indexOf('      const lower:RevenueLower={'),end=deps.indexOf('      const result=',start);if(start<0||end<0)throw Error('input range');
deps=deps.slice(0,start)+`      const upper:RevenueUpper={
        get case():'bounded'{reads++;return 'bounded';},
        get lower():RevenueUpper['lower']{reads++;return {case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};},
        get maximumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get maximumAttained():true{reads++;return true;},
      };
`+deps.slice(end);
deps=once(deps,'projectDeclaredRevenueLowerDistance(lower,fixture.link,limits)','projectDeclaredRevenueUpperDistance(upper,fixture.link,limits)');
deps=once(deps,'minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,minimumCalculation:null,infimumCalculation:null','upperBound:null,maximumTotalDistance:null,maximumAttained:null,calculation:null');
deps=once(deps,'result.sourceLower,fixture.id).toBe(lower)','result.sourceUpper,fixture.id).toBe(upper)');
deps=once(deps,'Object.isFrozen(lower)','Object.isFrozen(upper)');
deps=once(deps,"boundKind:'lower-only'","boundKind:'upper-only'");
deps=once(deps,"units:{sourceLower:'BRL',minimumTotalDistance:'km',infimumTotalDistance:'km'}","units:{sourceMaximum:'BRL',maximumTotalDistance:'km'}");
const partial=`  it("projeta limites superiores mesmo com tempo ausente",()=>{
    const lower:RevenueUpper["lower"]={case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false};
    const cases:RevenueUpper[]=[{case:"bounded",lower,maximumCreditedRevenue:{numerator:"15",denominator:"1"},maximumAttained:true},{case:"unbounded",lower,maximumCreditedRevenue:null,maximumAttained:false}];
    const link=resolveDeclaredProportionalDistanceLink(declaration,parameters.filter(p=>p.id!=="t"),limits,context);
    expect(link.status).toBe("partial");
    if(link.status!=="partial")throw Error("expected partial link");
    expect(link.time.status).toBe("unavailable");
    expect(link.revenue.status).toBe("positive");
    expect(link.scopeMatch.status).toBe("scope-matched");
    expect(link.dependencies).toStrictEqual(["connected-time-rate"]);
    for(const upper of cases){
      const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
      expect(result.status).toBe("conditional");
      if(result.status!=="conditional")throw Error("expected conditional");
      expect(result.dependencies).toBeNull();
      expect(result.sourceUpper).toBe(upper);
      expect(result.link).toBe(link);
      if(upper.case==="bounded"){
        expect(result.upperBound).toBe("finite");
        if(result.upperBound!=="finite")throw Error("expected finite");
        expect(result.maximumTotalDistance).toStrictEqual({numerator:"12",denominator:"1"});
        expect(result.maximumAttained).toBe(true);
        expect(result.calculation).toStrictEqual({status:"ready",value:{numerator:"12",denominator:"1"}});
        expect(result.maximumTotalDistance).toBe(result.calculation.value);
      }else{
        expect(result.upperBound).toBe("unbounded");
        expect(result.maximumTotalDistance).toBeNull();
        expect(result.maximumAttained).toBe(false);
        expect(result.calculation).toBeNull();
      }
      expect(Object.isFrozen(result)).toBe(true);
      expect(result).toMatchObject({kind:"projection",boundKind:"upper-only",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated"});
    }
  });
`;
const code=old.slice(0,-4)+partial+'  '+deps+';\n});\n',template=base+prefix+'.test.skeleton',unitPath=base+prefix+'-unit.md';
if(Buffer.byteLength(code)>22000)throw Error('size');fs.writeFileSync(template,code,{flag:'wx'});
const pins=Object.fromEntries(Object.entries(previous.pins).filter(([p])=>p!==previous.unitPath&&p!==previous.template));pins[unitPath]=hash(fs.readFileSync(unitPath));pins[template]=hash(code);
const manifest={...previous,unit:'FT-003.44.4c.2c',prefix,unitPath,beforeSha256:hash(old),template,testSha256:hash(code),groups:[...previous.groups,{title:'projeta limites superiores mesmo com tempo ausente',cases:2},{title:'preserva dependências do vínculo sem materializar teto',cases:8}],pins,limits:'Upper4its14casosfinito/unbounded/partialtime/deps;566históricosnão rerodados/budget,recurso,imutabilidadecompletaUpper/horascustoscontextossolverFTglobalpendentes.'};
const manifestPath=base+prefix+'-manifest.json';fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({prepared:true,targetUntouched:true,bytes:Buffer.byteLength(code),testSha256:hash(code),manifestSha256:hash(fs.readFileSync(manifestPath)),groups:manifest.groups}));
