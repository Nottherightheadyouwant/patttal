import { BUSINESS, type ServiceWindow } from '../content';

export type CafeMood = 'morning' | 'evening';

export interface CafeStatus {
  isOpen: boolean;
  pillText: string;
  nextWindowText: string;
  mood: CafeMood;
  istTimeFormatted: string;
}

export function formatHourMinute12h(hour24: number, minute: number): string {
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 === 0 ? 12 : hour24 % 12;
  const minStr = String(minute).padStart(2, '0');
  return `${hour12}:${minStr} ${period}`;
}

/**
 * Extracts wall-clock hour, minute, and formatted time in Asia/Kolkata
 * without relying on the visitor's local timezone.
 */
function getKolkataTimeParts(now: Date): {
  hour: number;
  minute: number;
  formatted: string;
} {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: BUSINESS.timezone,
    hour12: false,
    hour: '2-digit',
    minute: '2-digit',
  }).formatToParts(now);

  const hourRaw = Number(parts.find((p) => p.type === 'hour')?.value ?? '0');
  const hour = hourRaw === 24 ? 0 : hourRaw;
  const minute = Number(parts.find((p) => p.type === 'minute')?.value ?? '0');

  const formatted = new Intl.DateTimeFormat('en-IN', {
    timeZone: BUSINESS.timezone,
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(now);

  return { hour, minute, formatted };
}

/**
 * Computes live open/closed status and ambient lighting mood in Asia/Kolkata
 * using dynamic service windows from cafeStore (defaulting to BUSINESS.serviceWindows).
 */
export function getCafeStatus(
  now: Date = new Date(),
  windows: ServiceWindow[] = BUSINESS.serviceWindows
): CafeStatus {
  const { hour, minute, formatted } = getKolkataTimeParts(now);
  const totalMinutes = hour * 60 + minute;
  const mood: CafeMood = hour >= 16 || hour < 5 ? 'evening' : 'morning';

  const sorted = [...windows].sort(
    (a, b) => a.openHour * 60 + a.openMinute - (b.openHour * 60 + b.openMinute)
  );

  for (const win of sorted) {
    const start = win.openHour * 60 + win.openMinute;
    const end = win.closeHour * 60 + win.closeMinute;
    if (totalMinutes >= start && totalMinutes < end) {
      const closeLabel = formatHourMinute12h(win.closeHour, win.closeMinute);
      return {
        isOpen: true,
        pillText: `Open now, closes ${closeLabel}`,
        nextWindowText: `${win.label} · ${win.display} IST`,
        mood,
        istTimeFormatted: formatted,
      };
    }
  }

  const upcoming = sorted.find(
    (win) => win.openHour * 60 + win.openMinute > totalMinutes
  ) ?? sorted[0];

  if (upcoming) {
    const openLabel = formatHourMinute12h(upcoming.openHour, upcoming.openMinute);
    return {
      isOpen: false,
      pillText: `Opens at ${openLabel}`,
      nextWindowText: `${upcoming.label} · ${upcoming.display} IST`,
      mood,
      istTimeFormatted: formatted,
    };
  }

  return {
    isOpen: false,
    pillText: 'Closed',
    nextWindowText: BUSINESS.hoursSummary,
    mood,
    istTimeFormatted: formatted,
  };
}
