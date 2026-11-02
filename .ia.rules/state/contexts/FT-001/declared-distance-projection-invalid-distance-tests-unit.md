# FT-003.44.3t.5 — domínio e falhas da quilometragem

Unidade determinística,sem inferência. Novo src/domain/declared-distance-projection.distance.test.ts,um it/4casos,gateoficial. Produção e125arquivos/66suítes anteriores preservados. Copiarfixtures/helpers aceitos;novo helper de METADADOS mantém5asserções comuns e omite apenas statusconditional,pois esta unidade exige statusunavailable explicitamente. Não alterar testes anteriores.

Oráculos independentes do contrato44.3/RCF8.4 e da ponte aritmética canônica:
1. K=-1/1 é racional matemático válido (ExactRational assinado, não NumericInput),mas domínioK>=0:root unavailable/code negative-distance/razão literal 'Quilometragem total não pode ser negativa.',totalK/produtosnull;normalização ready-1/1 ecomparação ready/order-1 retidas.
2. K=x/1:root distance-unavailable;normalização unavailable/invalid-rational;comparação/produtos/totalKnull.
3. K=1/0:mesmocódigo distância;normalização invalid-rational,demaisnull.
4. K=10^64 (65dígitos),limites256chars/64dígitos:normalização unavailable/resource-budget ecode distance-unavailable;comparação/produtos/totalKnull.
Valores inválidos jamais viram zero nem juízo de inviabilidade financeira/física.

Para fidelidade do diagnóstico técnico,obter expectedNormalization por calculateExactProduct('multiply',cópia doK original,one,limits),API separada já testada em exact-product.test.ts;exigir equivalência integral da normalização e preservar reason/código nativos nas falhas. Isso testa passthrough do diagnóstico,não gera oráculos aritméticos de sucesso nem substitui os códigos literais acima. SnapshotK original eexpectinputinalterado evitam circularidade por mutação. O caso negativo tem expectativas numéricas/comparação/literalreason independentes.

Link positivo canônico obtido uma vez pelo resolver;result.link deve ser a mesma referência. Preservar kind projection/admissões not-evaluated/distanceBasis total-distance/unitskm-BRL-h. Nenhuma simulação/mock para forçar falha de comparação,cuja alcançabilidade não é demonstrada por estes inputs;essa limitação permanece explícita e a preservação estrutural já foi revisada nafonte.

Sequência apply→verify pelo adaptador projection-case-unit.mjs já validado em036. Normas/pins/pré-pós-imagem/recibo idempotente antesdos efeitos. Expect_changestrue/requirednewdistance.test.ts/commit supervisor. Preflight parse/tiposvirtual apenas,nãoexecutarsuíte no supervisor. Exigir>=556/556,um it4casos,125pins/66suítes,pending0,tiposlint0. Primeiroerrointerrompe preservandoefeitos/diagnóstico.

Fonte expectativas:.ia.rules/state/contexts/FT-001/declared-distance-projection-proposal-unit.md,preâmbulo/contrato existente,exact-product.test.ts:21/36/50-53 efixtures26abe021. Nenhumaexploração ou job anterior é refeito. Depois restam3grupos(budget,recurso,imutabilidade)/agregação8arquivos>=559/global. Cinco grupos técnicos não concluem app/ledger/JSON/UI/solver.

