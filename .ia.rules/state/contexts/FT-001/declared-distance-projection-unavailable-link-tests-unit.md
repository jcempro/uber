# FT-003.44.3t.4 — vínculo indisponível não inventa produtos

Unidade determinística, sem inferência. Criar src/domain/declared-distance-projection.link.test.ts com um it/3casos, usando fixtures/helpers aceitos e o gate oficial. Escopo fechado: novo teste+recibos; produção, testes anteriores, oráculos e scripts fora dos arquivos preparados permanecem intactos. Commit supervisor.

Origem independente: contrato44.3/RCF8.4 e DTO canônico DeclaredDistanceLinkResolution. Projector aceita somente o resultado canônico em memória: input inválido é passado ao resolver, não ao projetor. Um resolver indisponível não invalida automaticamente a quilometragem explícita válida.

Casos literais:
1. Resolver input null/limites válidos: link unavailable/code invalid-link. Projetor com K12/limites válidos: conditional,K12 conhecido,ambosprodutos dependency-unavailable/deps['link'].
2. Resolver declaração válida/limites maxInputLength0: link unavailable/code invalid-budget. Projetor com orçamento próprio válido/K12 conserva K e bloqueia ambos por link.
3. Resolver input null/K0: R/H continuam indisponíveis por link, não virar zero.
Para todos: razão do resolver não vazia,link original poridentidade,normalização ready comK conhecido e identidade devalor;metadadosprojection/not-evaluated/units km/BRL/h e dependências/reasons estritas via helpers aceitos.

A fixture tipada vem de26abe021,helpers copiados porAST do teste scope97c130e2,com ExpectedProduct e seis asserções de metadados dos testes222/1fb. Nenhum resultado esperado é gerado chamando a implementação. Campos deunits seguem contrato pré-implementação b6594274.

Sequência autorizada apply→verify por adaptador parametrizado de unidades de testes. Ele recebe manifesto exato pinado,declara raiz/paths,checa norma/SSOT/pré-pós-imagem/recibo idempotente eprotege124arquivos/65suítes anteriores. Novo teste inteiro já está preparado como cópia mecânica de fixtures/helpers/callback fechado;não precisa de orquestração por modelo nemprepare parcial. O adaptador reutiliza o gate oficial,sem fluxo paralelo. Configuração por manifesto evita duplicar wrappers idênticos nas unidades restantes.

Preflight sóparse/tiposvirtuais/guards,sem comportamento funcional no supervisor. Exigir>=555/555,um it3casos,pending0,tiposlint0,preservar124pins/65suítes. Primeiro erro interrompe preservando fonte/diagnóstico. Não executar jobs anteriores ou nova exploração. Normas são lidas antesdos efeitos no adaptador e estão interpretadas pelo supervisor.

O mínimo555 NÃO conclui a bateria:este é o quarto grupo de oito. Kinválido,budget,recurso,imutabilidade/agregação8arquivos>=559/global/ledger/JSON/UI/solver continuam pendentes. Últimoaceite554;87aaescopos Q8S10rev1/commit0b7d855. Q8S/risco/aceite exclusivos do supervisor.

