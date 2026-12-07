# fix.md — Roteamento de correção

QA-VISUAL pendente: CUA falha ao gravar kernel assets por caminho ausente; reset e uma tentativa corretiva não resolveram. Rota: contexts/FT-001/styles-review.md. É integração externa à raiz; não editar instalação aqui. Manter revisão visual aberta enquanto frentes independentes prosseguem.

## Revisão do diagnóstico de atualização em 07/12/2026

Job `4b1b0fdf-28f4-4e3e-9b9f-5f36453bf4d6`, leitura do contrato e das proteções de publicação. O recibo `78234fef6b22d9f24437905b3bc0210ac9071d626fef2deb40b32ce440b83f57` foi recebido uma vez. O MCP confirmou Q8S 2/10, revisão 1. O job usou inferência, leu o contrato, o pacote e os wrappers, e terminou sem a síntese solicitada. O estado Git terminal e a consulta antes da revisão coincidiram: árvore limpa, `main` 172 commits à frente de `origin/main`.

Estágio `tool_result`, passo 6, 14 ações com resultado em 1.019.413 ms. Quatro leituras sucessivas repetiram evidências e acionaram a guarda de estagnação (`WORKER_INCOMPLETE`). O recibo registra compactação de 44.147 para 17.411 tokens. A perda de contexto útil é uma hipótese. A sequência não estabelece erro de transporte, de permissão, de capacidade de memória ou de código do consumidor. O job era de leitura. A atualização efetiva foi executada separadamente pelo comando oficial e confirmada no commit remoto `99529fe`.

A [issue 1 da integração](https://github.com/JeanCarloEM/gpt-localworker/issues/1) registra o mesmo padrão de releituras em unidades de escrita. A consulta de issues não retornou entradas em `jcempro/localWorkOllama`. O índice de recusas estava ausente no checkout da fonte e neste consumidor. A confirmação determinística local substituiu nova exploração: o atualizador constrói o commit sobre o parent remoto, confere os caminhos sobrepostos e publica a referência resultante. O diff `dad08b5..99529fe` não inclui `src/`.

Correção de escopo em 07/12/2026: a exigência anterior de vinculação ao hook de outro projeto foi registrada por engano. Este repositório consome o LocalWorker instalado pelo MCP. O despacho informa o ID do chat atual e a raiz física deste consumidor. A atribuição de papéis especializados continua a cargo do anfitrião. O repositório-fonte da integração tem governança própria e fica fora da execução da FT-003.46.
