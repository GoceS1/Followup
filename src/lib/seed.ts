import { FOLLOW_UP_SEQUENCES, formatMessage } from './sequences';
import { Stage } from './types';

export const SEED_VERSION = 4;

export type SeedSent = {
  sequenceIndex: number;
  sentDaysAgo: number;
};

export type SeedScheduled = {
  message: string;
  dueDaysFromNow: number;
};

export type SeedLead = {
  firstName: string;
  lastName: string;
  phone: string;
  secondHomeownerName?: string;
  secondPhone?: string;
  address: string;
  note: string;
  stage: Stage;
  stageEnteredDaysAgo: number;
  createdDaysAgo?: number;
  assignedToId?: string;
  sent?: SeedSent[];
  scheduled?: SeedScheduled[];
};

function daysAgoISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(10, 0, 0, 0);
  return d.toISOString();
}

function daysFromNowISO(days: number): string {
  const d = new Date();
  d.setDate(d.getDate() + days);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

export function seedStageEnteredAt(daysAgo: number): string {
  return daysAgoISO(daysAgo);
}

export function seedCreatedAt(lead: SeedLead): string {
  return daysAgoISO(lead.createdDaysAgo ?? lead.stageEnteredDaysAgo);
}

export function seedDueDate(dueDaysFromNow: number): string {
  return daysFromNowISO(dueDaysFromNow);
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

/** Demo data tuned for today — mix of overdue, due now, upcoming, and manual scheduled. */
export const DEMO_LEADS: SeedLead[] = [
  {
    firstName: 'Jordan',
    lastName: 'Reyes',
    phone: '(512) 555-0142',
    address: '1842 Oak Crest Dr, Austin, TX 78745',
    note: 'Knocked today — bill ~$340/mo. Wife home after 6. Text first.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'Michelle',
    lastName: 'Tran',
    phone: '(737) 555-0198',
    secondHomeownerName: 'David Tran',
    secondPhone: '(737) 555-0199',
    address: '9021 Mesa Ridge Ln, Austin, TX 78749',
    note: 'Interested but said “text me next week.” Scheduled follow-up set.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 1,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 1 }],
    scheduled: [
      {
        message:
          'Hey Michelle, checking in like we talked — still good to chat about solar this week? – Arial',
        dueDaysFromNow: 6,
      },
    ],
  },
  {
    firstName: 'Devon',
    lastName: 'Hart',
    phone: '(469) 555-0231',
    address: '5510 Brodie Ln #204, Austin, TX 78745',
    note: 'Missed first touch — day-2 sequence is overdue.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 4,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 4 }],
  },
  {
    firstName: 'Priya',
    lastName: 'Shah',
    phone: '(713) 555-0314',
    secondHomeownerName: 'Raj Shah',
    secondPhone: '(713) 555-0315',
    address: '3308 Deer Creek Path, Round Rock, TX 78681',
    note: 'Home show lead. Wants numbers before spouse gets back Friday.',
    stage: 'New Lead',
    stageEnteredDaysAgo: 2,
    assignedToId: 'sofia',
    sent: [{ sequenceIndex: 0, sentDaysAgo: 2 }],
    scheduled: [
      {
        message:
          'Hey Priya, hope the week’s going well — ready to walk through savings when you are. – Arial',
        dueDaysFromNow: 0,
      },
    ],
  },
  {
    firstName: 'Marcus',
    lastName: 'Reed',
    phone: '(512) 555-0442',
    address: '7712 Scenic Brook Dr, Austin, TX 78736',
    note: 'Demo tomorrow 2pm. Confirm gate code 8821.',
    stage: 'Demo Scheduled',
    stageEnteredDaysAgo: 1,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 1 }],
  },
  {
    firstName: 'Keisha',
    lastName: 'Washington',
    phone: '(210) 555-0528',
    address: '12004 Tech Ridge Blvd, Austin, TX 78753',
    note: 'Demo was today — send recap tonight if no reply.',
    stage: 'Demo Scheduled',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'James',
    lastName: 'Wilson',
    phone: '(512) 555-0619',
    secondHomeownerName: 'Sarah Wilson',
    secondPhone: '(512) 555-0620',
    address: '4401 Spicewood Springs Rd, Austin, TX 78759',
    note: 'Demo done Monday. Comparing one other quote — follow up Wed.',
    stage: 'Demo Done',
    stageEnteredDaysAgo: 2,
    assignedToId: 'marcus',
    sent: [{ sequenceIndex: 0, sentDaysAgo: 2 }],
    scheduled: [
      {
        message:
          'Hey James, any questions after looking over the proposal? Happy to hop on a quick call. – Arial',
        dueDaysFromNow: 1,
      },
    ],
  },
  {
    firstName: 'Lisa',
    lastName: 'Nguyen',
    phone: '(737) 555-0733',
    address: '2100 Burton Dr, Austin, TX 78741',
    note: 'Loved savings slide. Day-0 follow-up due now.',
    stage: 'Demo Done',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'Carlos',
    lastName: 'Mendez',
    phone: '(469) 555-0847',
    secondHomeownerName: 'Maria Mendez',
    secondPhone: '(469) 555-0848',
    address: '8901 N Lamar Blvd, Austin, TX 78753',
    note: 'Needs co-signer — manual reminder overdue from last week.',
    stage: 'Demo Done',
    stageEnteredDaysAgo: 8,
    sent: [
      { sequenceIndex: 0, sentDaysAgo: 8 },
      { sequenceIndex: 1, sentDaysAgo: 6 },
    ],
    scheduled: [
      {
        message:
          'Hey Carlos, circling back on next steps — did you get a chance to talk with your co-signer? – Arial',
        dueDaysFromNow: -3,
      },
    ],
  },
  {
    firstName: 'Amanda',
    lastName: 'Hughes',
    phone: '(713) 555-0912',
    address: '1520 Alaskan Way, Cedar Park, TX 78613',
    note: 'Credit check submitted — waiting on lender.',
    stage: 'Credit Check',
    stageEnteredDaysAgo: 3,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 3 }],
  },
  {
    firstName: 'Robert',
    lastName: 'Kim',
    phone: '(512) 555-1024',
    address: '6800 West Gate Blvd, Austin, TX 78745',
    note: 'Credit pull authorized today.',
    stage: 'Credit Check',
    stageEnteredDaysAgo: 0,
    sent: [],
  },
  {
    firstName: 'Patricia',
    lastName: 'Moore',
    phone: '(737) 555-1136',
    secondHomeownerName: 'Tom Moore',
    secondPhone: '(737) 555-1137',
    address: '903 E 38th 1/2 St, Austin, TX 78705',
    note: 'Credit fail — co-signer might work. Callback overdue.',
    stage: 'Credit Fail',
    stageEnteredDaysAgo: 5,
    sent: [],
    scheduled: [
      {
        message:
          'Hey Patricia, wanted to follow up on alternate financing options whenever you have a minute. – Arial',
        dueDaysFromNow: -2,
      },
    ],
  },
  {
    firstName: 'Hannah',
    lastName: 'Lee',
    phone: '(512) 555-1248',
    address: '2201 Far West Blvd, Austin, TX 78731',
    note: 'Out of town — asked to text when she’s back (tomorrow).',
    stage: 'Reschedule',
    stageEnteredDaysAgo: 2,
    sent: [{ sequenceIndex: 0, sentDaysAgo: 2 }],
    scheduled: [
      {
        message:
          'Hey Hannah, welcome back — want to lock in a new demo time this week? – Arial',
        dueDaysFromNow: 1,
      },
    ],
  },
  {
    firstName: 'David',
    lastName: 'Walsh',
    phone: '(512) 555-1350',
    address: '11804 Bell Avenue, Austin, TX 78759',
    note: 'Closed last week — install scheduled.',
    stage: 'Sale Closed',
    stageEnteredDaysAgo: 7,
    createdDaysAgo: 28,
  },
  {
    firstName: 'Monica',
    lastName: 'Rivera',
    phone: '(469) 555-1462',
    secondHomeownerName: 'Luis Rivera',
    secondPhone: '(469) 555-1463',
    address: '9600 Escarpment Blvd, Austin, TX 78749',
    note: 'Closed with battery add-on.',
    stage: 'Sale Closed',
    stageEnteredDaysAgo: 3,
    createdDaysAgo: 18,
  },
];
