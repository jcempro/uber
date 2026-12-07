/** MPL-2.0 · FT-006.1 · rascunho local da prévia. */
import { expect, it } from 'vitest';
import { decodeMaintenanceDraft, encodeMaintenanceDraft, inspectMaintenanceDraft, MAX_MAINTENANCE_DRAFT_LENGTH } from './maintenance-draft';

it('grava somente as entradas, em ordem estável, e preserva a edição incompleta', () => {
  const draft = { kilometers: '0,', reason: '  teste  ', adopted: false, profile: 'balanced', total: 'R$ 99' } as const;
  expect(encodeMaintenanceDraft(draft)).toEqual({ status: 'ready',
    text: '{"schemaVersion":1,"profile":"balanced","adopted":false,"reason":"  teste  ","kilometers":"0,"}' });
});

it('sinaliza excesso inclusive quando o escape JSON aumenta o tamanho serializado', () => {
  const draft = { kilometers: '', adopted: false, profile: 'balanced' } as const;
  for (const reason of ['a'.repeat(MAX_MAINTENANCE_DRAFT_LENGTH + 1), '\n'.repeat(MAX_MAINTENANCE_DRAFT_LENGTH / 2)]) {
    expect(encodeMaintenanceDraft({ ...draft, reason }).status).toBe('unavailable');
  }
});

it('restaura as quatro entradas literalmente e distingue ausência de arquivo danificado', () => {
  const draft = { profile: 'optimistic', adopted: true, reason: '  custo?', kilometers: '1,5' } as const;
  const encoded = encodeMaintenanceDraft(draft);
  expect(encoded.status).toBe('ready');
  if (encoded.status !== 'ready') throw new Error(encoded.reason);
  expect(decodeMaintenanceDraft(encoded.text)).toEqual({ status: 'ready', draft });
  expect(decodeMaintenanceDraft(null)).toEqual({ status: 'empty' });
  for (const text of ['', '{', 'null', '[]', ' '.repeat(MAX_MAINTENANCE_DRAFT_LENGTH + 1)]) {
    expect(decodeMaintenanceDraft(text).status).toBe('unavailable');
  }
});

it('rejeita versões futuras, propriedades desconhecidas e valores de tipo ou perfil inválido', () => {
  const record = { schemaVersion: 1, profile: 'balanced', adopted: false, reason: '', kilometers: '' };
  for (const change of [{ schemaVersion: 2 }, { total: 29.5 }, { profile: 'novo' }, { adopted: 'false' },
    { kilometers: 100 }, { reason: undefined }]) {
    expect(decodeMaintenanceDraft(JSON.stringify({ ...record, ...change })).status).toBe('unavailable');
  }
});

it('valida a seção estruturada com o mesmo limite do rascunho serializado', () => {
  const draft = { profile: 'balanced', adopted: true, reason: '  Revisão  ', kilometers: '100,0' };
  const record = { ...draft, schemaVersion: 1 };
  expect(inspectMaintenanceDraft(record)).toEqual({ status: 'ready', draft });
  expect(inspectMaintenanceDraft(JSON.stringify(record)).status).toBe('unavailable');
  expect(inspectMaintenanceDraft({ ...record, total: '29,50' }).status).toBe('unavailable');
  expect(inspectMaintenanceDraft({ ...record, reason: '\n'.repeat(MAX_MAINTENANCE_DRAFT_LENGTH / 2) }).status).toBe('unavailable');
});
