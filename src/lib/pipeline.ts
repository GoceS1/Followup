import { Stage } from './types';

/** Default forward step in the sales pipeline (happy path + common branches). */
export const NEXT_STAGE: Partial<Record<Stage, Stage>> = {
  'New Lead': 'Demo Scheduled',
  'Demo Scheduled': 'Demo Done',
  'Demo Done': 'Credit Check',
  'Credit Check': 'Sale Closed',
  'Credit Fail': 'Reschedule',
  Reschedule: 'Demo Scheduled',
};

export function getPipelineNext(stage: Stage): Stage | null {
  return NEXT_STAGE[stage] ?? null;
}
