/** MPL-2.0 · RCF §§4.2 e 10 · FT-006.4b. */
import { useRef, useState, type ChangeEvent } from 'react';
import { INITIAL_PROFILE_REFERENCES } from '../domain/defaults';
import { readMaintenanceFile } from '../maintenance-file';
import type { MaintenanceDraft } from './maintenance-draft';

type Props = Readonly<{
  draft: MaintenanceDraft;
  onImport: (next: MaintenanceDraft) => void;
  maxBytes: number;
}>;

type Replacement = Readonly<{ before: MaintenanceDraft; after: MaintenanceDraft }>;
type Preview = Replacement & Readonly<{ name: string }>;

function sameDraft(left: MaintenanceDraft, right: MaintenanceDraft) {
  return left.adopted === right.adopted && left.profile === right.profile
    && left.reason === right.reason && left.kilometers === right.kilometers;
}

export function MaintenanceFileImport({ draft, onImport, maxBytes }: Props) {
  const generation = useRef(0);
  const [preview, setPreview] = useState<Preview | null>(null);
  const [backup, setBackup] = useState<Replacement | null>(null);
  const [message, setMessage] = useState('');

  async function selectFile(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = '';
    const current = ++generation.current;
    setPreview(null);
    setMessage('');
    if (!file) return;
    if (file.size > maxBytes) {
      setMessage('O arquivo excede o limite de ' + maxBytes + ' bytes.');
      return;
    }
    setMessage('Lendo o arquivo de manutenção.');
    try {
      const bytes = await file.arrayBuffer();
      if (generation.current !== current) return;
      const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
      const result = readMaintenanceFile(text, maxBytes);
      if (result.status === 'unavailable') {
        setMessage(result.reason);
        return;
      }
      setPreview({ before: draft, after: result.draft, name: file.name });
      setMessage('Arquivo validado. Confira os dados antes de confirmar.');
    } catch {
      if (generation.current === current) setMessage('Falha na leitura do arquivo. Use um documento JSON em UTF-8.');
    }
  }

  function confirm() {
    if (!preview || !sameDraft(draft, preview.before)) return;
    if (!sameDraft(draft, preview.after)) {
      setBackup(preview);
      onImport(preview.after);
      setMessage('Entradas de manutenção aplicadas ao editor.');
    } else {
      setMessage('O editor já contém essas entradas.');
    }
    setPreview(null);
  }

  function undo() {
    if (!backup || !sameDraft(draft, backup.after)) return;
    ++generation.current;
    setPreview(null);
    onImport(backup.before);
    setBackup(null);
    setMessage('Entradas anteriores de manutenção restauradas.');
  }

  const stale = preview !== null && !sameDraft(draft, preview.before);
  return (
    <div>
      <label>Importar manutenção (.json) <input type="file" accept=".json,application/json" onChange={selectFile} /></label>
      <div role="status">{stale ? 'O editor mudou. Selecione o arquivo novamente para revisar a substituição.' : message}</div>
      {preview && (
        <section aria-label="Prévia da importação de manutenção">
          <p>Confirmar substitui as quatro entradas de manutenção pelos dados de {preview.name}.</p>
          <dl>
            <dt>Perfil</dt><dd>{INITIAL_PROFILE_REFERENCES.find(option => option.id === preview.after.profile)?.name}</dd>
            <dt>Hipótese histórica adotada</dt><dd>{preview.after.adopted ? 'Sim' : 'Não'}</dd>
            <dt>Fundamento</dt><dd>{preview.after.reason || 'Em branco'}</dd>
            <dt>Distância total (km)</dt><dd>{preview.after.kilometers || 'Em branco'}</dd>
          </dl>
          <button type="button" disabled={stale} onClick={confirm}>Confirmar importação</button>
          <button type="button" onClick={() => { setPreview(null); setMessage('Importação cancelada.'); }}>Cancelar importação</button>
        </section>
      )}
      {backup && sameDraft(draft, backup.after) && (
        <button type="button" onClick={undo}>Desfazer importação</button>
      )}
    </div>
  );
}
