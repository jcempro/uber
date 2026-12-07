/** MPL-2.0 · RCF §§6.2, 8.1 e 10. */
import { describe, expect, it } from 'vitest';
import { maintenancePreview } from './maintenance-preview';

describe('prévia da hipótese histórica de manutenção', () => {
  it('aguarda adoção e fundamento em cada edição', () => {
    expect(maintenancePreview('balanced', false, 'teste', '100')).toEqual({ status: 'inactive' });
    expect(maintenancePreview('balanced', true, ' ', '100')).toMatchObject({ status: 'pending', field: 'reason' });
  });

  it('distingue vazio, agrupamento ambíguo e valor negativo de zero informado', () => {
    for (const km of ['', '1.000', '1.000,5', '-2', '1,2,3']) {
      expect(maintenancePreview('balanced', true, 'teste', km)).toMatchObject({ status: 'pending', field: 'kilometers' });
    }
    expect(maintenancePreview('balanced', true, 'teste', '0')).toMatchObject({ status: 'projected', total: 'R$ 0,00' });
  });

  it('preserva a taxa de três casas e só arredonda a exibição da provisão', () => {
    expect(maintenancePreview('balanced', true, 'teste', '100')).toEqual({ status: 'projected', rate: 'R$ 0,295/km', total: 'R$ 29,50' });
    expect(maintenancePreview('balanced', true, 'teste', '1,5')).toMatchObject({ total: 'R$ 0,44' });
    expect(maintenancePreview('optimistic', true, 'teste', '1')).toMatchObject({ total: 'R$ 0,20' });
  });
});
