# FT-003.44.3t.1 — um teste matemático, sem exploração

Worker subordinado. Escopo: preencher SOMENTE o comentário ADICIONAR_TESTE em src/domain/declared-distance-projection.test.ts, preservando todo o scaffold. A fixture e os contratos já foram recuperados; não reler produção/model/schema/catálogos nem listar diretórios. Proibidos Git, rede, novos comandos, mudanças em fontes/scripts/outros testes/estado e mocks/spy/skip/todo/only. Commit supervisor.

Após ler AGENTS.md, authority e esta unidade UMA vez, execute prepare_projection_core. Ele lê normas/pins e cria o scaffold completo (tipos, fixture canônica e três oráculos literais), antes de qualquer edição nativa. Leia o arquivo criado UMA vez, acrescente apenas UM it em português no describe e execute verify_projection_core. Pode corrigir somente seu bloco por diagnóstico concreto e repetir verify. Não repetir prepare após sucesso.

Seu it:
- link=resolveDeclaredProportionalDistanceLink(declaration,parameters,limits,context); exigir link.status parameters-checked.
- Para cada fixture de cases, chamar projectDeclaredDistance(link,fixture.k,limits).
- Assert status conditional, kind projection, financialAdmission/physicalAdmission not-evaluated, distanceBasis total-distance e units {totalKilometers:'km',creditedRevenue:'BRL',connectedHours:'h'}.
- Assert totalKilometers igual a fixture.normalized; creditedRevenue {status:'ready',value:fixture.revenue}; connectedHours {status:'ready',value:fixture.hours}.
- Assert Object.is(result.link,link) true; se result.status==='conditional', Object.is(result.totalKilometers,result.normalization.value) true. Não gerar resultados esperados chamando implementação/helpers.

Contratos já verificados: projectDeclaredDistance(link,K,limits) retorna DTO condicional com totalKilometers normalizado e dois produtos independentes de ExactRational {numerator:string,denominator:string}; sem Number/BigInt. As fixtures já tipadas usam resolveDeclaredProportionalDistanceLink real e r1.25 BRL/km,t.5 h/km,scope/context aplicáveis. Oráculos matemáticos independentes de RCF8.4/contrato44.3: K12→B15/1,h6/1; K6/4→K3/2,B15/8,h3/4; K0→B0/1,h0/1. Não inferir ótima física/financeira ou A(K).

Motivo da segmentação: job5c313b54 preservado, WORKER_INCOMPLETE por paths .ia/rules errados e quatro releituras após aviso, sem prepare/escrita/testes. Exigência8grupos da unidade44.3t permanece pendente. Agora só um it/~15linhas; fixture mecânica pronta; leitura nova limitada a normas/unidade/scaffold, estimada bem menor que32K. Não reutilizar estratégia bloqueada de releitura.

Gate oficial profile declared-distance-projection-core: tipos/lint+suíte completa, >=548 (547anteriores+1novo),121pins/62suítes preservadas. Código de teste ainda exige revisão real do supervisor. Os outros7grupos (partial/scopes/linkinválido/Kinválido/budget/recurso/imutabilidade) virão em unidades posteriores, sem reduzir o aceite integral555/8grupos.

Saída<=150palavras: efeitos reais, comandos/contagens/limites. Fonte9662711a e commit4a987b7 aceitos; não reexecutar/reanalisar fonte. Falha de produção: preservar diagnóstico e parar sem corrigi-la. Q8S/risco/aceite global exclusivos do supervisor.

