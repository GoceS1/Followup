import {
  DEMO_LEADS,
  SEED_VERSION,
  seedCreatedAt,
  seedDueDate,
  seedSentMessage,
  seedStageEnteredAt,
} from './seed';
import { Lead, NewLeadInput, ScheduledFollowUp, SentFollowUp, Stage, SCHEDULED_SENT_INDEX } from './types';
import { CURRENT_USER_ID } from './team';

const STORAGE_KEY = 'sales_tool_db';

interface DbState {
  seedVersion: number;
  leads: Lead[];
  sentFollowUps: SentFollowUp[];
  scheduledFollowUps: ScheduledFollowUp[];
  nextLeadId: number;
  nextSentId: number;
  nextScheduledId: number;
}

function emptyState(): DbState {
  return {
    seedVersion: SEED_VERSION,
    leads: [],
    sentFollowUps: [],
    scheduledFollowUps: [],
    nextLeadId: 1,
    nextSentId: 1,
    nextScheduledId: 1,
  };
}

function loadState(): DbState {
  if (typeof localStorage === 'undefined') return emptyState();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();
  try {
    const parsed = JSON.parse(raw) as Partial<DbState>;
    const state: DbState = {
      seedVersion: parsed.seedVersion ?? 0,
      leads: parsed.leads ?? [],
      sentFollowUps: parsed.sentFollowUps ?? [],
      scheduledFollowUps: parsed.scheduledFollowUps ?? [],
      nextLeadId: parsed.nextLeadId ?? 1,
      nextSentId: parsed.nextSentId ?? 1,
      nextScheduledId: parsed.nextScheduledId ?? 1,
    };
    if (state.seedVersion < SEED_VERSION) {
      const fresh = insertDemoLeads(emptyState());
      saveState(fresh);
      return fresh;
    }
    return state;
  } catch {
    return emptyState();
  }
}

function saveState(state: DbState): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function insertDemoLeads(state: DbState): DbState {
  const next = {
    ...emptyState(),
    leads: [...state.leads],
    sentFollowUps: [...state.sentFollowUps],
    scheduledFollowUps: [...state.scheduledFollowUps],
    nextLeadId: state.nextLeadId,
    nextSentId: state.nextSentId,
    nextScheduledId: state.nextScheduledId,
  };

  for (const lead of DEMO_LEADS) {
    const createdAt = seedCreatedAt(lead);
    const stageEnteredAt = seedStageEnteredAt(lead.stageEnteredDaysAgo);
    const leadId = next.nextLeadId++;

    next.leads.push({
      id: leadId,
      first_name: lead.firstName,
      last_name: lead.lastName,
      phone: lead.phone,
      second_homeowner_name: lead.secondHomeownerName ?? '',
      second_phone: lead.secondPhone ?? '',
      address: lead.address,
      note: lead.note,
      stage: lead.stage,
      assigned_to_id: lead.assignedToId ?? CURRENT_USER_ID,
      created_at: createdAt,
      stage_entered_at: stageEnteredAt,
    });

    for (const sent of lead.sent ?? []) {
      const sentAt = seedStageEnteredAt(sent.sentDaysAgo);
      const messageText = seedSentMessage(
        lead.stage,
        sent.sequenceIndex,
        lead.firstName
      );
      next.sentFollowUps.push({
        id: next.nextSentId++,
        lead_id: leadId,
        stage: lead.stage,
        sequence_index: sent.sequenceIndex,
        sent_at: sentAt,
        message_text: messageText,
      });
    }

    for (const scheduled of lead.scheduled ?? []) {
      next.scheduledFollowUps.push({
        id: next.nextScheduledId++,
        lead_id: leadId,
        message_text: scheduled.message,
        due_date: seedDueDate(scheduled.dueDaysFromNow),
        sent_at: null,
        created_at: createdAt,
      });
    }
  }

  next.seedVersion = SEED_VERSION;
  return next;
}

