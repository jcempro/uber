/** MPL-2.0 · RCF §4.2 · FT-006.3b. */
import { expect, it } from 'vitest';
import { readMaintenanceFile, writeMaintenanceFile } from './maintenance-file';

const header = { schemaVersion: 1, applicationId: 'jcem.pro-uber', exportVersion: 1,
  exportedAt: '2026-12-07T12:00:00.000Z', competence: null } as const;
const draft = { profile: 'balanced', adopted: true, reason: '  Revisão 🛞  ', kilometers: '1,5' } as const;
const record = { schemaVersion: 1, ...draft };
const data = { maintenanceDraft: record };
const text = JSON.stringify({ header, data });
const bytes = new TextEncoder().encode(text).byteLength;

it('repete a exportação de forma estável e restaura as entradas literais apenas para prévia', () => {
  const output = { status: 'ready', text };
  expect(writeMaintenanceFile(header, draft, bytes)).toEqual(output);
  const shuffled = { kilometers: draft.kilometers, adopted: draft.adopted, reason: draft.reason, profile: draft.profile };
  expect(writeMaintenanceFile(header, shuffled, bytes)).toEqual(output);
  expect(readMaintenanceFile(text, bytes)).toEqual({ status: 'preview', header, draft });
  expect(readMaintenanceFile(JSON.stringify({ data, header }), bytes)).toEqual({ status: 'preview', header, draft });
});

it('aplica o limite aos bytes UTF-8 tanto na leitura quanto na escrita', () => {
  expect(bytes).toBeGreaterThan(text.length);
  for (const badLimit of [0, -1, 1.5, NaN, Infinity, text.length, bytes - 1]) {
    expect(readMaintenanceFile(text, badLimit).status).toBe('unavailable');
    expect(writeMaintenanceFile(header, draft, badLimit).status).toBe('unavailable');
  }
});

it('rejeita conteúdo parcial, extra ou incompatível sem expor entradas para aplicação', () => {
  for (const input of ['', '{', 'null', '[]', JSON.stringify(header), JSON.stringify({ header }),
    JSON.stringify({ header, data, result: 1 }), JSON.stringify({ header, data: { ...data, unknown: [] } }),
    JSON.stringify({ header: { ...header, exportVersion: 2 }, data }),
    JSON.stringify({ header, data: { maintenanceDraft: { ...record, total: 'R$ 0,44' } } }),
    JSON.stringify({ header, data: { maintenanceDraft: { ...record, schemaVersion: 2 } } }),
    JSON.stringify({ header, data: { maintenanceDraft: JSON.stringify(record) } })]) {
    const result = readMaintenanceFile(input, 4096);
    expect(result.status).toBe('unavailable');
    expect(result).not.toHaveProperty('draft');
  }
});
