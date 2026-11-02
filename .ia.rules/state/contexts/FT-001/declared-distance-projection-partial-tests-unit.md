# FT-003.44.3t.2 — parciais preservam conhecimento

Worker subordinado. SOMENTE UM it/~20linhas em src/domain/declared-distance-projection.partial.test.ts. Fixtures tipadas e cinco oráculos literais já preparados. Não reler produção/model/schema/catálogos, não listar diretórios; não alterar fontes, outros testes, scaffold, scripts ou estado; sem Git/rede/mocks/spy/skip/todo/only.

PRIMEIRA ação: run_authorized_command id=projection_partial_brief. Ele entrega o conteúdo de AGENTS.md, authority e desta unidade SEM escrever. Leia o conteúdo retornado antes de chamar prepare_projection_partial. Não agrupar brief e prepare no mesmo lote. AGENTS/normas precisam estar disponíveis ANTES da edição, não só no encerramento. Depois prepare cria scaffold; leia-o UMA vez, substitua só ADICIONAR_TESTE pelo it e execute verify_projection_partial. Não repetir prepare após sucesso. Se necessário, corrigir apenas seu it por diagnóstico concreto e repetir verify.

Corpo do it, para cada fixture de cases:
1. link=resolveDeclaredProportionalDistanceLink(declaration,fixture.parameters,limits,context); exigir link.status==='partial'. Não fabricar saídas.
2. result=projectDeclaredDistance(link,fixture.k,limits).
3. Conferir result.status conditional,kind projection,financialAdmission ephysicalAdmission not-evaluated,distanceBasis total-distance,units km/BRL/h,totalKilometers igual fixture.k.
4. result.creditedRevenue deve toMatchObject(fixture.revenue); result.connectedHours toMatchObject(fixture.hours). Esperadosunavailable omitem razão textual mas exigem code dependency-unavailable e arrays dependencies exatos; use toStrictEqual no array quando esse ramo for tipado/narrowed. Não transformar ausente em zero.
5. Object.is(result.link,link) deve ser true. Com statusconditional e filho statusunavailable, sua reason não pode ser vazia. Use narrowing normal, sem cast/nonnull/trycatch.

Oráculos da unidade original/RCF8.4, não derivados da função: taxas r1.25 BRL/km,t.5 h/km,contexto aplicável. K12 semr→Rdep[credited-revenue-rate],h6; semt→B15,Hdep[connected-time-rate]; semambos→ambos dep por respectivo papel; K0semr→Rcontinuaindisponível,H0; rconfirmed-zero,K12→Rindisponível,H6. Cinco cases contêm arrays de parâmetros já montados e produtos esperados mínimos. Nenhuma necessidade de alterar fixtures ou consultar código.

O teste central1fb82971 já aceito tecnicamente cobre K12,K6/4,K0;548anteriores não devem mudar. Esta fase adiciona1it/5casos em arquivo separado para preservar integralmente o anterior. Gate oficial profile declared-distance-projection-partial exige>=549/1novo,122arquivos e63suítes anteriores preservados,tiposlint0,pending0. Resultado técnico não é qualidade nem aceite processual; Q8S/risco/revisão exclusivos do supervisor.

Entregue implementação real e execute os comandos; relate edit_file de forma fiel. Não afirmar que scaffold completo tinha it: ele só tem marcador. Unidade8a21 teve esse erro no relato e leituraAGENTStardia; não repetir. Contexto novo só normas/unidade/scaffold pequeno; demais6grupos seguem pendentes e os8arquivos terão agregação final>=555/8grupos. Semledger/JSON/UI/solver/conclusão global. Saída factual<=150palavras.

