# FT-003.44.5.2c.1 — preparar somente três blocos de teste

Preparação read-only, não implementação nem execução de validações. Estratégia distinta: provided_evidence sem ferramentas evita o ciclo de descoberta/reescrita do teste inteiro. Usar só fixture_header, source_text, current_tail e contract fornecidos, pinados no evidence.json. Não reproduzir oito testes originais, imports/helper/describe; eles serão preservados integralmente. Não repetir exploração ou alterar requisito/comportamento. Próxima unidade aplicará a proposta revisada por command_sequence/expect_changes=true, seguida de validações; até lá o snapshot permanece parcial.

Retornar JSON com três strings de código TypeScript: valid_and_invalid, early_returns, mutation. Cada string contém exatamente um it(...), usando os helpers existentes parameter, frozen e resolveScopedNumericParameter/expect. Nenhum describe/import/helper externo/any/comando. Expectativas vêm do contrato independente, não do valor produzido pela implementação.

valid_and_invalid: loops de fixtures válidas null,'2026-11','',' ' e inválidas undefined,7,objeto. Criar itens via spreads, sem atribuir propriedades readonly. Inválidos usam castunknown localizado no NumericParameter construído. Todos devem ser scope-checked e financialAdmission:not-evaluated; narrow explícito antes de acessar competenceSnapshot. Esperados exatos: recorded/value literal nos válidos, unavailable/codeinvalid-competence nos inválidos; root/snapshot frozen e entrada não congelada. Inválido de competência NÃO é falha numeric.

early_returns: dois controles, falha numérica por input absent e escopo vehicle incompatível com contexto. Getter competence incrementa contador e lança se acessado. Assertar diagnóstico original/stage, not-evaluated, ausência de competenceSnapshot e contadorzero, sem esperar throw ao ler campo ausente. Construir provenance sem invocar getter durante setup/spread.

mutation: variável local de proveniência mutável com competence2026-11, usada no item por referência. Narrow correto; snapshot recorded/2026-11 frozen/rootfrozen. Alterar essa variável para alterado, conservar valor original no resultado e entrada não congelada. Sem asconst nessa variável nem escrita em p.provenance readonly.

Até750palavras no JSON, cada bloco limitado por schema. Nada de notas de qualidade, execução alegada ou explicações fora do JSON. A proposta será examinada e compilada/testada somente na etapa posterior adequada. Fonte5dea e oito testes originais não são alvo. Contexto da proposta é evidência pequena (~10KB) sem ferramentas/leituras adicionais.
