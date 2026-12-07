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

/** Mantém a mesma seleção e ordem de campos no armazenamento local e no intercâmbio. */
export function createMaintenanceDraftRecord(draft: MaintenanceDraft) {
  return { schemaVersion: 1 as const, profile: draft.profile, adopted: draft.adopted,
    reason: draft.reason, kilometers: draft.kilometers };
}

export function encodeMaintenanceDraft(draft: MaintenanceDraft) {
  const record = createMaintenanceDraftRecord(draft);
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
  return inspectMaintenanceDraft(value);
}

/** Aplica o mesmo contrato à seção de rascunho já extraída de um arquivo de intercâmbio. */
export function inspectMaintenanceDraft(value: unknown) {
  const parsed = safeParse(draftSchema, value);
  if (!parsed.success) return { status: 'unavailable', reason: 'Formato ou versão de rascunho incompatível.' } as const;
  if (JSON.stringify(parsed.output).length > MAX_MAINTENANCE_DRAFT_LENGTH) {
    return { status: 'unavailable', reason: 'O rascunho excede o limite de armazenamento da prévia.' } as const;
  }
  const { profile, adopted, reason, kilometers } = parsed.output;
  return { status: 'ready', draft: Object.freeze({ profile, adopted, reason, kilometers }) } as const;
}
