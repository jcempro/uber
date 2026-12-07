/** MPL-2.0 · RCF §§8.1 e 10 · FT-007.2. */
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import { INITIAL_COST_REQUIREMENTS, INITIAL_SCENARIOS } from '../domain/initial-scenarios';
import type { CostRequirement } from '../domain/cost-requirement';
import type { ParameterScope } from '../domain/model';
import { ScenarioCostGaps } from './ScenarioCostGaps';

const scenario = INITIAL_SCENARIOS[1];
const base = INITIAL_COST_REQUIREMENTS[0];
function pending(id: string, scope: ParameterScope): CostRequirement {
  return { id, name: id, category: 'teste', status: 'unverified', reason: 'Revisar o cadastro.',
    provenance: { ...base.provenance, scope } };
}
function render(requirements: readonly CostRequirement[]) {
  return renderToStaticMarkup(<ScenarioCostGaps scenario={scenario} requirements={requirements} />);
}

it('identifica no cadastro inicial 20 rubricas globais e sete de manutenção do perfil', () => {
  const html = render(INITIAL_COST_REQUIREMENTS);
  expect(html).toContain('Equilibrado · Rubricas a verificar (27)');
  expect(html.match(/<li>/gu)).toHaveLength(27);
  expect(html).toContain('Seguro adequado ao uso por aplicativo');
  expect(html.match(/Pneus, alinhamento e balanceamento/gu)).toHaveLength(1);
});

it('filtra escopos e incidência, e apresenta uma única vez o motivo compartilhado', () => {
  const requirements: CostRequirement[] = [
    pending('global', { kind: 'global' }),
    pending('veículo escolhido', { kind: 'vehicle', vehicleId: scenario.vehicleId }),
    pending('cenário escolhido', { kind: 'scenario', scenarioId: scenario.id }),
    pending('outro veículo', { kind: 'vehicle', vehicleId: 'outro' }),
    pending('outro perfil', { kind: 'scenario', scenarioId: 'outro' }),
    { id: 'dispensada', name: 'Dispensada', category: 'teste', provenance: base.provenance, status: 'not-applicable', reason: 'Decisão registrada.' },
  ];
  const html = render(requirements);
  expect(html).toContain('(3)');
  expect(html.match(/Revisar o cadastro\./gu)).toHaveLength(1);
  for (const name of ['global', 'veículo escolhido', 'cenário escolhido']) expect(html).toContain('<li>' + name + '</li>');
  expect(html).not.toContain('outro veículo');
  expect(html).not.toContain('outro perfil');
  expect(html).not.toContain('Decisão registrada.');
});

it('explicita escopo inválido e limita o significado de uma lista vazia', () => {
  const html = render([pending('sem vínculo', { kind: 'scenario', scenarioId: '' })]);
  expect(html).toContain('escopo indeterminado no cadastro: 1');
  expect(html).toContain('A cobertura financeira depende da apuração');
  expect(html).not.toContain('<li>');
  expect(render([])).not.toContain('escopo indeterminado');
});
