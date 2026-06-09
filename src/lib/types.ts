export const STAGES = [
  'New Lead',
  'Demo Scheduled',
  'Demo Done',
  'Credit Check',
  'Credit Fail',
  'Sale Closed',
  'Reschedule',
] as const;

export type Stage = (typeof STAGES)[number];

/** Accent dot per pipeline stage (not used for CTAs). */
export const STAGE_COLORS: Record<Stage, string> = {
  'New Lead': '#6366F1',
  'Demo Scheduled': '#E8950A',
  'Demo Done': '#8B5CF6',
  'Credit Check': '#0EA5A0',
  'Credit Fail': '#E05252',
  'Sale Closed': '#22A855',
  Reschedule: '#78716C',
};

export const REP_NAME = 'Arial';

export interface Lead {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  note: string;
  stage: Stage;
  created_at: string;
  stage_entered_at: string;
}

export interface SentFollowUp {
  id: number;
  lead_id: number;
  stage: Stage;
  sequence_index: number;
  sent_at: string;
  message_text: string;
}

export interface FollowUpItem {
  lead: Lead;
  sequenceIndex: number;
  message: string;
  dueDate: Date;
  urgency: 'overdue' | 'today' | 'upcoming';
  daysOverdue: number;
}

export interface SequenceStep {
  day: number;
  template: string;
}
