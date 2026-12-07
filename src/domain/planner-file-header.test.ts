/** MPL-2.0 · RCF §4.2 · FT-006.3a. */
import { expect, it } from 'vitest';
import { createPlannerFileHeader, inspectPlannerFileHeader } from './planner-file-header';

const header = { schemaVersion: 1, applicationId: 'jcem.pro-uber', exportVersion: 1,
  exportedAt: '2024-02-29T12:34:56.789Z', competence: '2024-02' };

it('gera cabeçalho reproduzível e preserva competência ausente', () => {
  const result = createPlannerFileHeader(header.exportedAt, header.competence);
  expect(result).toEqual({ status: 'compatible-header', header });
  const shuffled = { competence: header.competence, exportedAt: header.exportedAt, exportVersion: 1,
    applicationId: 'jcem.pro-uber', schemaVersion: 1 };
  expect(JSON.stringify(inspectPlannerFileHeader(shuffled))).toBe(JSON.stringify(result));
  expect(createPlannerFileHeader(header.exportedAt, null)).toEqual({
    status: 'compatible-header', header: { ...header, competence: null },
  });
});

it('recusa cabeçalho alheio, versão futura ou campos desconhecidos sem coerção', () => {
  for (const change of [{ applicationId: 'agents-governance' }, { schemaVersion: 2 }, { exportVersion: 2 },
    { schemaVersion: '1' }, { data: {} }, { competence: undefined }]) {
    expect(inspectPlannerFileHeader({ ...header, ...change }).status).toBe('unavailable');
  }
  for (const malformed of [null, [], 1, JSON.stringify(header)]) {
    expect(inspectPlannerFileHeader(malformed).status).toBe('unavailable');
  }
});

it('exige data UTC canônica e ano-mês possível', () => {
  for (const date of ['2025-02-29T12:00:00.000Z', '2024-02-29', '2024-01-01T24:00:00.000Z',
    '2024-01-01T01:00:00.000+01:00', '']) {
    expect(createPlannerFileHeader(date, null).status).toBe('unavailable');
  }
  for (const period of ['2024-00', '2024-13', '2024-1', '2024-01-01', '']) {
    expect(createPlannerFileHeader(header.exportedAt, period).status).toBe('unavailable');
  }
});
