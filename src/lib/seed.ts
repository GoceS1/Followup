import { FOLLOW_UP_SEQUENCES, formatMessage } from './sequences';
import { Stage } from './types';

export type SeedSent = {
  sequenceIndex: number;
  sentDaysAgo: number;
};

export type SeedLead = {
  firstName: string;
  lastName: string;
  phone: string;
  note: string;
  stage: Stage;
  stageEnteredDaysAgo: number;
  createdDaysAgo?: number;
  sent?: SeedSent[];
};

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
}

export function seedStageEnteredAt(daysAgo: number): string {
  return daysAgoISO(daysAgo);
}

export function seedCreatedAt(lead: SeedLead): string {
  return daysAgoISO(lead.createdDaysAgo ?? lead.stageEnteredDaysAgo);
}

export function seedSentMessage(
  stage: Stage,
  sequenceIndex: number,
  firstName: string
): string {
  const sequence = FOLLOW_UP_SEQUENCES[stage];
  const template = sequence?.[sequenceIndex]?.template ?? '';
  return formatMessage(template, firstName);
}

export const DEMO_LEADS: SeedLead[] = [
  // New Lead
  {
    firstName: 'Sarah',
    lastName: 'Chen',
    phone: '(737) 555-0198',
    note: 'Door knock — high bill, wants callback after 5pm.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'Michael',
    lastName: 'Park',
    phone: '(512) 555-0231',
    note: 'Referral from neighbor on Oak St. Roof faces south.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 4,
    sent: [],
  },
  {
    firstName: 'Elena',
    lastName: 'Vasquez',
    phone: '(210) 555-0314',
    note: 'Met at home show. Asked about battery backup.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 2,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 2 }],
  },
  {
    firstName: 'Tyler',
    lastName: 'Brooks',
    phone: '(469) 555-0442',
    note: 'Canvass lead — spouse travels, prefers text first.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 1,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 1 }],
  },
  {
    firstName: 'Nina',
    lastName: 'Patel',
    phone: '(713) 555-0528',
    note: 'HOA approval needed before install. Send docs.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 6,
    sent: [
      { sequenceIndex: 0, sentDaysAgo: 6 },
      { sequenceIndex: 1, sentDaysAgo: 4 },
    ],
  },
  // Demo Scheduled
  {
    firstName: 'Marcus',
    lastName: 'Reed',
    phone: '(512) 555-0142',
    note: 'Demo Thu 2pm. Two-story, shade from oak on west roof.',
    stage: 'Demo Scheduled',
    stageEnteredDaysAgo: 2,
    sent: [],
  },
  {
    firstName: 'Diane',
    lastName: 'Foster',
    phone: '(512) 555-0619',
    note: 'Zoom demo scheduled — send proposal PDF beforehand.',
    stage: 'Demo Scheduled',
    stageEnteredDaysAgo: 1,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 1 }],
  },
  {
    firstName: 'Ryan',
    lastName: "O'Brien",
    phone: '(737) 555-0733',
    note: 'In-person demo today. Wants monthly payment estimate.',
    stage: 'Demo Scheduled',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'Keisha',
    lastName: 'Washington',
    phone: '(210) 555-0847',
    note: 'Rescheduled once — confirm address gate code 4421.',
    stage: 'Demo Scheduled',
    stageEnteredDaysAgo: 3,
    sent: [
      { sequenceIndex: 0, sentDaysAgo: 3 },
      { sequenceIndex: 1, sentDaysAgo: 2 },
    ],
  },
  // Demo Done
  {
    firstName: 'James',
    lastName: 'Wilson',
    phone: '(512) 555-0912',
    note: 'Liked savings numbers. Comparing one other quote.',
    stage: 'Demo Done',
    stageEnteredDaysAgo: 3,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 3 }],
  },
  {
    firstName: 'Lisa',
    lastName: 'Nguyen',
    phone: '(737) 555-1024',
    note: 'Demo went well — follow up on tax credit details.',
    stage: 'Demo Done',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'Carlos',
    lastName: 'Mendez',
    phone: '(469) 555-1136',
    note: 'Needs spouse sign-off. Send summary email tonight.',
    stage: 'Demo Done',
    stageEnteredDaysAgo: 5,
    sent: [
      { sequenceIndex: 0, sentDaysAgo: 5 },
      { sequenceIndex: 1, sentDaysAgo: 3 },
    ],
  },
  // Credit Check
  {
    firstName: 'Amanda',
    lastName: 'Hughes',
    phone: '(713) 555-1248',
    note: 'Submitted app. Expecting results by Friday.',
    stage: 'Credit Check',
    stageEnteredDaysAgo: 4,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 4 }],
  },
  {
    firstName: 'Robert',
    lastName: 'Kim',
    phone: '(512) 555-1350',
    note: 'Credit pull authorized. Prefers 20-year loan term.',
    stage: 'Credit Check',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  // Credit Fail
  {
    firstName: 'James',
    lastName: 'Torres',
    phone: '(210) 555-0167',
    note: 'Credit declined — discuss cash / PPA options.',
    stage: 'Credit Fail',
    stageEnteredDaysAgo: 5,
    sent: [],
  },
  {
    firstName: 'Patricia',
    lastName: 'Moore',
    phone: '(737) 555-1462',
    note: 'Co-signer may be available. Call back Monday.',
    stage: 'Credit Fail',
    stageEnteredDaysAgo: 3,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 3 }],
  },
  // Sale Closed — no follow-ups
  {
    firstName: 'David',
    lastName: 'Walsh',
    phone: '(512) 555-1574',
    note: 'Signed 18-panel system. Install scheduled next month.',
    stage: 'Sale Closed',
    stageEnteredDaysAgo: 10,
    createdDaysAgo: 45,
  },
  {
    firstName: 'Monica',
    lastName: 'Rivera',
    phone: '(469) 555-1686',
    note: 'Closed with battery add-on. Referred her sister.',
    stage: 'Sale Closed',
    stageEnteredDaysAgo: 2,
    createdDaysAgo: 20,
  },
  {
    firstName: 'Greg',
    lastName: 'Sanders',
    phone: '(713) 555-1798',
    note: 'Full roof replacement bundled with solar.',
    stage: 'Sale Closed',
    stageEnteredDaysAgo: 30,
    createdDaysAgo: 60,
  },
  // Reschedule
  {
    firstName: 'Hannah',
    lastName: 'Lee',
    phone: '(512) 555-1810',
    note: 'Out of town until the 15th — text to reschedule.',
    stage: 'Reschedule',
    stageEnteredDaysAgo: 3,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 3 }],
  },
  {
    firstName: 'Brandon',
    lastName: 'Scott',
    phone: '(737) 555-1922',
    note: 'Missed demo — works nights, try mornings only.',
    stage: 'Reschedule',
    stageEnteredDaysAgo: 1,
    sent: [],
  },
  {
    firstName: 'Olivia',
    lastName: 'Grant',
    phone: '(210) 555-2034',
    note: 'Asked to push demo to next week. Flexible on time.',
    stage: 'Reschedule',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
];
