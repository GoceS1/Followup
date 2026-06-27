export type TeamRole = 'admin' | 'setter' | 'closer' | 'project_manager';

export interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: TeamRole;
  initials: string;
}

export interface Organization {
  id: string;
  name: string;
}

export type TransferStatus = 'pending' | 'accepted' | 'declined';

export interface LeadTransfer {
  id: string;
  lead_id: number;
  from_user_id: string;
  to_user_id: string;
  status: TransferStatus;
  message: string;
  created_at: string;
}

export const DEMO_ORG: Organization = {
  id: 'plugpv',
  name: 'PlugPV',
};

export const CURRENT_USER_ID = 'arial';

export const DEMO_TEAM: TeamMember[] = [
  {
    id: 'arial',
    name: 'Arial',
    email: 'arial@plugpv.com',
    role: 'setter',
    initials: 'AR',
  },
  {
    id: 'marcus',
    name: 'Marcus Chen',
    email: 'marcus@plugpv.com',
    role: 'closer',
    initials: 'MC',
  },
  {
    id: 'jamie',
    name: 'Jamie Ortiz',
    email: 'jamie@plugpv.com',
    role: 'project_manager',
    initials: 'JO',
  },
  {
    id: 'sofia',
    name: 'Sofia Rivera',
    email: 'sofia@plugpv.com',
    role: 'setter',
    initials: 'SR',
  },
];

export const ROLE_LABELS: Record<TeamRole, string> = {
  admin: 'Admin',
  setter: 'Setter',
  closer: 'Closer',
  project_manager: 'Project Manager',
};

export function getTeamMember(id: string | null | undefined): TeamMember | null {
  if (!id) return null;
  return DEMO_TEAM.find((m) => m.id === id) ?? null;
}

export function getCurrentUser(): TeamMember {
  return DEMO_TEAM.find((m) => m.id === CURRENT_USER_ID)!;
}

export const SEED_TRANSFERS: LeadTransfer[] = [
  {
    id: 't1',
    lead_id: 4,
    from_user_id: 'sofia',
    to_user_id: CURRENT_USER_ID,
    status: 'pending',
    message:
      'Qualified — homeowner wants numbers before spouse is back Friday. Ready for you to take demo scheduling.',
    created_at: new Date().toISOString(),
  },
];
