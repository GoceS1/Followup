import { Lead } from './types';

function normalize(value: string): string {
  return value.toLowerCase().trim();
}

function digitsOnly(value: string): string {
  return value.replace(/\D/g, '');
}

export function leadMatchesSearch(lead: Lead, query: string): boolean {
  const q = normalize(query);
  if (!q) return true;

  const fullName = normalize(`${lead.first_name} ${lead.last_name}`);
  if (fullName.includes(q)) return true;
  if (normalize(lead.first_name).includes(q)) return true;
  if (normalize(lead.last_name).includes(q)) return true;
  if (normalize(lead.note).includes(q)) return true;
  if (normalize(lead.address).includes(q)) return true;
  if (lead.second_homeowner_name && normalize(lead.second_homeowner_name).includes(q)) {
    return true;
  }

  const queryDigits = digitsOnly(query);
  if (queryDigits.length > 0) {
    if (digitsOnly(lead.phone).includes(queryDigits)) return true;
    if (lead.second_phone && digitsOnly(lead.second_phone).includes(queryDigits)) {
      return true;
    }
    return false;
  }

  return false;
}
