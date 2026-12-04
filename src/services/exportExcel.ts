import * as XLSX from 'xlsx';
import {
  formatDayName,
  formatHour,
  getRoomById,
  getTodayWibDateStr,
} from '../data/rooms';
import type { Booking } from '../types';

export function exportBookingsToExcel(bookings: Booking[]): string {
  const sorted = [...bookings].sort(
    (a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour
  );

  const rows = sorted.map((b, index) => {
    const room = getRoomById(b.roomId);
    return {
      No: index + 1,
      'Booking ID': b.id,
      Date: b.date,
      Day: formatDayName(b.date),
      'Start Time (WIB)': formatHour(b.startHour),
      'End Time (WIB)': formatHour(b.endHour),
      'Meeting Room': room.name,
      Capacity: room.capacity,
      'Meeting Agenda': b.title,
      'Requestor Name': b.requestor,
      'Requestor Email': b.email,
      Status: b.status === 'approved' ? 'Booked' : 'Placeholder Booking',
    };
  });

  const worksheet = XLSX.utils.json_to_sheet(
    rows.length > 0
      ? rows
      : [
          {
            No: '',
            'Booking ID': '',
            Date: '',
            Day: '',
            'Start Time (WIB)': '',
            'End Time (WIB)': '',
            'Meeting Room': '',
            Capacity: '',
            'Meeting Agenda': 'No bookings recorded',
            'Requestor Name': '',
            'Requestor Email': '',
            Status: '',
          },
        ]
  );

  worksheet['!cols'] = [
    { wch: 5 },
    { wch: 22 },
    { wch: 13 },
    { wch: 12 },
    { wch: 16 },
    { wch: 16 },
    { wch: 26 },
    { wch: 12 },
    { wch: 34 },
    { wch: 24 },
    { wch: 34 },
    { wch: 22 },
  ];

  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'CAOI Bookings');

  const todayStr = getTodayWibDateStr();
  const filename = `CAOI_Meeting_Room_Bookings_${todayStr}.xlsx`;
  XLSX.writeFile(workbook, filename);
  return filename;
}
