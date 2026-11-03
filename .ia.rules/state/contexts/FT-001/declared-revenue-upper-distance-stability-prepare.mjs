/** MPL-2.0; adaptação determinística de grupos aceitos, sem testes ou alteração do alvo. */
import fs from 'node:fs';import crypto from 'node:crypto';import ts from 'typescript';
const base='.ia.rules/state/contexts/FT-001/',prefix='declared-revenue-upper-distance-stability',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(fs.realpathSync('.').replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('repo');
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+prefix+'-unit.md'])fs.readFileSync(p,'utf8');
const previous=JSON.parse(fs.readFileSync(base+'declared-revenue-upper-distance-dependencies-manifest.json','utf8')),old=fs.readFileSync(previous.target,'utf8'),lower=fs.readFileSync('src/domain/declared-revenue-lower-distance.test.ts','utf8');
if(hash(old)!=='e9e2f1c9dbbf1826d190a5c593fc398615bb444c4aca4cef7e6bede5f63cf275'||hash(lower)!=='33a2afe5fbb736b01ded438c9aa86c2aa0a970eb85afb45e1f1e1f73f8d020f1'||!old.endsWith('});\n'))throw Error('preimage');
const sf=ts.createSourceFile('lower.test.ts',lower,ts.ScriptTarget.Latest,true),groups=new Map();function visit(n){if(ts.isCallExpression(n)&&ts.isIdentifier(n.expression)&&n.expression.text==='it'&&ts.isStringLiteral(n.arguments[0])){if(groups.has(n.arguments[0].text))throw Error('duplicate');groups.set(n.arguments[0].text,n.getText(sf));}ts.forEachChild(n,visit);}visit(sf);
function once(s,a,b){if(s.split(a).length!==2)throw Error('anchor:'+a);return s.replace(a,b);}
function range(s,a,b,value){const i=s.indexOf(a),j=s.indexOf(b,i);if(i<0||j<0||s.indexOf(a,i+1)>=0)throw Error('range');return s.slice(0,i)+value+s.slice(j);}
function all(s,a,b,count){if(s.split(a).length!==count+1)throw Error('count:'+a);return s.split(a).join(b);}
const lowerUnits='units:{sourceLower:"BRL",minimumTotalDistance:"km",infimumTotalDistance:"km"}',upperUnits='units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}';
let resource=groups.get('na falha do infimo preserva diagnostico sem calcular minimo');if(!resource)throw Error('resource');
resource=once(resource,'na falha do infimo preserva diagnostico sem calcular minimo','preserva diagnóstico nativo quando o teto excede recursos');
resource=range(resource,'    const lower:RevenueLower={','    const tiny=',`    const upper:RevenueUpper={case:"bounded",lower:{case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false},maximumCreditedRevenue:{numerator:"9",denominator:"1"},maximumAttained:true};\n`);
resource=once(resource,'lower.infimumCreditedRevenue','upper.maximumCreditedRevenue');resource=once(resource,'projectDeclaredRevenueLowerDistance(lower,link,tiny)','projectDeclaredRevenueUpperDistance(upper,link,tiny)');
resource=once(resource,'expect(result.infimumCalculation).toStrictEqual(productResult);','expect(result.calculation).toStrictEqual(productResult);');
resource=once(resource,'expect(result.minimumCalculation).toBeNull();','expect(result.upperBound).toBeNull();');resource=once(resource,'    expect(result.infimumTotalDistance).toBeNull();\n','');
resource=once(resource,'result.minimumTotalDistance','result.maximumTotalDistance');resource=once(resource,'result.minimumAttained','result.maximumAttained');resource=once(resource,'result.sourceLower).toBe(lower)','result.sourceUpper).toBe(upper)');resource=once(resource,'Object.isFrozen(lower)','Object.isFrozen(upper)');resource=once(resource,'boundKind:"lower-only"','boundKind:"upper-only"');resource=once(resource,lowerUnits,upperUnits);
let budget=groups.get('rejeita orçamento inválido antes de acessar limite inferior');if(!budget)throw Error('budget');budget=once(budget,'rejeita orçamento inválido antes de acessar limite inferior','rejeita orçamento inválido antes de acessar Upper ou LINK');
budget=range(budget,'      const sentinel:RevenueLower={','      let lengthReads=',`      const sentinel:RevenueUpper={
        get case():'bounded'{reads++;return 'bounded';},
        get lower():RevenueUpper['lower']{reads++;return {case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};},
        get maximumCreditedRevenue(){reads++;return {numerator:'9',denominator:'1'};},
        get maximumAttained():true{reads++;return true;},
      };
      let linkReads=0;const guardedLink=new Proxy(link,{get(target,key,receiver){linkReads++;return Reflect.get(target,key,receiver);}});
`);
budget=once(budget,'projectDeclaredRevenueLowerDistance(sentinel,link,policy)','projectDeclaredRevenueUpperDistance(sentinel,guardedLink,policy)');budget=once(budget,'expect(reads,fixture.id).toBe(0);','expect(reads,fixture.id).toBe(0);\n      expect(linkReads,fixture.id).toBe(0);');
budget=once(budget,'minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,dependencies:null,minimumCalculation:null,infimumCalculation:null','upperBound:null,maximumTotalDistance:null,maximumAttained:null,dependencies:null,calculation:null');budget=once(budget,"boundKind:'lower-only'","boundKind:'upper-only'");budget=once(budget,"units:{sourceLower:'BRL',minimumTotalDistance:'km',infimumTotalDistance:'km'}","units:{sourceMaximum:'BRL',maximumTotalDistance:'km'}");budget=once(budget,'result.sourceLower','result.sourceUpper');budget=once(budget,'Object.is(result.link,link)','Object.is(result.link,guardedLink)');
let stable=groups.get('preserva entradas e snapshots calculados com JSON determinístico');if(!stable)throw Error('stable');stable=once(stable,'preserva entradas e snapshots calculados com JSON determinístico','preserva entradas e snapshots Upper com JSON determinístico');
stable=all(stable,'allPositive','unbounded',6);stable=once(stable,"id:'minimum'","id:'finite'");stable=once(stable,"id:'all-positive'","id:'unbounded'");
stable=range(stable,'      const lower:RevenueLower=','      const local=',`      const canonicalLower:RevenueUpper['lower']={case:'all-positive',minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:'0',denominator:'1'},minimumAttained:false};
      const upper:RevenueUpper=fixture.unbounded?{case:'unbounded',lower:canonicalLower,maximumCreditedRevenue:null,maximumAttained:false}:{case:'bounded',lower:canonicalLower,maximumCreditedRevenue:amount,maximumAttained:true};
`);
stable=all(stable,'[lower,policy,link]','[upper,policy,link]',2);stable=all(stable,'projectDeclaredRevenueLowerDistance(lower,link,policy)','projectDeclaredRevenueUpperDistance(upper,link,policy)',2);stable=all(stable,'a.sourceLower,fixture.id).toBe(lower)','a.sourceUpper,fixture.id).toBe(upper)',2);stable=once(stable,'Object.isFrozen(lower)','Object.isFrozen(upper)');stable=once(stable,'[a.minimumCalculation,a.infimumCalculation]','[a.calculation]');stable=once(stable,'a.minimumTotalDistance,a.infimumTotalDistance,a.minimumAttained,a.minimumCalculation,a.infimumCalculation','a.upperBound,a.maximumTotalDistance,a.maximumAttained,a.calculation');
const importLine="import {projectDeclaredRevenueUpperDistance,type RevenueUpper} from './declared-revenue-upper-distance';";
const imports="\nimport {calculateExactProduct} from './exact-product';\nimport {inspectExactLimits} from './exact-budget';";
const code=once(old.slice(0,-4),importLine,importLine+imports)+[resource,budget,stable].map(s=>'  '+s+';\n').join('')+'});\n';
if(Buffer.byteLength(code)>22000)throw Error('size:'+Buffer.byteLength(code));const template=base+prefix+'.test.skeleton',unitPath=base+prefix+'-unit.md';fs.writeFileSync(template,code,{flag:'wx'});
const pins=Object.fromEntries(Object.entries(previous.pins).filter(([p])=>p!==previous.unitPath&&p!==previous.template));pins[unitPath]=hash(fs.readFileSync(unitPath));pins[template]=hash(code);
const titles=['preserva diagnóstico nativo quando o teto excede recursos','rejeita orçamento inválido antes de acessar Upper ou LINK','preserva entradas e snapshots Upper com JSON determinístico'];
const manifest={...previous,unit:'FT-003.44.4c.2d',prefix,unitPath,beforeSha256:hash(old),template,testSha256:hash(code),groups:[...previous.groups,...titles.map((title,i)=>({title,cases:[1,2,5][i]}))],pins,limits:'Upper7its22casosdirecionados;566históricosnão rerodados/não provaJSONarbitrário/coerênciaexterna/horascustoscontextossolverFTglobalpendentes.'};
const manifestPath=base+prefix+'-manifest.json';fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});console.log(JSON.stringify({prepared:true,targetUntouched:true,bytes:Buffer.byteLength(code),testSha256:hash(code),manifestSha256:hash(fs.readFileSync(manifestPath)),groups:manifest.groups}));