export async function getAllLeads(): Promise<Lead[]> {
  const state = loadState();
  return [...state.leads].sort(
    (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
  );
}

export async function getAllSentFollowUps(): Promise<SentFollowUp[]> {
  return loadState().sentFollowUps;
}

export async function getAllScheduledFollowUps(): Promise<ScheduledFollowUp[]> {
  const state = loadState();
  return [...state.scheduledFollowUps].sort(
    (a, b) => new Date(a.due_date).getTime() - new Date(b.due_date).getTime()
  );
}

export async function addLead(input: NewLeadInput): Promise<Lead> {
  const state = loadState();
  const now = new Date().toISOString();
  const lead: Lead = {
    id: state.nextLeadId++,
    first_name: input.firstName.trim(),
    last_name: input.lastName.trim(),
    phone: input.phone.trim(),
    second_homeowner_name: input.secondHomeownerName?.trim() ?? '',
    second_phone: input.secondPhone?.trim() ?? '',
    address: input.address.trim(),
    note: input.note.trim(),
    stage: input.stage ?? 'New Lead',
    assigned_to_id: CURRENT_USER_ID,
    created_at: now,
    stage_entered_at: now,
  };
  state.leads.push(lead);
  saveState(state);
  return lead;
}

export async function updateLeadAssignment(
  leadId: number,
  assignedToId: string
): Promise<void> {
  const state = loadState();
  state.leads = state.leads.map((lead) =>
    lead.id === leadId ? { ...lead, assigned_to_id: assignedToId } : lead
  );
  saveState(state);
}

export async function updateLeadStage(leadId: number, stage: Stage): Promise<void> {
  const state = loadState();
  const now = new Date().toISOString();
  state.leads = state.leads.map((lead) =>
    lead.id === leadId ? { ...lead, stage, stage_entered_at: now } : lead
  );
  saveState(state);
}

export async function updateLeadNote(leadId: number, note: string): Promise<void> {
  const state = loadState();
  state.leads = state.leads.map((lead) =>
    lead.id === leadId ? { ...lead, note: note.trim() } : lead
  );
  saveState(state);
}

export async function addScheduledFollowUp(
  leadId: number,
  messageText: string,
  dueDateISO: string
): Promise<ScheduledFollowUp> {
  const state = loadState();
  const now = new Date().toISOString();
  const scheduled: ScheduledFollowUp = {
    id: state.nextScheduledId++,
    lead_id: leadId,
    message_text: messageText.trim(),
    due_date: dueDateISO,
    sent_at: null,
    created_at: now,
  };
  state.scheduledFollowUps.push(scheduled);
  saveState(state);
  return scheduled;
}

export async function markFollowUpSent(
  leadId: number,
  stage: Stage,
  sequenceIndex: number,
  messageText: string
): Promise<void> {
  const state = loadState();
  state.sentFollowUps.push({
    id: state.nextSentId++,
    lead_id: leadId,
    stage,
    sequence_index: sequenceIndex,
    sent_at: new Date().toISOString(),
    message_text: messageText,
  });
  saveState(state);
}

export async function markScheduledFollowUpSent(
  scheduledId: number,
  leadId: number,
  stage: Stage,
  messageText: string
): Promise<void> {
  const state = loadState();
  const now = new Date().toISOString();
  state.scheduledFollowUps = state.scheduledFollowUps.map((s) =>
    s.id === scheduledId ? { ...s, sent_at: now } : s
  );
  state.sentFollowUps.push({
    id: state.nextSentId++,
    lead_id: leadId,
    stage,
    sequence_index: SCHEDULED_SENT_INDEX,
    sent_at: now,
    message_text: messageText,
  });
  saveState(state);
}

export async function initDatabase(): Promise<void> {
  const state = loadState();
  if (state.leads.length > 0) return;
  saveState(insertDemoLeads(state));
}

export async function resetDemoData(): Promise<void> {
  saveState(insertDemoLeads(emptyState()));
}
