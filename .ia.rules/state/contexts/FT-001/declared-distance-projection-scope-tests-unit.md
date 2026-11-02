# FT-003.44.3t.3 — escopos literais e bloqueio fora do contexto

Worker subordinado. Escopo: preencher apenas UM it com for...of cases, no marcador ADICIONAR_TESTE de src/domain/declared-distance-projection.scope.test.ts. Não desdobrar casos em vários its. Fixtures e helpers de asserção já estão prontos e protegidos; não os alterar. Sem leituras de produção/model/schema/catálogos, list_dir, Git, rede, mocks, spy, skip/todo/only ou comandos avulsos.

Primeira ação: run_authorized_command projection_scope_brief. Ler o retorno normativo antes dos efeitos; não agrupar brief e prepare no mesmo lote. Ler required_read_paths uma vez e executar prepare_projection_scope. Depois editar apenas o marcador e executar verify_projection_scope. Não repetir prepare após sucesso. Corrigir só o seu bloco por diagnóstico concreto; erro fora dele exige diagnóstico preservado, sem editar fonte/fixture/gate.

Seu único it deve percorrer TODOS os sete cases. Para cada fixture:
- link=resolveDeclaredProportionalDistanceLink(fixture.declaration,fixture.parameters,limits,fixture.context).
- expect(link).toMatchObject(fixture.link).
- result=projectDeclaredDistance(link,fixture.k,limits).
- chamar checkProjection(result), helper copiado das seis asserções de metadados já aceitas.
- expect(result.totalKilometers).toStrictEqual(fixture.k).
- checkProduct(result.creditedRevenue,fixture.revenue) e checkProduct(result.connectedHours,fixture.hours). Esse helper exige deps exatas e reason não vazia.
- expect(Object.is(result.link,link)).toBe(true).
Não recalcular expectativas, inventar campos ou reimplementar os helpers.

Sete oráculos independentes do contrato44.3/RCF8.4 e scope-match literal já verificado:
1. Declaração vehicle v, parâmetros globais, contexto v,K12: link parameters-checked/scope-matched,amboscoeficientespositive,B15,h6.
2. Mesmo vínculo/contexto outro,K12: link partial/outside-scope,coeficientes continuampositive,ambosprodutos dependency-unavailable/deps['link-scope'].
3. Contexto ausente,K12: link partial/scopeMatch unavailable code missing-context-id;globaispositive,ambosprodutos bloqueados por link-scope.
4. Contexto outro e r removido,K12: Rdeps['link-scope','credited-revenue-rate'] nessa ordem;Hdeps['link-scope'];r unavailable/tpositive.
5. Scenario ' s ' com contexto ' s ',K12: matched/positive,B15,h6.
6. Scenario ' s ' com contexto 's',K12: outside eprodutos bloqueados;não trim/precedência.
7. Declaração fora do contexto,K0: ambosprodutos continuam bloqueados por link-scope,mesmocoeficientespositive. Zero não dispensa hipótese aplicável.

DTO e helpers vêm de testes aceitos222a167a/1fb82971;fixtures tipadas derivam de dados canônicos26abe021,semexecutar código histórico. Escopo matched não comprova verdade/competência/fatos físicos ou financeiros/ótimos;metadados projection/not-evaluated são exigidos por checkProjection.

Base553testes,123arquivos/64suítes anteriores protegidos. Gate oficial exige>=554,1itnovo,0pending,tiposlint0. Saída factual<=150palavras com efeito e comandos reais; não negar a própria edição nem usar console.log como validação. Q8S/risco/aceite exclusivos do supervisor. Cinco grupos seguintes/agregação final8arquivos>=559/global continuam pendentes.

