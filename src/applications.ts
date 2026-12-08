export enum ApplicationStatus {
  QuoteStarted = 1,
  Submitted = 2,
  Issued = 3,
}

export enum ApplicationTerm {
  SixMonths = 6,
  TwelveMonths = 12,
  TwentyFourMonths = 24,
}

export const statusLabels: Record<ApplicationStatus, string> = {
  [ApplicationStatus.QuoteStarted]: 'Quote Started',
  [ApplicationStatus.Submitted]: 'Submitted',
  [ApplicationStatus.Issued]: 'Issued',
}

export const applicationStatuses = [
  ApplicationStatus.QuoteStarted,
  ApplicationStatus.Submitted,
  ApplicationStatus.Issued,
] as const;

export interface Application {
  readonly id: string;
  readonly date: string;
  readonly expiryDate: string | null;
  readonly owner: string | null;
  readonly phone: string | null;
  readonly product: string;
  readonly status: ApplicationStatus;
  readonly term: ApplicationTerm | null;
  readonly coverage: number | null;
  readonly premium: number | null;
  readonly policy: string | null;
  readonly underwritingStatus: string | null;
}

const dayInMilliseconds = 86_400_000;
const calendarDate = new Intl.DateTimeFormat('en-US', {
  month: '2-digit',
  day: '2-digit',
  year: 'numeric',
  timeZone: 'UTC',
});
const currency = new Intl.NumberFormat('en-US', {
  style: 'currency',
  currency: 'USD',
  maximumFractionDigits: 0,
});

export const emptyValue = '-';

export function formatDate(date: string): string {
  return calendarDate.format(new Date(date));
}

export function formatMoney(amount: number | null): string {
  return amount === null ? emptyValue : currency.format(amount);
}

export function expiryLabel(expiryDate: string | null, today: Date): string {
  if (!expiryDate) return emptyValue;

  // Compare calendar dates so daylight-saving changes do not affect the day count.
  const localToday = Date.UTC(today.getFullYear(), today.getMonth(), today.getDate());
  const remainingDays = (Date.parse(expiryDate) - localToday) / dayInMilliseconds;

  if (remainingDays < 0) return 'Expired';
  if (remainingDays === 0) return 'Today';
  return remainingDays === 1 ? '1 day' : `${remainingDays} days`;
}

export function matchesSearch(application: Application, query: string, expiry: string): boolean {
  const words = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  const fields = [
    application.id,
    application.date,
    formatDate(application.date),
    application.expiryDate,
    application.expiryDate && formatDate(application.expiryDate),
    expiry,
    application.owner,
    application.phone,
    application.phone?.replace(/\D/g, ''),
    application.product,
    statusLabels[application.status],
    application.term && `${application.term} months`,
    application.coverage,
    formatMoney(application.coverage),
    application.premium,
    formatMoney(application.premium),
    application.policy,
    application.underwritingStatus,
  ]
    .filter((value) => value !== null && value !== undefined)
    .map((value) => String(value).toLowerCase());

  return words.every((word) => fields.some((value) => value.includes(word)));
}
