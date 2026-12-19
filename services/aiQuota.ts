import { SubscriptionPlan } from '../types';

export interface AIQuota {
  used: number;
  limit: number;
  resetAt: string;
}

export const isPROPlan = (subscription: SubscriptionPlan): boolean =>
  subscription === SubscriptionPlan.PRO_MONTHLY ||
  subscription === SubscriptionPlan.PRO_ANNUAL ||
  subscription === SubscriptionPlan.TEST_PRO;

/**
 * Compatibility shim only. The server endpoint enforces authentication and
 * rate limits; localStorage must not decide access or quota.
 */
export const getAIQuota = (): AIQuota => ({
  used: 0,
  limit: 0,
  resetAt: new Date().toISOString().split('T')[0],
});

export const incrementAIUsage = (): void => undefined;
export const canUseRealAI = (): boolean => true;
export const classifyQuery = (): 'COMPLEX' => 'COMPLEX';
export const shouldUseRealAI = (): { useRealAI: boolean; reason: string } => ({
  useRealAI: true,
  reason: 'SERVER_RATE_LIMITED',
});
