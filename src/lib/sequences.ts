import { REP_NAME, SequenceStep, Stage } from './types';

function msg(body: string): string {
  return body.replace('[Rep Name]', REP_NAME);
}

export const FOLLOW_UP_SEQUENCES: Partial<Record<Stage, SequenceStep[]>> = {
  'New Lead': [
    {
      day: 0,
      template: msg(
        'Hey [Name], great meeting you today! Thanks for taking the time to chat. Let me know if any questions come up. – [Rep Name]'
      ),
    },
    {
      day: 2,
      template: msg(
        'Hey [Name], just checking in — any thoughts on what we discussed? Happy to help whenever. – [Rep Name]'
      ),
    },
    {
      day: 5,
      template: msg(
        'Hey [Name], wanted to reach out once more. Still here if you want to talk solar. – [Rep Name]'
      ),
    },
  ],
  'Demo Scheduled': [
    {
      day: 0,
      template: msg(
        'Hey [Name], just confirming our demo tomorrow! Let me know if anything changes. – [Rep Name]'
      ),
    },
    {
      day: 1,
      template: msg(
        'Hey [Name], just a quick reminder about our chat today. Looking forward to it!'
      ),
    },
    {
      day: 3,
      template: msg(
        'Hey [Name], great meeting you! Wanted to follow up — any questions about what we covered?'
      ),
    },
  ],
  'Demo Done': [
    {
      day: 0,
      template: msg(
        "Hey [Name], thanks again for your time today. I'll send over the details we discussed. – [Rep Name]"
      ),
    },
    {
      day: 2,
      template: msg(
        'Hey [Name], just checking in — did you get a chance to look things over? Happy to answer questions. – [Rep Name]'
      ),
    },
    {
      day: 5,
      template: msg(
        "Hey [Name], wanted to follow up on next steps. Let me know when you're ready to chat. – [Rep Name]"
      ),
    },
  ],
  'Credit Check': [
    {
      day: 0,
      template: msg(
        "Hey [Name], we're running your credit check now — I'll keep you posted on timing. – [Rep Name]"
      ),
    },
    {
      day: 3,
      template: msg(
        'Hey [Name], quick update on your application. Any questions in the meantime, just text me. – [Rep Name]'
      ),
    },
  ],
  'Credit Fail': [
    {
      day: 0,
      template: msg(
        'Hey [Name], no worries on the credit side — there are other options we can explore. Mind if I give you a call?'
      ),
    },
    {
      day: 3,
      template: msg(
        "Hey [Name], just checking in. Still happy to help find a path forward if you're interested."
      ),
    },
  ],
  Reschedule: [
    {
      day: 0,
      template: msg(
        'Hey [Name], totally understand! When works better for you? Happy to find a time that fits.'
      ),
    },
    {
      day: 2,
      template: msg(
        'Hey [Name], just following up — did you want to find a new time to connect?'
      ),
    },
  ],
};

export function formatMessage(template: string, firstName: string): string {
  return template.replace(/\[Name\]/g, firstName);
}
