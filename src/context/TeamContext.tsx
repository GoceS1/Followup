import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  CURRENT_USER_ID,
  DEMO_ORG,
  DEMO_TEAM,
  LeadTransfer,
  Organization,
  SEED_TRANSFERS,
  TeamMember,
  getCurrentUser,
} from '../lib/team';
import { updateLeadAssignment } from '../lib/database';

const STORAGE_KEY = 'sales_tool_team';
const TEAM_SEED_VERSION = 1;

interface TeamPersisted {
  seedVersion: number;
  transfers: LeadTransfer[];
}

function loadTransfers(): LeadTransfer[] {
  if (typeof localStorage === 'undefined') return [...SEED_TRANSFERS];
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [...SEED_TRANSFERS];
    const parsed = JSON.parse(raw) as TeamPersisted;
    if (parsed.seedVersion < TEAM_SEED_VERSION) return [...SEED_TRANSFERS];
    return parsed.transfers ?? [];
  } catch {
    return [...SEED_TRANSFERS];
  }
}

function saveTransfers(transfers: LeadTransfer[]): void {
  if (typeof localStorage === 'undefined') return;
  const payload: TeamPersisted = { seedVersion: TEAM_SEED_VERSION, transfers };
  localStorage.setItem(STORAGE_KEY, JSON.stringify(payload));
}

interface TeamContextValue {
  org: Organization;
  team: TeamMember[];
  currentUser: TeamMember;
  transfers: LeadTransfer[];
  incomingTransfers: LeadTransfer[];
  pendingCount: number;
  transferLead: (
    leadId: number,
    toUserId: string,
    message: string
  ) => Promise<void>;
  acceptTransfer: (transferId: string) => Promise<void>;
  declineTransfer: (transferId: string) => Promise<void>;
  assignLead: (leadId: number, toUserId: string) => Promise<void>;
}

const TeamContext = createContext<TeamContextValue | null>(null);

export function TeamProvider({ children }: { children: React.ReactNode }) {
  const [transfers, setTransfers] = useState<LeadTransfer[]>(loadTransfers);

  useEffect(() => {
    saveTransfers(transfers);
  }, [transfers]);

  const currentUser = getCurrentUser();

  const incomingTransfers = useMemo(
    () =>
      transfers.filter(
        (t) => t.to_user_id === CURRENT_USER_ID && t.status === 'pending'
      ),
    [transfers]
  );

  const pendingCount = incomingTransfers.length;

  const transferLead = useCallback(
    async (leadId: number, toUserId: string, message: string) => {
      if (toUserId === CURRENT_USER_ID) {
        await updateLeadAssignment(leadId, toUserId);
        return;
      }
      const transfer: LeadTransfer = {
        id: `t${Date.now()}`,
        lead_id: leadId,
        from_user_id: CURRENT_USER_ID,
        to_user_id: toUserId,
        status: 'pending',
        message: message.trim(),
        created_at: new Date().toISOString(),
      };
      setTransfers((prev) => [...prev, transfer]);
    },
    []
  );

  const acceptTransfer = useCallback(async (transferId: string) => {
    const transfer = transfers.find((t) => t.id === transferId);
    if (!transfer || transfer.status !== 'pending') return;
    await updateLeadAssignment(transfer.lead_id, transfer.to_user_id);
    setTransfers((prev) =>
      prev.map((t) =>
        t.id === transferId ? { ...t, status: 'accepted' as const } : t
      )
    );
  }, [transfers]);

  const declineTransfer = useCallback(async (transferId: string) => {
    setTransfers((prev) =>
      prev.map((t) =>
        t.id === transferId ? { ...t, status: 'declined' as const } : t
      )
    );
  }, []);

  const assignLead = useCallback(async (leadId: number, toUserId: string) => {
    await updateLeadAssignment(leadId, toUserId);
  }, []);

  const value = useMemo(
    () => ({
      org: DEMO_ORG,
      team: DEMO_TEAM,
      currentUser,
      transfers,
      incomingTransfers,
      pendingCount,
      transferLead,
      acceptTransfer,
      declineTransfer,
      assignLead,
    }),
    [
      currentUser,
      transfers,
      incomingTransfers,
      pendingCount,
      transferLead,
      acceptTransfer,
      declineTransfer,
      assignLead,
    ]
  );

  return <TeamContext.Provider value={value}>{children}</TeamContext.Provider>;
}

export function useTeam() {
  const ctx = useContext(TeamContext);
  if (!ctx) throw new Error('useTeam must be used within TeamProvider');
  return ctx;
}
