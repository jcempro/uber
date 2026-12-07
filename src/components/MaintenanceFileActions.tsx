/** MPL-2.0 · RCF §§4.2 e 10 · FT-006.4. */
import { useState } from 'react';
import { MaintenanceFileImport } from './MaintenanceFileImport';
import { createPlannerFileHeader } from '../domain/planner-file-header';
import { writeMaintenanceFile } from '../maintenance-file';
import { MAX_MAINTENANCE_DRAFT_LENGTH, type MaintenanceDraft } from './maintenance-draft';

// Até quatro bytes UTF-8 por unidade de texto, mais espaço para o envelope e seus metadados.
const maxFileBytes = 4 * MAX_MAINTENANCE_DRAFT_LENGTH + 1024;

export function MaintenanceFileActions({ draft, onImport }: Readonly<{
  draft: MaintenanceDraft;
  onImport: (next: MaintenanceDraft) => void;
}>) {
  const [message, setMessage] = useState('');

  function exportFile() {
    const header = createPlannerFileHeader(new Date().toISOString(), null);
    if (header.status === 'unavailable') return setMessage(header.reason);
    const file = writeMaintenanceFile(header.header, draft, maxFileBytes);
    if (file.status === 'unavailable') return setMessage(file.reason);
    try {
      const blob = new Blob([file.text], { type: 'application/json;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      try {
        link.href = url;
        link.download = 'planejador-manutencao-' + header.header.exportedAt.slice(0, 10) + '.json';
        document.body.append(link);
        link.click();
        setMessage('Download do rascunho de manutenção solicitado.');
      } finally {
        link.remove();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }
    } catch {
      setMessage('O navegador não conseguiu iniciar o download do rascunho.');
    }
  }

  return (
    <>
      <button type="button" onClick={exportFile}>Exportar manutenção (.json)</button>
      <span role="status">{message}</span>
      <MaintenanceFileImport draft={draft} onImport={onImport} maxBytes={maxFileBytes} />
    </>
  );
}
