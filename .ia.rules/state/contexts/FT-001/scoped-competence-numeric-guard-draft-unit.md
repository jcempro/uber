# FT-003.44.5.2f.1 — proposta de controle negativo numeric

Preparação read-only provided_evidence sem ferramentas; nenhum arquivo ou validação executado. Retornar JSON {block:string}, apenas um it, até300palavras, sem imports/describe/novoshelpers/any/novoscasts. Evidência fornece helper tipado/assinatura/tipos e requisito independente; nenhum corpo defeituoso é fornecido.

Criar base via parameter('p',{status:'absent',reason:'Dependência pendente'},{kind:'global'},'BRL/km'). Criar proveniência local por spread de base.provenance. Contador local inicia0. Instalar nela Object.defineProperty para competência com getter que incrementa contador e lança Error; enumerable:true. Criar item={...base,provenance} usando a MESMA referência. Não espalhar a proveniência monitorada depois de instalar getter nem lê-la durante setup. Não escrever em base.provenance readonly. Não congelar entrada e não capturar/suprimir erro do getter.

Uma chamada resolveScopedNumericParameter('p','BRL/km',[item],limits). Expectativa literal independente: statusunavailable/stagenumeric/numeric{statusunavailable,codeunresolved-input,inputStatusabsent}/scopeMatchnull/financialAdmissionnot-evaluated. Verificar contador0, ausência de competenceSnapshot (not.toHaveProperty), root frozen, item/provenance não congelados, referência item.provenance===provenance. Não acessar result.competenceSnapshot nem esperar throw por campo ausente. Getter lançaria se lido, logo teste falha caso o guard não proteja a leitura.

Esta proposta só cobre o retorno numeric. Caso scope será derivado/aplicado em unidade própria após revisão; proposta não é implementação. Aplicação futura exige expect_changes=true/posthash e validações. Cobertura606 e16testes existentes são preservados; FTglobal pendente.
