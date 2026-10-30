# FT-003.44.1b — composição sem vínculo, fonte única

Objetivo:materializar contrato decidido pelo supervisor após proposta parcial5d506d1c,sem refazer exploração. Aplicativo consumidor,não manutenção própria do localWorker/núcleo. Escrever somente src/domain/unlinked-distance-time.ts,ausente na preparação;MPL-2.0. Não alterar outras fontes,RCF,dependências,testes,nem executar Git/rede. Dependência pública aceita src/domain/linear-revenue-intersection.ts SHA256 c30b097532355cc9eee2c0062663c0eea515eb76b5a327bd1eaf7f65417a68d6,última suíte517/33,commit a92d1e6. Normas aplicáveis antes dos efeitos.

Decisão:novo caso especializado de ausência declarada de vínculo receita-distância-tempo;nenhum suporte a vínculo existente nem otimizador nesta unidade. O nome unlinked limita a aplicabilidade. T/custos/jornada não fundamentam B(K)/tempo;RCF8.4:172 e anexo2–3 são origem independente. Não confundir impossibilidade analítica emKfixo com inviabilidade física global. Resultado de receita fica integral, inclusive filhos parciais e falhas técnicas,sem reclassificação;não duplicar cálculo privado. Não fixar q=0,10:as opções já vêm no input e no módulo existente.

API exata decidida:

- export interface UnlinkedDistanceTimeAssessment; todos os campos readonly.
- kind:'projection'; linkage:'not-provided'; physicalFeasibility:'not-evaluated'; revenue:LinearRevenueIntersectionResult.
- distance:objeto readonly status:'not-identifiable',code:'missing-revenue-distance-link',minimumTotalDistance:null,infimumTotalDistance:null,minimumAttained:null,reason:string.
- hours:objeto readonly status:'not-identifiable',code:'missing-revenue-time-link',minimumConnectedHours:null,infimumConnectedHours:null,minimumAttained:null,reason:string.
- export function calculateUnlinkedDistanceTimeAssessment(input:LinearRevenueIntersectionInput,limits:ExactLimits):UnlinkedDistanceTimeAssessment.
- Importar calculateConditionalLinearRevenueIntersection e tipos do módulo existente,ExactLimits de exact-budget. Chamar calculateConditionalLinearRevenueIntersection(input,limits) exatamente uma vez;conservar resultado diretamente emrevenue,sem reconstruir/nova normalização/congelar input.
- Congelar Object.freeze as duas novas estruturas distance/hours e wrapper;filho já obedece contrato próprio. Não congelar entradas nem política;sem defaults/cálculos numéricos/coerção/catches/mutações.
- Reasons constantes literais:distance='Sem vínculo fundamentado entre receita e distância, quilômetros ótimos não são identificáveis.';hours='Sem vínculo fundamentado entre receita e tempo, horas ótimas não são identificáveis.'. Preservar motivos do filho sem tradução/substituição.
- Esses status/nulls são iguais inclusive se revenue indisponível ou case none;isso representa ausência de vínculo,não sucesso financeiro/inviabilidade global/atingimento false. Não emitir K/horas positivos,zero/ínfimo suposto,demanda,velocidade/prioridade ou certificaçãofinanceira/tributária. Os camposnot-evaluated já são preservados emrevenue quandoexistirem.

Escopo ~60linhas/1fonte+dependência pública;sem leitura de testes/árvore/histórico. Ler somente normas obrigatórias/unidade/dependência. Obrigatório executar IDs typecheck_unlinked_distance_time e lint_unlinked_distance_time,nessa ordem,depois da escrita. Fonte sem testes funcionais ainda:tipos/lint não certificam comportamento;testes independentes serão44.1c após checkpoint do supervisor. Retorno<=200palavras com paths,hash,comandos reais e limitação. expect_changestrue/requiredsource/commit supervisor. Ausência de ferramenta/permissão é diagnóstico,não simular implementação.
