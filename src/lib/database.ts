import * as SQLite from 'expo-sqlite';
import {
  DEMO_LEADS,
  seedCreatedAt,
  seedSentMessage,
  seedStageEnteredAt,
} from './seed';
import { Lead, SentFollowUp, Stage } from './types';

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
        note TEXT NOT NULL DEFAULT '',
        stage TEXT NOT NULL,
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
    `);
    await migrateDb(db);
  }
  return db;
}

async function migrateDb(database: SQLite.SQLiteDatabase): Promise<void> {
  const cols = await database.getAllAsync<{ name: string }>(
    'PRAGMA table_info(leads)'
  );
  if (!cols.some((c) => c.name === 'note')) {
    await database.execAsync(
      `ALTER TABLE leads ADD COLUMN note TEXT NOT NULL DEFAULT '';`
    );
  }
}

function mapLead(row: Record<string, unknown>): Lead {
  return {
    id: row.id as number,
    first_name: row.first_name as string,
    last_name: row.last_name as string,
    phone: row.phone as string,
    note: (row.note as string) ?? '',
    stage: row.stage as Stage,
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

export async function addLead(
  firstName: string,
  lastName: string,
  phone: string,
  note: string,
  stage: Stage = 'New Lead'
): Promise<Lead> {
  const database = await getDb();
  const now = new Date().toISOString();
  const result = await database.runAsync(
    `INSERT INTO leads (first_name, last_name, phone, note, stage, created_at, stage_entered_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    firstName.trim(),
    lastName.trim(),
    phone.trim(),
    note.trim(),
    stage,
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

export async function initDatabase(): Promise<void> {
  const database = await getDb();
  await seedIfEmpty(database);
}

export async function resetDemoData(): Promise<void> {
  const database = await getDb();
  await database.execAsync('DELETE FROM sent_followups; DELETE FROM leads;');
  await insertDemoLeads(database);
}

async function seedIfEmpty(database: SQLite.SQLiteDatabase): Promise<void> {
  const row = await database.getFirstAsync<{ count: number }>(
    'SELECT COUNT(*) as count FROM leads'
  );
  if (row && row.count > 0) return;
  await insertDemoLeads(database);
}

async function insertDemoLeads(database: SQLite.SQLiteDatabase): Promise<void> {
  for (const lead of DEMO_LEADS) {
    const createdAt = seedCreatedAt(lead);
    const stageEnteredAt = seedStageEnteredAt(lead.stageEnteredDaysAgo);
    const result = await database.runAsync(
      `INSERT INTO leads (first_name, last_name, phone, note, stage, created_at, stage_entered_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      lead.firstName,
      lead.lastName,
      lead.phone,
      lead.note,
      lead.stage,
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
  }
}
