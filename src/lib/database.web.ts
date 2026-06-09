import {
  DEMO_LEADS,
  seedCreatedAt,
  seedSentMessage,
  seedStageEnteredAt,
} from './seed';
import { Lead, SentFollowUp, Stage } from './types';

const STORAGE_KEY = 'sales_tool_db';

interface DbState {
  leads: Lead[];
  sentFollowUps: SentFollowUp[];
  nextLeadId: number;
  nextSentId: number;
}

function emptyState(): DbState {
  return {
    leads: [],
    sentFollowUps: [],
    nextLeadId: 1,
    nextSentId: 1,
  };
}

function loadState(): DbState {
  if (typeof localStorage === 'undefined') return emptyState();
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return emptyState();
  try {
    return JSON.parse(raw) as DbState;
  } catch {
    return emptyState();
  }
}

function saveState(state: DbState): void {
  if (typeof localStorage === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function insertDemoLeads(state: DbState): DbState {
  const next = { ...state, leads: [...state.leads], sentFollowUps: [...state.sentFollowUps] };

  for (const lead of DEMO_LEADS) {
    const createdAt = seedCreatedAt(lead);
    const stageEnteredAt = seedStageEnteredAt(lead.stageEnteredDaysAgo);
    const leadId = next.nextLeadId++;

    next.leads.push({
      id: leadId,
      first_name: lead.firstName,
      last_name: lead.lastName,
      phone: lead.phone,
      note: lead.note,
      stage: lead.stage,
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
  }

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

export async function addLead(
  firstName: string,
  lastName: string,
  phone: string,
  note: string,
  stage: Stage = 'New Lead'
): Promise<Lead> {
  const state = loadState();
  const now = new Date().toISOString();
  const lead: Lead = {
    id: state.nextLeadId++,
    first_name: firstName.trim(),
    last_name: lastName.trim(),
    phone: phone.trim(),
    note: note.trim(),
    stage,
    created_at: now,
    stage_entered_at: now,
  };
  state.leads.push(lead);
  saveState(state);
  return lead;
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

export async function initDatabase(): Promise<void> {
  const state = loadState();
  if (state.leads.length > 0) return;
  saveState(insertDemoLeads(state));
}

export async function resetDemoData(): Promise<void> {
  saveState(insertDemoLeads(emptyState()));
}
