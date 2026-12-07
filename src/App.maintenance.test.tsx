/** MPL-2.0 · RCF §§6.2 e 10 · FT-003.51. */
import { renderToStaticMarkup } from 'react-dom/server';
import { expect, it } from 'vitest';
import App from './App';

it('oferece a simulação de manutenção a partir da tela inicial com adoção desmarcada', () => {
  const html = renderToStaticMarkup(<App />);
  expect(html).toContain('Planejamento financeiro');
  expect(html).toMatch(/manutenção/i);
  const checkbox = html.match(/<input\b[^>]*\btype="checkbox"[^>]*>/iu);
  expect(checkbox).not.toBeNull();
  expect(checkbox?.[0]).not.toMatch(/\bchecked\b/iu);
  expect(html).not.toMatch(/R\$\s*\d/u);
});
