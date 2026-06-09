import { FOLLOW_UP_SEQUENCES, formatMessage } from './sequences';
import { colors } from './theme';
import { FollowUpItem, Lead, SentFollowUp } from './types';

function startOfDay(date: Date): Date {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
}

function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

function getUrgency(
  dueDate: Date,
  today: Date
): { urgency: FollowUpItem['urgency']; daysOverdue: number } {
  const due = startOfDay(dueDate);
  const now = startOfDay(today);
  const diffMs = now.getTime() - due.getTime();
  const diffDays = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (diffDays > 0) {
    return { urgency: 'overdue', daysOverdue: diffDays };
  }
  if (diffDays === 0) {
    return { urgency: 'today', daysOverdue: 0 };
  }
  return { urgency: 'upcoming', daysOverdue: 0 };
}

export function getNextFollowUpForLead(
  lead: Lead,
  sentFollowUps: SentFollowUp[]
): FollowUpItem | null {
  const sequence = FOLLOW_UP_SEQUENCES[lead.stage];
  if (!sequence || sequence.length === 0) {
    return null;
  }

  const sentIndices = new Set(
    sentFollowUps
      .filter((s) => s.lead_id === lead.id && s.stage === lead.stage)
      .map((s) => s.sequence_index)
  );

  for (let i = 0; i < sequence.length; i++) {
    if (sentIndices.has(i)) continue;

    const stageEntered = new Date(lead.stage_entered_at);
    const dueDate = addDays(stageEntered, sequence[i].day);
    const message = formatMessage(sequence[i].template, lead.first_name);
    const { urgency, daysOverdue } = getUrgency(dueDate, new Date());

    return {
      lead,
      sequenceIndex: i,
      message,
      dueDate,
      urgency,
      daysOverdue,
    };
  }

  return null;
}

const URGENCY_ORDER: Record<FollowUpItem['urgency'], number> = {
  overdue: 0,
  today: 1,
  upcoming: 2,
};

export function buildFollowUpList(
  leads: Lead[],
  sentFollowUps: SentFollowUp[]
): FollowUpItem[] {
  const items: FollowUpItem[] = [];

  for (const lead of leads) {
    const item = getNextFollowUpForLead(lead, sentFollowUps);
    if (item) items.push(item);
  }

  return items.sort((a, b) => {
    const orderDiff = URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency];
    if (orderDiff !== 0) return orderDiff;

    if (a.urgency === 'overdue' && b.urgency === 'overdue') {
      return b.daysOverdue - a.daysOverdue;
    }

    return a.dueDate.getTime() - b.dueDate.getTime();
  });
}

export function urgencyColor(urgency: FollowUpItem['urgency']): string {
  if (urgency === 'overdue') return colors.filterOverdue;
  if (urgency === 'today') return colors.filterNow;
  return colors.filterUpcoming;
}

export function urgencyLabel(item: FollowUpItem): string {
  if (item.urgency === 'overdue') {
    const n = item.daysOverdue;
    return n === 1 ? '1 day overdue' : `${n} days overdue`;
  }
  if (item.urgency === 'today') {
    return 'Due now';
  }
  const today = startOfDay(new Date());
  const due = startOfDay(item.dueDate);
  const daysUntil = Math.round(
    (due.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysUntil === 1) return 'Due tomorrow';
  return `Due in ${daysUntil} days`;
}

export function getSentFollowUpsForLead(
  leadId: number,
  sentFollowUps: SentFollowUp[]
): SentFollowUp[] {
  return sentFollowUps
    .filter((s) => s.lead_id === leadId)
    .sort(
      (a, b) => new Date(b.sent_at).getTime() - new Date(a.sent_at).getTime()
    );
}

export function formatSentDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}
