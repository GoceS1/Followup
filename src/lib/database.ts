import * as SQLite from 'expo-sqlite';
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

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync('sales_tool.db');
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS leads (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        first_name TEXT NOT NULL,
        last_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        second_homeowner_name TEXT NOT NULL DEFAULT '',
        second_phone TEXT NOT NULL DEFAULT '',
        address TEXT NOT NULL DEFAULT '',
        note TEXT NOT NULL DEFAULT '',
        stage TEXT NOT NULL,
        assigned_to_id TEXT NOT NULL DEFAULT 'arial',
        created_at TEXT NOT NULL,
        stage_entered_at TEXT NOT NULL
      );
      CREATE TABLE IF NOT EXISTS sent_followups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER NOT NULL,
        stage TEXT NOT NULL,
        sequence_index INTEGER NOT NULL,
        sent_at TEXT NOT NULL,
        message_text TEXT NOT NULL,
        FOREIGN KEY (lead_id) REFERENCES leads(id)
      );
      CREATE TABLE IF NOT EXISTS scheduled_followups (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        lead_id INTEGER NOT NULL,
        message_text TEXT NOT NULL,
        due_date TEXT NOT NULL,
        sent_at TEXT,
        created_at TEXT NOT NULL,
        FOREIGN KEY (lead_id) REFERENCES leads(id)
      );
      CREATE TABLE IF NOT EXISTS app_meta (
        key TEXT PRIMARY KEY,
        value TEXT NOT NULL
      );
    `);
    await migrateDb(db);
  }
  return db;
}

async function migrateDb(database: SQLite.SQLiteDatabase): Promise<void> {
  const cols = await database.getAllAsync<{ name: string }>(
    'PRAGMA table_info(leads)'
  );
  const colNames = new Set(cols.map((c) => c.name));
  if (!colNames.has('note')) {
    await database.execAsync(
      `ALTER TABLE leads ADD COLUMN note TEXT NOT NULL DEFAULT '';`
    );
  }
  if (!colNames.has('second_homeowner_name')) {
    await database.execAsync(
      `ALTER TABLE leads ADD COLUMN second_homeowner_name TEXT NOT NULL DEFAULT '';`
    );
  }
  if (!colNames.has('second_phone')) {
    await database.execAsync(
      `ALTER TABLE leads ADD COLUMN second_phone TEXT NOT NULL DEFAULT '';`
    );
  }
  if (!colNames.has('address')) {
    await database.execAsync(
      `ALTER TABLE leads ADD COLUMN address TEXT NOT NULL DEFAULT '';`
    );
  }
  if (!colNames.has('assigned_to_id')) {
    await database.execAsync(
      `ALTER TABLE leads ADD COLUMN assigned_to_id TEXT NOT NULL DEFAULT 'arial';`
    );
  }

  const versionRow = await database.getFirstAsync<{ value: string }>(
    "SELECT value FROM app_meta WHERE key = 'seed_version'"
  );
  const currentVersion = versionRow ? Number(versionRow.value) : 0;
  if (currentVersion < SEED_VERSION) {
    await database.execAsync(
      'DELETE FROM scheduled_followups; DELETE FROM sent_followups; DELETE FROM leads;'
    );
    await insertDemoLeads(database);
    await database.runAsync(
      "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_version', ?)",
      String(SEED_VERSION)
    );
  }
}

function mapLead(row: Record<string, unknown>): Lead {
  return {
    id: row.id as number,
    first_name: row.first_name as string,
    last_name: row.last_name as string,
    phone: row.phone as string,
    second_homeowner_name: (row.second_homeowner_name as string) ?? '',
    second_phone: (row.second_phone as string) ?? '',
    address: (row.address as string) ?? '',
    note: (row.note as string) ?? '',
    stage: row.stage as Stage,
    assigned_to_id: (row.assigned_to_id as string) ?? CURRENT_USER_ID,
    created_at: row.created_at as string,
    stage_entered_at: row.stage_entered_at as string,
  };
}

function mapSent(row: Record<string, unknown>): SentFollowUp {
  return {
    id: row.id as number,
    lead_id: row.lead_id as number,
    stage: row.stage as Stage,
    sequence_index: row.sequence_index as number,
    sent_at: row.sent_at as string,
    message_text: row.message_text as string,
  };
}

function mapScheduled(row: Record<string, unknown>): ScheduledFollowUp {
  return {
    id: row.id as number,
    lead_id: row.lead_id as number,
    message_text: row.message_text as string,
    due_date: row.due_date as string,
    sent_at: (row.sent_at as string | null) ?? null,
    created_at: row.created_at as string,
  };
}

export async function getAllLeads(): Promise<Lead[]> {
  const database = await getDb();
  const rows = await database.getAllAsync('SELECT * FROM leads ORDER BY created_at DESC');
  return rows.map((row) => mapLead(row as Record<string, unknown>));
}

export async function getAllSentFollowUps(): Promise<SentFollowUp[]> {
  const database = await getDb();
  const rows = await database.getAllAsync('SELECT * FROM sent_followups');
  return rows.map((row) => mapSent(row as Record<string, unknown>));
}

export async function getAllScheduledFollowUps(): Promise<ScheduledFollowUp[]> {
  const database = await getDb();
  const rows = await database.getAllAsync(
    'SELECT * FROM scheduled_followups ORDER BY due_date ASC'
  );
  return rows.map((row) => mapScheduled(row as Record<string, unknown>));
}

export async function addLead(input: NewLeadInput): Promise<Lead> {
  const database = await getDb();
  const now = new Date().toISOString();
  const result = await database.runAsync(
    `INSERT INTO leads (
      first_name, last_name, phone, second_homeowner_name, second_phone,
      address, note, stage, assigned_to_id, created_at, stage_entered_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    input.firstName.trim(),
    input.lastName.trim(),
    input.phone.trim(),
    input.secondHomeownerName?.trim() ?? '',
    input.secondPhone?.trim() ?? '',
    input.address.trim(),
    input.note.trim(),
    input.stage ?? 'New Lead',
    CURRENT_USER_ID,
    now,
    now
  );
  const row = await database.getFirstAsync('SELECT * FROM leads WHERE id = ?', result.lastInsertRowId);
  return mapLead(row as Record<string, unknown>);
}

