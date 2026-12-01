export type ViewMode = 'dashboard' | 'detail' | 'calendar';

export type DashboardTab = 'today' | 'week';

export type BookingStatus = 'pending' | 'approved';

export interface Room {
  id: string;
  name: string;
  capacity: string;
  facilities: string;
  photo: string;
  linkedRooms?: string[];
}

export interface Booking {
  id: string;
  roomId: string;
  dayIndex: number; // 0 = Monday ... 4 = Friday
  startHour: number; // 8 .. 16.5 (30-min increments)
  endHour: number; // 8.5 .. 17 (30-min increments)
  title: string;
  requestor: string;
  email: string;
  status: BookingStatus;
}

export interface AdminAccount {
  email: string;
  label: string;
  shortName: string;
}
