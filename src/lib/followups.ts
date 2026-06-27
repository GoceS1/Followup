import { FOLLOW_UP_SEQUENCES, formatMessage } from './sequences';
import { colors } from './theme';
import {
  FollowUpItem,
  Lead,
  ScheduledFollowUp,
  SentFollowUp,
} from './types';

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

export function getUrgencyForDate(
  dueDate: Date,
  today: Date = new Date()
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

export function followUpItemKey(item: FollowUpItem): string {
  if (item.kind === 'scheduled') return `s-${item.scheduledId}`;
  return `q-${item.lead.id}-${item.sequenceIndex}`;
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
    const { urgency, daysOverdue } = getUrgencyForDate(dueDate);

    return {
      kind: 'sequence',
      lead,
      sequenceIndex: i,
      scheduledId: null,
      message,
      dueDate,
      urgency,
      daysOverdue,
    };
  }

  return null;
}

function scheduledToFollowUpItem(
  scheduled: ScheduledFollowUp,
  lead: Lead
): FollowUpItem {
  const dueDate = startOfDay(new Date(scheduled.due_date));
  const { urgency, daysOverdue } = getUrgencyForDate(dueDate);

  return {
    kind: 'scheduled',
    lead,
    sequenceIndex: null,
    scheduledId: scheduled.id,
    message: scheduled.message_text,
    dueDate,
    urgency,
    daysOverdue,
  };
}

const URGENCY_ORDER: Record<FollowUpItem['urgency'], number> = {
  overdue: 0,
  today: 1,
  upcoming: 2,
};

function compareFollowUpItems(a: FollowUpItem, b: FollowUpItem): number {
  const orderDiff = URGENCY_ORDER[a.urgency] - URGENCY_ORDER[b.urgency];
  if (orderDiff !== 0) return orderDiff;

  if (a.urgency === 'overdue' && b.urgency === 'overdue') {
    return b.daysOverdue - a.daysOverdue;
  }

  return a.dueDate.getTime() - b.dueDate.getTime();
}

export function buildFollowUpList(
  leads: Lead[],
  sentFollowUps: SentFollowUp[],
  scheduledFollowUps: ScheduledFollowUp[]
): FollowUpItem[] {
  const leadById = new Map(leads.map((l) => [l.id, l]));
  const items: FollowUpItem[] = [];

  for (const lead of leads) {
    const item = getNextFollowUpForLead(lead, sentFollowUps);
    if (item) items.push(item);
  }

  for (const scheduled of scheduledFollowUps) {
    if (scheduled.sent_at) continue;
    const lead = leadById.get(scheduled.lead_id);
    if (!lead) continue;
    items.push(scheduledToFollowUpItem(scheduled, lead));
  }

  return items.sort(compareFollowUpItems);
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

export function formatDueDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  });
}

export function dueDateISO(date: Date): string {
  return startOfDay(date).toISOString();
}

export function addDaysFromToday(days: number): Date {
  return addDays(startOfDay(new Date()), days);
}

export const SEND_DATE_PRESETS = [
  { key: 'tomorrow', label: 'Tomorrow', days: 1 },
  { key: 'week', label: 'One week', days: 7 },
  { key: 'two-weeks', label: 'Two weeks', days: 14 },
  { key: 'month', label: 'Month', days: 30 },
] as const;

export function dateFromPresetDays(days: number): Date {
  return addDaysFromToday(days);
}

export function isSameCalendarDay(a: Date, b: Date): boolean {
  return startOfDay(a).getTime() === startOfDay(b).getTime();
}

export function dateKey(date: Date): string {
  const d = startOfDay(date);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${month}-${day}`;
}

export function countFollowUpsByDate(
  items: FollowUpItem[]
): Map<string, number> {
  const map = new Map<string, number>();
  for (const item of items) {
    const key = dateKey(item.dueDate);
    map.set(key, (map.get(key) ?? 0) + 1);
  }
  return map;
}

export function followUpsOnDate(
  items: FollowUpItem[],
  date: Date
): FollowUpItem[] {
  return items.filter((item) => isSameCalendarDay(item.dueDate, date));
}

/** 0 = empty, 1–4 = increasing heat intensity relative to max count in view. */
export function heatLevel(count: number, maxCount: number): 0 | 1 | 2 | 3 | 4 {
  if (count <= 0 || maxCount <= 0) return 0;
  const ratio = count / maxCount;
  if (ratio <= 0.25) return 1;
  if (ratio <= 0.5) return 2;
  if (ratio <= 0.75) return 3;
  return 4;
}

export function startOfMonthDate(date: Date): Date {
  const d = new Date(date);
  d.setDate(1);
  d.setHours(0, 0, 0, 0);
  return d;
}

export function addMonthsDate(date: Date, months: number): Date {
  const d = new Date(date);
  d.setMonth(d.getMonth() + months);
  return startOfMonthDate(d);
}

export function buildMonthGrid(viewMonth: Date): (Date | null)[] {
  const first = startOfMonthDate(viewMonth);
  const startPad = first.getDay();
  const daysInMonth = new Date(
    first.getFullYear(),
    first.getMonth() + 1,
    0
  ).getDate();

  const cells: (Date | null)[] = [];
  for (let i = 0; i < startPad; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(first.getFullYear(), first.getMonth(), day));
  }
  return cells;
}

export function presetDaysForDate(date: Date): number | null {
  const today = startOfDay(new Date());
  const diff = Math.round((startOfDay(date).getTime() - today.getTime()) / 86400000);
  const match = SEND_DATE_PRESETS.find((p) => p.days === diff);
  return match ? match.days : null;
}

/** @deprecated Use SEND_DATE_PRESETS + calendar instead */
export function buildDateOptions(count = 21): { label: string; date: Date }[] {
  const options: { label: string; date: Date }[] = [];
  const today = startOfDay(new Date());

  for (let offset = 0; offset < count; offset++) {
    const date = addDays(today, offset);
    let label: string;
    if (offset === 0) label = 'Today';
    else if (offset === 1) label = 'Tomorrow';
    else {
      label = date.toLocaleDateString(undefined, {
        weekday: 'short',
        month: 'short',
        day: 'numeric',
      });
    }
    options.push({ label, date });
  }

  return options;
}
