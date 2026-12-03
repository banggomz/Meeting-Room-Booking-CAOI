import type { AdminAccount, Booking, Room } from '../types';

export const STITCH_IMAGES = {
  bgAbstract:
    'https://lh3.googleusercontent.com/aida/ALJJyrCpmQalT8VFEXkF5d6KJxD27d-XUDzM3Dii3-9fklQXrEwq08-dezvlRDHRsFafmNxRax0fAGoJQ8_hvSYTsxNol1SzMYoVgYpagg_d_k1VxB_AAjoLXYBVA7EbK4yzvMywf7vAGL2FLaSio4JUPVM09gMc8fNRHaDcEyWcK-370QgyD8780aPTPKh9vt_DcI_ENY2mTaeOBLSWZ9HK7QoRmE7qM53hnVRXYdDFwrHLEDB-BXk13NSJuG1G',
  boardroomLarge:
    'https://lh3.googleusercontent.com/aida/ALJJyrCbs9WNXKD5VddZj5EaqbRLndCwc9rSIvOQVd0WZaaC3crz5MWnH-3lShnnWvdIe65czT1Rp3jj5V88MQN3Aya_eJwO0vK5GTh2UCz8Yf1eQWdYvHjhNKo8DaXj3e_Zjqwk6ONkZSqO2GMaUnVxIGCF_kNzAjxgS5V-jopYAmctAT_l5Xc2P6Oq9LyB3v_hk8jQtxfO6LvOFwOxjm2qcB3Eoo8Y5zk2rlBW3Mo1wfzmSsSIDkc9hwSfTBbm9D2YwA',
  combineSuite:
    'https://lh3.googleusercontent.com/aida/ALJJyrASSTs6Kam-9VVAhnr9r4V_7PHUYenpG8EloTbBGhZ-Mrj8t6ayhrIJQcPcml2WJbSAR7b557YcI95o6ow-vfHE_d-nuW16BGUHsonNNDhAvYiWsc9B1DjSG__QOFAiyFzPz0oCF8IUFexxyBYjaPYKTOI5JKUsae3RHcBoppTkIkmoZX7teGH9LaFLv3zwo0ABvx1m5vYRLcCvdMIcn_zRis6YNnsbzKW6Mjp3RBSefbi9MvsAZ7A',
  huddleMedium:
    'https://lh3.googleusercontent.com/aida/ALJJyrBKdEam-R6NdmBpJ1x3_D5SM7buT33u4-YLAVLoYTW8UcJQx326Axe3crQIYkv_Pyzvg9V3tqeiJQKFRSV32pxzp1o4T_EeeocebPKDy-pH3LIfdA3VRemHoFwwWllnqLHnzHRt9Uo2ZmM9FQV5Sdwf-DA6PPbj-j0ucw05JskQx-7Wmz7Cfi2fnavtOQBX8tWN0NKl4BMiGJvOf4VAoyhW8VfX8vjqp8CP0Gn2I1QNDnRb1aXZwyaaoOUwFrg',
};

export const ROOMS: Room[] = [
  {
    id: 'jayawijaya',
    name: 'Jayawijaya',
    capacity: '24 pax',
    facilities: 'Interactive Projector, TV, Audio & Visual',
    photo: STITCH_IMAGES.boardroomLarge,
  },
  {
    id: 'agung',
    name: 'Agung',
    capacity: '5-6 Pax',
    facilities: 'TV',
    photo: STITCH_IMAGES.huddleMedium,
    linkedRooms: ['combine-agung-rinjani'],
  },
  {
    id: 'rinjani',
    name: 'Rinjani',
    capacity: '5-6 Pax',
    facilities: 'TV',
    photo: STITCH_IMAGES.huddleMedium,
    linkedRooms: ['combine-agung-rinjani'],
  },
  {
    id: 'semeru',
    name: 'Semeru',
    capacity: '4 Pax',
    facilities: 'N/A',
    photo: STITCH_IMAGES.huddleMedium,
  },
  {
    id: 'kerinci',
    name: 'Kerinci',
    capacity: '5-6 Pax',
    facilities: 'Smart TV',
    photo: STITCH_IMAGES.huddleMedium,
    linkedRooms: ['combine-kerinci-krakatau'],
  },
  {
    id: 'krakatau',
    name: 'Krakatau',
    capacity: '5-6 Pax',
    facilities: 'Projector',
    photo: STITCH_IMAGES.huddleMedium,
    linkedRooms: ['combine-kerinci-krakatau'],
  },
  {
    id: 'unit-c',
    name: 'Unit C',
    capacity: '7-10 Pax',
    facilities: 'Smart TV',
    photo: STITCH_IMAGES.huddleMedium,
  },
  {
    id: 'combine-agung-rinjani',
    name: 'Combine Agung & Rinjani',
    capacity: '10-12 pax',
    facilities: 'Smart TV & TV',
    photo: STITCH_IMAGES.combineSuite,
    linkedRooms: ['agung', 'rinjani'],
  },
  {
    id: 'combine-kerinci-krakatau',
    name: 'Combine Kerinci & Krakatau',
    capacity: '12-15 pax',
    facilities: 'Smart TV & Projector',
    photo: STITCH_IMAGES.combineSuite,
    linkedRooms: ['kerinci', 'krakatau'],
  },
];