export async function updateLeadStage(leadId: number, stage: Stage): Promise<void> {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE leads SET stage = ?, stage_entered_at = ? WHERE id = ?',
    stage,
    now,
    leadId
  );
}

export async function updateLeadNote(leadId: number, note: string): Promise<void> {
  const database = await getDb();
  await database.runAsync('UPDATE leads SET note = ? WHERE id = ?', note.trim(), leadId);
}

export async function updateLeadAssignment(
  leadId: number,
  assignedToId: string
): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    'UPDATE leads SET assigned_to_id = ? WHERE id = ?',
    assignedToId,
    leadId
  );
}

export async function addScheduledFollowUp(
  leadId: number,
  messageText: string,
  dueDateISO: string
): Promise<ScheduledFollowUp> {
  const database = await getDb();
  const now = new Date().toISOString();
  const result = await database.runAsync(
    `INSERT INTO scheduled_followups (lead_id, message_text, due_date, sent_at, created_at)
     VALUES (?, ?, ?, NULL, ?)`,
    leadId,
    messageText.trim(),
    dueDateISO,
    now
  );
  const row = await database.getFirstAsync(
    'SELECT * FROM scheduled_followups WHERE id = ?',
    result.lastInsertRowId
  );
  return mapScheduled(row as Record<string, unknown>);
}

export async function markFollowUpSent(
  leadId: number,
  stage: Stage,
  sequenceIndex: number,
  messageText: string
): Promise<void> {
  const database = await getDb();
  await database.runAsync(
    `INSERT INTO sent_followups (lead_id, stage, sequence_index, sent_at, message_text)
     VALUES (?, ?, ?, ?, ?)`,
    leadId,
    stage,
    sequenceIndex,
    new Date().toISOString(),
    messageText
  );
}

export async function markScheduledFollowUpSent(
  scheduledId: number,
  leadId: number,
  stage: Stage,
  messageText: string
): Promise<void> {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    'UPDATE scheduled_followups SET sent_at = ? WHERE id = ?',
    now,
    scheduledId
  );
  await database.runAsync(
    `INSERT INTO sent_followups (lead_id, stage, sequence_index, sent_at, message_text)
     VALUES (?, ?, ?, ?, ?)`,
    leadId,
    stage,
    SCHEDULED_SENT_INDEX,
    now,
    messageText
  );
}

export async function initDatabase(): Promise<void> {
  const database = await getDb();
  await seedIfEmpty(database);
}

export async function resetDemoData(): Promise<void> {
  const database = await getDb();
  await database.execAsync(
    'DELETE FROM scheduled_followups; DELETE FROM sent_followups; DELETE FROM leads;'
  );
  await insertDemoLeads(database);
  await database.runAsync(
    "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_version', ?)",
    String(SEED_VERSION)
  );
}

async function seedIfEmpty(database: SQLite.SQLiteDatabase): Promise<void> {
  const row = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM leads'
  );
  if (row && row.count > 0) return;
  await insertDemoLeads(database);
  await database.runAsync(
    "INSERT OR REPLACE INTO app_meta (key, value) VALUES ('seed_version', ?)",
    String(SEED_VERSION)
  );
}

async function insertDemoLeads(database: SQLite.SQLiteDatabase): Promise<void> {
  for (const lead of DEMO_LEADS) {
    const createdAt = seedCreatedAt(lead);
    const stageEnteredAt = seedStageEnteredAt(lead.stageEnteredDaysAgo);
    const result = await database.runAsync(
      `INSERT INTO leads (
        first_name, last_name, phone, second_homeowner_name, second_phone,
        address, note, stage, assigned_to_id, created_at, stage_entered_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      lead.firstName,
      lead.lastName,
      lead.phone,
      lead.secondHomeownerName ?? '',
      lead.secondPhone ?? '',
      lead.address,
      lead.note,
      lead.stage,
      lead.assignedToId ?? CURRENT_USER_ID,
      createdAt,
      stageEnteredAt
    );
    const leadId = result.lastInsertRowId;

    for (const sent of lead.sent ?? []) {
      const sentAt = seedStageEnteredAt(sent.sentDaysAgo);
      const messageText = seedSentMessage(
        lead.stage,
        sent.sequenceIndex,
        lead.firstName
      );
      await database.runAsync(
        `INSERT INTO sent_followups (lead_id, stage, sequence_index, sent_at, message_text)
         VALUES (?, ?, ?, ?, ?)`,
        leadId,
        lead.stage,
        sent.sequenceIndex,
        sentAt,
        messageText
      );
    }

    for (const scheduled of lead.scheduled ?? []) {
      const dueDate = seedDueDate(scheduled.dueDaysFromNow);
      await database.runAsync(
        `INSERT INTO scheduled_followups (lead_id, message_text, due_date, sent_at, created_at)
         VALUES (?, ?, ?, NULL, ?)`,
        leadId,
        scheduled.message,
        dueDate,
        createdAt
      );
    }
  }
}
