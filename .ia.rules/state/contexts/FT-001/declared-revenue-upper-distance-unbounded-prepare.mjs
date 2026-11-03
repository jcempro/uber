/** MPL-2.0; preparação determinística, sem executar testes ou alterar o alvo. */
import fs from 'node:fs';import crypto from 'node:crypto';
const base='.ia.rules/state/contexts/FT-001/',prefix='declared-revenue-upper-distance-unbounded',hash=v=>crypto.createHash('sha256').update(v).digest('hex');
if(fs.realpathSync('.').replaceAll('\\','/').toLowerCase()!=='d:/trampo/jcem.pro-uber')throw Error('repo');
for(const p of ['AGENTS.md','.ia.rules/core/authority.md',base+prefix+'-unit.md'])fs.readFileSync(p,'utf8');
const previous=JSON.parse(fs.readFileSync(base+'declared-revenue-upper-distance-finite-manifest.json','utf8')),target=previous.target,old=fs.readFileSync(target,'utf8');
if(hash(old)!=='cd56384c470a8a614c384c0e2caf412813760be54f55209c3f23c2f0ec7d339c'||!old.endsWith('});\n'))throw Error('preimage');
const addition=`  it("preserva ausência de teto com os dois limites inferiores canônicos",()=>{
    const cases:RevenueUpper["lower"][]=[
      {case:"minimum",minimumCreditedRevenue:{numerator:"15",denominator:"1"},infimumCreditedRevenue:{numerator:"15",denominator:"1"},minimumAttained:true},
      {case:"all-positive",minimumCreditedRevenue:null,infimumCreditedRevenue:{numerator:"0",denominator:"1"},minimumAttained:false}
    ];
    for(const lower of cases){
      const upper:RevenueUpper={case:"unbounded",lower,maximumCreditedRevenue:null,maximumAttained:false};
      const link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context);
      expect(link.status).toBe("parameters-checked");
      if(link.status!=="parameters-checked")throw new Error("expected checked link");
      expect(link.scopeMatch.status).toBe("scope-matched");
      expect(link.revenue.status).toBe("positive");
      const result=projectDeclaredRevenueUpperDistance(upper,link,limits);
      expect(result.status).toBe("conditional");
      if(result.status!=="conditional")throw new Error("expected conditional");
      expect(result.upperBound).toBe("unbounded");
      expect(result.maximumTotalDistance).toBeNull();
      expect(result.maximumAttained).toBe(false);
      expect(result.calculation).toBeNull();
      expect(result.dependencies).toBeNull();
      expect(result.sourceUpper).toBe(upper);
      expect(result.link).toBe(link);
      expect(Object.isFrozen(upper)).toBe(false);
      expect(Object.isFrozen(result)).toBe(true);
      expect(Object.isFrozen(result.units)).toBe(true);
      expect(result).toMatchObject({kind:"projection",boundKind:"upper-only",revenueDomain:"strictly-positive",financialAdmission:"not-evaluated",physicalAdmission:"not-evaluated",distanceBasis:"total-distance",units:{sourceMaximum:"BRL",maximumTotalDistance:"km"}});
    }
  });
`;
const code=old.slice(0,-4)+addition+'});\n',template=base+prefix+'.test.skeleton',unitPath=base+prefix+'-unit.md';
fs.writeFileSync(template,code,{flag:'wx'});
const pins=Object.fromEntries(Object.entries(previous.pins).filter(([p])=>p!==previous.unitPath&&p!==previous.template));
pins[unitPath]=hash(fs.readFileSync(unitPath));pins[template]=hash(code);
const manifest={...previous,unit:'FT-003.44.4c.2b',prefix,unitPath,beforeSha256:hash(old),template,testSha256:hash(code),groups:[...previous.groups,{title:'preserva ausência de teto com os dois limites inferiores canônicos',cases:2}],pins,limits:'Upper2its4casosfinito+unbounded;566históricosnãorerodados/partialtime,deps,budget,recurso,imutabilidadecompletaUpper,horascustoscontextossolverFTglobalpendentes.'};
const manifestPath=base+prefix+'-manifest.json';fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n',{flag:'wx'});
console.log(JSON.stringify({prepared:true,targetUntouched:true,testSha256:hash(code),manifestSha256:hash(fs.readFileSync(manifestPath)),groups:manifest.groups}));