const LEGACY_WEEK_DATES = [
  '2026-11-30',
  '2026-12-01',
  '2026-12-02',
  '2026-12-03',
  '2026-12-04',
];

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const HOURS = [
  8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5,
];
export const END_HOURS = [
  8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17,
];

export const ADMIN_PASSWORD = 'bo0kink@ceva88**';

export const ADMIN_ACCOUNTS: AdminAccount[] = [
  {
    email: 'ext.egi.priyalinawati@cevalogistics.com',
    label: 'Admin 1 — ext.egi.priyalinawati@cevalogistics.com',
    shortName: 'EGI',
  },
  {
    email: 'ext.irma.yanti@cevalogistics.com',
    label: 'Admin 2 — ext.irma.yanti@cevalogistics.com',
    shortName: 'IRMA',
  },
  {
    email: 'paulinus.gomez@cevalogistics.com',
    label: 'Admin 3 — paulinus.gomez@cevalogistics.com',
    shortName: 'PAULINUS',
  },
];

export const ADMIN_NOTIFICATION_EMAILS = ADMIN_ACCOUNTS.map((a) => a.email);

export const DEFAULT_BOOKINGS: Booking[] = [];

export function parseDateStr(dateStr: string): Date {
  const [y, m, d] = dateStr.split('-').map(Number);
  return new Date(Date.UTC(y, (m || 1) - 1, d || 1));
}

