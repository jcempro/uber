/** MPL-2.0 · RCF §7 · FT-004.6. */
import { expect, it } from 'vitest';
import { INITIAL_EVALUATION_CONTEXTS } from '../domain/initial-scenarios';
import { INITIAL_TIME_PARAMETERS } from '../domain/defaults';
import { previewScheduledFlow } from './scheduled-flow';
const ready = (numerator: string, denominator = '1') => ({ status: 'ready' as const, value: { numerator, denominator } });
const rate = ready('9','5');
const id = (schedule: string) => INITIAL_EVALUATION_CONTEXTS.find(item => item.scheduleId === schedule)!.id;

it('multiplica horas conectadas por 1,8 viagens/h no calendário 4 × 30/7 e em cada jornada', () => {
  const zero = previewScheduledFlow(id('schedule-short'), rate, '0');
  expect(zero).toMatchObject({ day: { hours: ready('3'), trips: ready('27','5') },
    week: { hours: ready('12'), trips: ready('108','5') },
    month: { hours: ready('360','7'), trips: ready('648','7') },
    year: { hours: ready('4320','7'), trips: ready('7776','7') } });
  expect(previewScheduledFlow(id('schedule-medium'), rate, '0')?.day.trips).toMatchObject(ready('54','5'));
  expect(previewScheduledFlow(id('schedule-long'), rate, '0')?.day.trips).toMatchObject(ready('72','5'));
});
it('conserva dependências independentes e os parâmetros iniciais', () => {
  const before = JSON.stringify(INITIAL_TIME_PARAMETERS);
  for (const loss of ['', '18', '-1', 'inválido']) {
    const result = previewScheduledFlow(id('schedule-short'), rate, loss);
    expect(result?.day.trips).toMatchObject(ready('27','5'));
    expect(result?.month.hours.status).toBe('unavailable');
  }
  expect(previewScheduledFlow(id('schedule-short'), rate, '2')?.month.trips).toMatchObject(ready('2862','35'));
  const missing = previewScheduledFlow(id('schedule-medium'), { status: 'unavailable', reason: 'Demanda pendente.' }, '0');
  expect(missing?.week.hours).toMatchObject(ready('24'));
  expect(missing?.week.trips).toEqual({ status: 'unavailable', reason: 'Demanda pendente.' });
  expect(previewScheduledFlow('', rate, '0')).toBeNull();
  expect(JSON.stringify(INITIAL_TIME_PARAMETERS)).toBe(before);
});
