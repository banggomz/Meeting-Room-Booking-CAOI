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

export const DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
export const DAY_SHORT = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];
export const DAY_DATES = [
  '30 Nov 2026',
  '1 Dec 2026',
  '2 Dec 2026',
  '3 Dec 2026',
  '4 Dec 2026',
];
export const DAY_DATES_SHORT = [
  '30 Nov',
  '1 Dec',
  '2 Dec',
  '3 Dec',
  '4 Dec',
];

export const HOURS = [
  8, 8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5,
];
export const END_HOURS = [
  8.5, 9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 14.5, 15, 15.5, 16, 16.5, 17,
];
export const TODAY_DAY_INDEX = 1; // Tuesday, 1 Dec 2026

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

export function isRoomBusyAtHour(bookings: Booking[], roomId: string, dayIndex: number, hour: number): boolean {
  const room = getRoomById(roomId);
  const relevantIds = [roomId, ...(room.linkedRooms ?? [])];
  return bookings.some(
    (b) => relevantIds.includes(b.roomId) && b.dayIndex === dayIndex && hour >= b.startHour && hour < b.endHour
  );
}

export function findConflictingBooking(
  bookings: Booking[],
  roomId: string,
  dayIndex: number,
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
      b.dayIndex === dayIndex &&
      startHour < b.endHour &&
      endHour > b.startHour
  );
}

export function buildBookingApprovalMailto(booking: {
  roomName: string;
  dayLabel: string;
  startHour: number;
  endHour: number;
  title: string;
  requestor: string;
  email: string;
}): string {
  const to = ADMIN_NOTIFICATION_EMAILS.join(',');
  const subject = `[MEETING ROOM BOOKING CAOI] Approval Request: ${booking.roomName} — ${booking.title}`;
  const body = [
    'Hello CAOI Meeting Room Admins,',
    '',
    'A new meeting room booking has been submitted and requires approval or modification review:',
    '',
    `Room: ${booking.roomName}`,
    `Date: ${booking.dayLabel}`,
    `Time: ${formatHour(booking.startHour)} – ${formatHour(booking.endHour)} WIB`,
    `Agenda: ${booking.title}`,
    `Requestor: ${booking.requestor} (${booking.email})`,
    '',
    'Please log in to the MEETING ROOM BOOKING CAOI dashboard to approve or modify this schedule.',
  ].join('\n');

  const ccParam = booking.email ? `&cc=${encodeURIComponent(booking.email)}` : '';
  return `mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(subject)}${ccParam}&body=${encodeURIComponent(body)}`;
}
