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

/** sequence_index -1 in sent_followups marks a manually scheduled message. */
export const SCHEDULED_SENT_INDEX = -1;

export interface Lead {
  id: number;
  first_name: string;
  last_name: string;
  phone: string;
  second_homeowner_name: string;
  second_phone: string;
  address: string;
  note: string;
  stage: Stage;
  created_at: string;
  stage_entered_at: string;
  assigned_to_id: string;
}

export type NewLeadInput = {
  firstName: string;
  lastName: string;
  phone: string;
  secondHomeownerName?: string;
  secondPhone?: string;
  address: string;
  note: string;
  stage?: Stage;
};

export function leadDisplayName(lead: Lead): string {
  return `${lead.first_name} ${lead.last_name}`;
}

export interface SentFollowUp {
  id: number;
  lead_id: number;
  stage: Stage;
  sequence_index: number;
  sent_at: string;
  message_text: string;
}

export interface ScheduledFollowUp {
  id: number;
  lead_id: number;
  message_text: string;
  due_date: string;
  sent_at: string | null;
  created_at: string;
}

export type FollowUpKind = 'sequence' | 'scheduled';

export interface FollowUpItem {
  kind: FollowUpKind;
  lead: Lead;
  sequenceIndex: number | null;
  scheduledId: number | null;
  message: string;
  dueDate: Date;
  urgency: 'overdue' | 'today' | 'upcoming';
  daysOverdue: number;
}

export interface SequenceStep {
  day: number;
  template: string;
}
