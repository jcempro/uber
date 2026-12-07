/**
 * @license MPL-2.0
 * Origem: repositório jcem.pro-uber.
 * @author JeanCarloEM <jeancarlo@jeancarloem.com>
 * @see {@link https://www.mozilla.org/MPL/2.0/}
 * @see RCF§2, RCF§10
 */

import { useState, type JSX } from 'react';
import { AppShell } from './components/AppShell';
import { maintenancePreview } from './components/maintenance-preview';
import { INITIAL_PROFILE_REFERENCES, type InitialProfileId } from './domain/defaults';

function MaintenancePreview(): JSX.Element {
  const [adopted, setAdopted] = useState(false);
  const [profile, setProfile] = useState<InitialProfileId>('balanced');
  const [reason, setReason] = useState('');
  const [kilometers, setKilometers] = useState('');
  const preview = maintenancePreview(profile, adopted, reason, kilometers);
  const pendingField = preview.status === 'pending' ? preview.field : null;

  return (
    <section className="maintenance-preview" aria-labelledby="maintenance-title">
      <h2 id="maintenance-title">Provisão de manutenção</h2>
      <label>
        <input type="checkbox" checked={adopted} onChange={event => setAdopted(event.target.checked)} />
        {' '}Simular a hipótese histórica de manutenção
      </label>
      {adopted && (
        <div className="maintenance-fields">
          <label htmlFor="maintenance-profile">Perfil</label>
          <select id="maintenance-profile" value={profile} onChange={event => {
            const selected = INITIAL_PROFILE_REFERENCES.find(option => option.id === event.target.value);
            if (selected) setProfile(selected.id);
          }}>
            {INITIAL_PROFILE_REFERENCES.map(option => <option key={option.id} value={option.id}>{option.name}</option>)}
          </select>
          <label htmlFor="maintenance-reason">Fundamento da hipótese</label>
          <input id="maintenance-reason" value={reason} onChange={event => setReason(event.target.value)}
            required aria-invalid={pendingField === 'reason'} aria-describedby={pendingField === 'reason' ? 'maintenance-status' : undefined} />
          <label htmlFor="maintenance-km">Distância total (km)</label>
          <input id="maintenance-km" inputMode="decimal" value={kilometers} onChange={event => setKilometers(event.target.value)}
            required aria-invalid={pendingField === 'kilometers'}
            aria-describedby={pendingField === 'kilometers' ? 'maintenance-km-hint maintenance-status' : 'maintenance-km-hint'} />
          <small id="maintenance-km-hint">Use vírgula para decimais, por exemplo 100,5.</small>
        </div>
      )}
      <div id="maintenance-status" role="status" aria-atomic="true">
        {preview.status === 'pending' && preview.message}
        {preview.status === 'projected' && (
          <dl>
            <dt>Provisão por quilômetro</dt><dd>{preview.rate}</dd>
            <dt>Provisão estimada para a distância</dt><dd>{preview.total}</dd>
          </dl>
        )}
      </div>
    </section>
  );
}

/**
 * Mantém o estado inicial explícito até haver cálculo válido,
 * sem apresentar valores financeiros fictícios.
 */
function App(): JSX.Element {
  return (
    <AppShell>
      <h1>Planejamento financeiro</h1>
      <p role="status">Nenhum cenário calculado.</p>
      <MaintenancePreview />
    </AppShell>
  );
}

export default App;
