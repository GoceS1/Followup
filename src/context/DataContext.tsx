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
  addScheduledFollowUp as dbAddScheduledFollowUp,
  getAllLeads,
  getAllScheduledFollowUps,
  getAllSentFollowUps,
  initDatabase,
  markFollowUpSent,
  markScheduledFollowUpSent,
  resetDemoData,
  updateLeadStage,
  updateLeadNote,
} from '../lib/database';
import { buildFollowUpList } from '../lib/followups';
import { FollowUpItem, Lead, NewLeadInput, ScheduledFollowUp, SentFollowUp, Stage } from '../lib/types';

interface DataContextValue {
  leads: Lead[];
  sentFollowUps: SentFollowUp[];
  scheduledFollowUps: ScheduledFollowUp[];
  followUps: FollowUpItem[];
  loading: boolean;
  refresh: () => Promise<void>;
  addLead: (input: NewLeadInput) => Promise<Lead>;
  addScheduledFollowUp: (
    leadId: number,
    messageText: string,
    dueDateISO: string
  ) => Promise<void>;
  moveLead: (leadId: number, stage: Stage) => Promise<void>;
  updateLeadNote: (leadId: number, note: string) => Promise<void>;
  sendFollowUp: (item: FollowUpItem, messageText: string) => Promise<void>;
  resetDemoData: () => Promise<void>;
}

const DataContext = createContext<DataContextValue | null>(null);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [sentFollowUps, setSentFollowUps] = useState<SentFollowUp[]>([]);
  const [scheduledFollowUps, setScheduledFollowUps] = useState<ScheduledFollowUp[]>([]);
  const [loading, setLoading] = useState(true);

  const refresh = useCallback(async () => {
    const [leadsData, sentData, scheduledData] = await Promise.all([
      getAllLeads(),
      getAllSentFollowUps(),
      getAllScheduledFollowUps(),
    ]);
    setLeads(leadsData);
    setSentFollowUps(sentData);
    setScheduledFollowUps(scheduledData);
  }, []);

  useEffect(() => {
    (async () => {
      await initDatabase();
      await refresh();
      setLoading(false);
    })();
  }, [refresh]);

  const followUps = useMemo(
    () => buildFollowUpList(leads, sentFollowUps, scheduledFollowUps),
    [leads, sentFollowUps, scheduledFollowUps]
  );

  const addLead = useCallback(
    async (input: NewLeadInput) => {
      const lead = await dbAddLead(input);
      await refresh();
      return lead;
    },
    [refresh]
  );

  const addScheduledFollowUp = useCallback(
    async (leadId: number, messageText: string, dueDateISO: string) => {
      await dbAddScheduledFollowUp(leadId, messageText, dueDateISO);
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
      if (item.kind === 'scheduled' && item.scheduledId != null) {
        await markScheduledFollowUpSent(
          item.scheduledId,
          item.lead.id,
          item.lead.stage,
          messageText
        );
      } else if (item.sequenceIndex != null) {
        await markFollowUpSent(
          item.lead.id,
          item.lead.stage,
          item.sequenceIndex,
          messageText
        );
      }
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
      scheduledFollowUps,
      followUps,
      loading,
      refresh,
      addLead,
      addScheduledFollowUp,
      moveLead,
      updateLeadNote: updateNote,
      sendFollowUp,
      resetDemoData: resetDemo,
    }),
    [
      leads,
      sentFollowUps,
      scheduledFollowUps,
      followUps,
      loading,
      refresh,
      addLead,
      addScheduledFollowUp,
      moveLead,
      updateNote,
      sendFollowUp,
      resetDemo,
    ]
  );

  return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
}

export function useData() {
  const ctx = useContext(DataContext);
  if (!ctx) throw new Error('useData must be used within DataProvider');
  return ctx;
}