export function formatDateStr(date: Date): string {
  const y = date.getUTCFullYear();
  const m = String(date.getUTCMonth() + 1).padStart(2, '0');
  const d = String(date.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function isValidDateStr(dateStr: unknown): dateStr is string {
  if (typeof dateStr !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return false;
  const parsed = parseDateStr(dateStr);
  return !Number.isNaN(parsed.getTime()) && formatDateStr(parsed) === dateStr;
}

export function addDays(dateStr: string, days: number): string {
  const d = parseDateStr(dateStr);
  d.setUTCDate(d.getUTCDate() + days);
  return formatDateStr(d);
}

export function getTodayWibDateStr(): string {
  try {
    const parts = new Intl.DateTimeFormat('en-US', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
    }).formatToParts(new Date());
    const y = parts.find((p) => p.type === 'year')?.value;
    const m = parts.find((p) => p.type === 'month')?.value;
    const d = parts.find((p) => p.type === 'day')?.value;
    if (y && m && d) return `${y}-${m}-${d}`;
  } catch {
    // fallback to UTC date
  }
  return formatDateStr(new Date());
}

export function isWeekday(dateStr: string): boolean {
  if (!isValidDateStr(dateStr)) return false;
  const day = parseDateStr(dateStr).getUTCDay();
  return day >= 1 && day <= 5;
}

export function getDefaultBookingDateStr(todayStr: string = getTodayWibDateStr()): string {
  const day = parseDateStr(todayStr).getUTCDay();
  if (day === 6) return addDays(todayStr, 2); // Saturday -> Monday
  if (day === 0) return addDays(todayStr, 1); // Sunday -> Monday
  return todayStr;
}

export function getMaxBookingDateStr(todayStr: string = getTodayWibDateStr()): string {
  const [y, m, d] = todayStr.split('-').map(Number);
  const nextYear = y + 1;
  const candidate = new Date(Date.UTC(nextYear, m - 1, d));
  if (candidate.getUTCMonth() !== m - 1) {
    // Handle Feb 29 -> Feb 28 on non-leap year
    return formatDateStr(new Date(Date.UTC(nextYear, m - 1, 28)));
  }
  return formatDateStr(candidate);
}

export function getMondayOfWeek(dateStr: string): string {
  const d = parseDateStr(dateStr);
  const day = d.getUTCDay(); // 0=Sun, 1=Mon, ... 6=Sat
  const offset = day === 0 ? -6 : 1 - day;
  d.setUTCDate(d.getUTCDate() + offset);
  return formatDateStr(d);
}

export function getWeekDates(mondayStr: string): string[] {
  return [0, 1, 2, 3, 4].map((offset) => addDays(mondayStr, offset));
}

export function getWeekdayRange(startDateStr: string, endDateStr: string): string[] {
  if (!isValidDateStr(startDateStr) || !isValidDateStr(endDateStr) || endDateStr < startDateStr) {
    return [];
  }
  const result: string[] = [];
  let cursor = startDateStr;
  let guard = 0;
  while (cursor <= endDateStr && guard < 400) {
    if (isWeekday(cursor)) {
      result.push(cursor);
    }
    cursor = addDays(cursor, 1);
    guard += 1;
  }
  return result;
}

export function formatDayName(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return '';
  return WEEKDAY_NAMES[parseDateStr(dateStr).getUTCDay()];
}

export function formatDayShort(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return '';
  return WEEKDAY_SHORT[parseDateStr(dateStr).getUTCDay()];
}

export function formatShortDate(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return dateStr;
  const d = parseDateStr(dateStr);
  return `${d.getUTCDate()} ${MONTH_SHORT[d.getUTCMonth()]}`;
}

export function formatDisplayDate(dateStr: string): string {
  if (!isValidDateStr(dateStr)) return dateStr;
  const d = parseDateStr(dateStr);
  return `${WEEKDAY_NAMES[d.getUTCDay()]}, ${d.getUTCDate()} ${MONTH_SHORT[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function formatWeekRangeLabel(mondayStr: string): string {
  const fridayStr = addDays(mondayStr, 4);
  const mon = parseDateStr(mondayStr);
  const fri = parseDateStr(fridayStr);
  if (mon.getUTCFullYear() === fri.getUTCFullYear()) {
    return `${mon.getUTCDate()} ${MONTH_SHORT[mon.getUTCMonth()]} – ${fri.getUTCDate()} ${MONTH_SHORT[fri.getUTCMonth()]} ${fri.getUTCFullYear()}`;
  }
  return `${mon.getUTCDate()} ${MONTH_SHORT[mon.getUTCMonth()]} ${mon.getUTCFullYear()} – ${fri.getUTCDate()} ${MONTH_SHORT[fri.getUTCMonth()]} ${fri.getUTCFullYear()}`;
}

export function migrateLegacyDayIndexToDate(dayIndex: unknown): string | null {
  if (typeof dayIndex === 'number' && dayIndex >= 0 && dayIndex < LEGACY_WEEK_DATES.length) {
    return LEGACY_WEEK_DATES[dayIndex];
  }
  return null;
}

export function formatHour(t: number): string {
  const wholeHour = Math.floor(t);
  const mins = t % 1 === 0.5 ? '30' : '00';
  const period = wholeHour >= 12 ? 'PM' : 'AM';
  const hour12 = wholeHour % 12 === 0 ? 12 : wholeHour % 12;
  const padded = hour12 < 10 ? `0${hour12}` : `${hour12}`;
  return `${padded}:${mins} ${period}`;
}

export function getRoomById(roomId: string): Room {
  return ROOMS.find((r) => r.id === roomId) ?? ROOMS[0];
}

export function isRoomBusyAtHour(bookings: Booking[], roomId: string, dateStr: string, hour: number): boolean {
  const room = getRoomById(roomId);
  const relevantIds = [roomId, ...(room.linkedRooms ?? [])];
  return bookings.some(
    (b) => relevantIds.includes(b.roomId) && b.date === dateStr && hour >= b.startHour && hour < b.endHour
  );
}

export function findConflictingBooking(
  bookings: Booking[],
  roomId: string,
  dateStr: string,
  startHour: number,
  endHour: number,
  excludeBookingId?: string
): Booking | undefined {
  const room = getRoomById(roomId);
  const relevantIds = [roomId, ...(room.linkedRooms ?? [])];
  return bookings.find(
    (b) =>
      b.id !== excludeBookingId &&
      relevantIds.includes(b.roomId) &&
      b.date === dateStr &&
      startHour < b.endHour &&
      endHour > b.startHour
  );
}
