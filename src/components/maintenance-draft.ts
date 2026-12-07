/** MPL-2.0 · RCF §§4.2 e 10 · FT-006.1. */
import { boolean, literal, maxLength, picklist, pipe, safeParse, strictObject, string, type InferOutput } from 'valibot';
import { INITIAL_PROFILE_REFERENCES } from '../domain/defaults';

export const MAX_MAINTENANCE_DRAFT_LENGTH = 32768;
const textField = pipe(string(), maxLength(MAX_MAINTENANCE_DRAFT_LENGTH));
const draftSchema = strictObject({
  schemaVersion: literal(1),
  profile: picklist(INITIAL_PROFILE_REFERENCES.map(profile => profile.id)),
  adopted: boolean(),
  reason: textField,
  kilometers: textField,
});

export type MaintenanceDraft = Readonly<Omit<InferOutput<typeof draftSchema>, 'schemaVersion'>>;

/** Seleciona e ordena somente as entradas editáveis, sem gravar resultados derivados. */
export function encodeMaintenanceDraft(draft: MaintenanceDraft) {
  const record = { schemaVersion: 1, profile: draft.profile, adopted: draft.adopted,
    reason: draft.reason, kilometers: draft.kilometers };
  if (!safeParse(draftSchema, record).success) {
    return { status: 'unavailable', reason: 'Confira o formato e o tamanho das entradas da prévia.' } as const;
  }
  const text = JSON.stringify(record);
  if (text.length > MAX_MAINTENANCE_DRAFT_LENGTH) {
    return { status: 'unavailable', reason: 'O rascunho excede o limite do armazenamento da prévia.' } as const;
  }
  return { status: 'ready', text } as const;
}

/** Valida o documento inteiro antes de expor qualquer entrada para restauração. */
export function decodeMaintenanceDraft(text: string | null) {
  if (text === null) return { status: 'empty' } as const;
  if (text.length > MAX_MAINTENANCE_DRAFT_LENGTH) {
    return { status: 'unavailable', reason: 'O rascunho local excede o limite da prévia.' } as const;
  }
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return { status: 'unavailable', reason: 'O rascunho local contém JSON inválido.' } as const;
  }
  const parsed = safeParse(draftSchema, value);
  if (!parsed.success) return { status: 'unavailable', reason: 'Formato ou versão de rascunho incompatível.' } as const;
  const { profile, adopted, reason, kilometers } = parsed.output;
  return { status: 'ready', draft: Object.freeze({ profile, adopted, reason, kilometers }) } as const;
}
