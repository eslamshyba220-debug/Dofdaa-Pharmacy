import { HealthConcern, LocalizedText } from '../types/pharmacy';

export const HEALTH_CONCERNS: HealthConcern[] = [
];

export const WHY_CHOOSE_STATS: Array<{
  id: string;
  target: number;
  suffix: string;
  arSuffix?: string;
  label: LocalizedText;
  detail: LocalizedText;
}> = [];
