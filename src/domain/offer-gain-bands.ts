/** MPL-2.0 · RCF §9.1 · FT-005.3a. */
import type { ExactLimits } from './exact';
import { classifyOfferBand, type Thresholds } from './offer-band';
import type { calculateOfferCard } from './offer-card';
import { NUMERIC_RULES } from './validation';

type Gains = Pick<ReturnType<typeof calculateOfferCard>, 'payoutPerKm' | 'payoutPerHour'>;
export type GainThresholds = Readonly<Record<keyof Gains, Thresholds>>;

/** Pior faixa entre os dois ganhos da oferta. A política de aceite usa critérios adicionais. */
export function classifyOfferGains(card: Gains, thresholds: GainThresholds, limits: ExactLimits) {
  const payoutPerKm = classifyOfferBand(card.payoutPerKm, thresholds.payoutPerKm, NUMERIC_RULES.nonNegative, limits);
  const payoutPerHour = classifyOfferBand(card.payoutPerHour, thresholds.payoutPerHour, NUMERIC_RULES.nonNegative, limits);
  const bands = [payoutPerKm.status, payoutPerHour.status];
  const worst = bands.includes('red') ? 'red' : bands.includes('unavailable') ? 'unavailable'
    : bands.includes('yellow') ? 'yellow' : 'green';
  return { payoutPerKm, payoutPerHour, worst } as const;
}
