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
  dayIndex: number; // 0 = Monday ... 6 = Sunday
  startHour: number; // 8 .. 16
  endHour: number; // 9 .. 17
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
