import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  addLead as dbAddLead,
  getAllLeads,
  getAllSentFollowUps,
  initDatabase,
  markFollowUpSent,
  resetDemoData,
  updateLeadStage,
  updateLeadNote,
} from '../lib/database';
import { buildFollowUpList } from '../lib/followups';
import { FollowUpItem, Lead, SentFollowUp, Stage } from '../lib/types';

interface DataContextValue {
  leads: Lead[];
  sentFollowUps: SentFollowUp[];
  followUps: FollowUpItem[];
  loading: boolean;
  refresh: () => Promise<void>;
  addLead: (
    firstName: string,
    lastName: string,
    phone: string,
    note: string,
    stage?: Stage
  ) => Promise<void>;
  moveLead: (leadId: number, stage: Stage) => Promise<void>;
  updateLeadNote: (leadId: number, note: string) => Promise<void>;
  sendFollowUp: (
    item: FollowUpItem,
    messageText: string
  ) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sentFollowUps, setSentFollowUps] = useState<SentFollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [leadsData, sentData] = await Promise.all([
      getAllLeads(),
      getAllSentFollowUps(),
    ]);
    setLeads(leadsData);
    setSentFollowUps(sentData);
  }, []);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  const followUps = useMemo(
    () => buildFollowUpList(leads, sentFollowUps),
    [leads, sentFollowUps]
  );

  const addLead = useCallback(
    async (
      firstName: string,
      lastName: string,
      phone: string,
      note: string,
      stage: Stage = 'New Lead'
    ) => {
      await dbAddLead(firstName, lastName, phone, note, stage);
      await refresh();
    },
    [refresh]
  );

  const moveLead = useCallback(
    async (leadId: number, stage: Stage) => {
      await updateLeadStage(leadId, stage);
      await refresh();
    },
    [refresh]
  );

  const updateNote = useCallback(
    async (leadId: number, note: string) => {
      await updateLeadNote(leadId, note);
      await refresh();
    },
    [refresh]
  );

  const sendFollowUp = useCallback(
    async (item: FollowUpItem, messageText: string) => {
      await markFollowUpSent(
        item.lead.id,
        item.lead.stage,
        item.sequenceIndex,
        messageText
      );
      await refresh();
    },
    [refresh]
  );

  const resetDemo = useCallback(async () => {
    await resetDemoData();
    await refresh();
  }, [refresh]);

  const value = useMemo(
    () => ({
      leads,
      sentFollowUps,
      followUps,
      loading,
      refresh,
      addLead,
      moveLead,
      updateLeadNote: updateNote,
      sendFollowUp,
      resetDemoData: resetDemo,
    }),
    [leads, sentFollowUps, followUps, loading, refresh, addLead, moveLead, updateNote, sendFollowUp, resetDemo]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
