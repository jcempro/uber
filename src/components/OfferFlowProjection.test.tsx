/** MPL-2.0 · RCF §7 · FT-004.5b. */
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import App from '../App';
import { emptyFlowDraft, previewOfferFlow } from './offer-flow-draft';

it('expõe o editor no planejador com contexto, premissas em branco e resultados pendentes', () => {
  const html = renderToStaticMarkup(<App />);
  const section = html.match(/<section class="offer-flow"[\s\S]*?<\/section>/u)?.[0] ?? '';
  expect(section).toContain('Demanda e capacidade por hora');
  expect(section).toContain('Simulação avulsa');
  expect(section).toContain('href="#offer-context"');
  expect(section.match(/<input\b/gu)).toHaveLength(9);
  expect(section).toContain('id="flow-result-executablePerHour"');
  expect(section).toContain('Valor ainda não informado');
});

it('converte percentuais em pt-BR sem arredondar e requer a justificativa da marginal', () => {
  const draft = { ...emptyFlowDraft, offers: '6', rating: '80', zone: '75', green: '50', occupancy: '80',
    pickup: '2', trip: '13', reposition: '3', other: '2' };
  const ready = (numerator: string, denominator: string) => ({ status: 'ready', value: { numerator, denominator } });
  expect(previewOfferFlow(draft).executablePerHour).toMatchObject(ready('9', '5'));
  expect(previewOfferFlow({ ...draft, offers: '10' }).executablePerHour).toMatchObject(ready('12', '5'));
  expect(previewOfferFlow({ ...draft, offers: '1', rating: '0,0001' }).afterRatingPerHour).toMatchObject(ready('1', '1000000'));
  expect(previewOfferFlow({ ...draft, green: '100,0001' }).greenPerHour.status).toBe('unavailable');
  expect(previewOfferFlow({ ...draft, greenBasis: 'marginal' }).greenPerHour.status).toBe('unavailable');
  expect(previewOfferFlow({ ...draft, greenBasis: 'marginal', greenAssumption: 'Hipótese de independência.' }).assumptions).toHaveLength(1);
});
