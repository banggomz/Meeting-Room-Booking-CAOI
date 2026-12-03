import { useEffect, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { BookingModal, type BookingModalInitialState } from './components/BookingModal';
import { DashboardView } from './components/DashboardView';
import { DetailRoomView } from './components/DetailRoomView';
import { Header } from './components/Header';
import { WeeklyCalendarView } from './components/WeeklyCalendarView';
import {
  ADMIN_NOTIFICATION_EMAILS,
  DEFAULT_BOOKINGS,
  formatDisplayDate,
  formatHour,
  getDefaultBookingDateStr,
  getRoomById,
  getTodayWibDateStr,
  isValidDateStr,
  isWeekday,
  migrateLegacyDayIndexToDate,
  ROOMS,
  STITCH_IMAGES,
} from './data/rooms';
import {
  buildBookingEmailDraft,
  isPushEmailConfigured,
  sendBookingEmailNotification,
  type BookingEmailEvent,
} from './services/emailNotification';
import type { Booking, ViewMode } from './types';

const BOOKINGS_STORAGE_KEY = 'ceva_bookings_v2';
const ADMIN_STORAGE_KEY = 'ceva_admin_v2';

function loadInitialBookings(): Booking[] {
  try {
    localStorage.removeItem('ceva_bookings_v1');
    const saved = localStorage.getItem(BOOKINGS_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        return parsed.reduce<Booking[]>((acc, raw: Record<string, unknown>) => {
          const migratedDate = isValidDateStr(raw?.date)
            ? raw.date
            : migrateLegacyDayIndexToDate(raw?.dayIndex);
          if (migratedDate && isWeekday(migratedDate) && typeof raw?.roomId === 'string') {
            acc.push({
              id: String(raw.id ?? `b_${Date.now()}`),
              roomId: raw.roomId,
              date: migratedDate,
              startHour: Number(raw.startHour),
              endHour: Number(raw.endHour),
              title: String(raw.title ?? ''),
              requestor: String(raw.requestor ?? ''),
              email: String(raw.email ?? ''),
              status: raw.status === 'approved' ? 'approved' : 'pending',
            });
          }
          return acc;
        }, []);
      }
    }
  } catch {
    // ignore storage errors
  }
  return DEFAULT_BOOKINGS;
}

function loadInitialAdmin(): string | null {
  try {
    localStorage.removeItem('ceva_admin_v1');
    const saved = localStorage.getItem(ADMIN_STORAGE_KEY);
    if (saved) return JSON.parse(saved);
  } catch {
    // ignore storage errors
  }
  return null;
}

function getCurrentWibHour(): number {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).formatToParts(new Date());
    const h = parseInt(parts.find((p) => p.type === 'hour')?.value ?? '', 10);
    const m = parseInt(parts.find((p) => p.type === 'minute')?.value ?? '', 10);
    if (!Number.isNaN(h) && h >= 8 && h < 17) {
      return h + (!Number.isNaN(m) && m >= 30 ? 0.5 : 0);
    }
  } catch {
    // fallback
  }
  return 9;
}

export default function App() {
  const [bookings, setBookings] = useState<Booking[]>(loadInitialBookings);
  const [currentAdmin, setCurrentAdmin] = useState<string | null>(loadInitialAdmin);
  const [activeView, setActiveView] = useState<ViewMode>('dashboard');
  const [selectedRoomId, setSelectedRoomId] = useState<string>(ROOMS[0].id);
  const [calendarRoomFilter, setCalendarRoomFilter] = useState<string>('all');
  const [currentWibHour, setCurrentWibHour] = useState<number>(getCurrentWibHour);
  const [todayWibDate, setTodayWibDate] = useState<string>(getTodayWibDateStr);

  const [isAdminModalOpen, setIsAdminModalOpen] = useState(false);
  const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
  const [bookingModalInit, setBookingModalInit] = useState<BookingModalInitialState>({});
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastMailto, setToastMailto] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem(BOOKINGS_STORAGE_KEY, JSON.stringify(bookings));
    } catch {
      // ignore
    }
  }, [bookings]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentWibHour(getCurrentWibHour());
      setTodayWibDate(getTodayWibDateStr());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  const showToast = (message: string, mailto: string | null = null) => {
    setToastMessage(message);
    setToastMailto(mailto);
  };

  const dismissToast = () => {
    setToastMessage(null);
    setToastMailto(null);
  };

  const handleNavigate = (view: ViewMode) => {
    setActiveView(view);
    if (view === 'calendar') {
      setCalendarRoomFilter('all');
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenRoomDetail = (roomId: string) => {
    setSelectedRoomId(roomId);
    setActiveView('detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenWeeklyCalendar = (roomId?: string) => {
    setCalendarRoomFilter(roomId ?? 'all');
    setActiveView('calendar');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAdminActionClick = () => {
    if (currentAdmin) {
      setCurrentAdmin(null);
      try {
        localStorage.removeItem(ADMIN_STORAGE_KEY);
      } catch {
        // ignore
      }
      showToast('You have signed out of Admin Mode.');
    } else {
      setIsAdminModalOpen(true);
    }
  };

  const handleAdminLogin = (email: string) => {
    setCurrentAdmin(email);
    try {
      localStorage.setItem(ADMIN_STORAGE_KEY, JSON.stringify(email));
    } catch {
      // ignore
    }
    showToast(`Admin Mode active (${email}).`);
  };

  const handleOpenBookingModal = (roomId?: string, dateStr?: string, startHour?: number) => {
    setBookingModalInit({
      roomId: roomId ?? (activeView === 'detail' ? selectedRoomId : ROOMS[0].id),
      date: dateStr ?? getDefaultBookingDateStr(todayWibDate),
      startHour: startHour ?? 11,
      editingBooking: null,
    });
    setIsBookingModalOpen(true);
  };

  const handleEditBooking = (booking: Booking) => {
    setBookingModalInit({ editingBooking: booking });
    setIsBookingModalOpen(true);
  };

  const triggerEmailNotification = (
    event: BookingEmailEvent,
    booking: Booking,
    summaryText: string,
    customDayLabel?: string
  ) => {
    const draft = buildBookingEmailDraft(event, booking, currentAdmin, customDayLabel);
    const pushConfigured = isPushEmailConfigured();
    const recipientSummary =
      event === 'created'
        ? `${ADMIN_NOTIFICATION_EMAILS.join(', ')} (CC: ${booking.email})`
        : `${booking.email} (CC: Admins)`;

    showToast(
      pushConfigured
        ? `${summaryText} Sending push email to ${recipientSummary}...`
        : `${summaryText} Email draft opened for ${recipientSummary}.`,
      draft.mailtoUrl
    );

    void sendBookingEmailNotification(event, booking, currentAdmin, customDayLabel).then((res) => {
      if (res.mode === 'push' && res.ok) {
        showToast(`${summaryText} Push email sent automatically to ${recipientSummary}.`, null);
      } else if (pushConfigured && !res.ok) {
        showToast(
          `${summaryText} Automatic push failed; email draft opened for ${recipientSummary}.`,
          res.mailtoUrl
        );
      }
    });
  };

  const handleApproveBooking = (id: string) => {
    if (!currentAdmin) return;
    const target = bookings.find((b) => b.id === id);
    if (!target) return;
    const updatedBooking: Booking = { ...target, status: 'approved' };
    setBookings((prev) => prev.map((b) => (b.id === id ? updatedBooking : b)));
    const room = getRoomById(updatedBooking.roomId);
    triggerEmailNotification(
      'approved',
      updatedBooking,
      `Booking "${updatedBooking.title}" for ${room.name} approved & locked as Booked by ${currentAdmin}.`
    );
  };

  const handleSaveBooking = (
    data: Omit<Booking, 'id'>,
    editingId?: string,
    multiDates?: string[]
  ) => {
    const room = getRoomById(data.roomId);
    if (editingId) {
      const updatedBooking: Booking = { ...data, id: editingId };
      setBookings((prev) => prev.map((b) => (b.id === editingId ? updatedBooking : b)));
      triggerEmailNotification(
        'modified',
        updatedBooking,
        `Updated booking for ${room.name} (${formatHour(data.startHour)} – ${formatHour(
          data.endHour
        )} WIB).`
      );
    } else {
      const targetDates = multiDates && multiDates.length > 0 ? multiDates : [data.date];
      const baseId = Date.now();
      const createdBookings: Booking[] = targetDates.map((d, idx) => ({
        ...data,
        date: d,
        id: `b_${baseId}_${idx}`,
      }));

      setBookings((prev) => [...prev, ...createdBookings]);

      const firstBooking = createdBookings[0];
      const statusText =
        firstBooking.status === 'approved' ? 'Booked' : 'submitted as Placeholder Booking';
      const customDayLabel =
        targetDates.length > 1
          ? `${formatDisplayDate(targetDates[0])} – ${formatDisplayDate(
              targetDates[targetDates.length - 1]
            )} (${targetDates.length} working days, Mon–Fri)`
          : undefined;
      const summaryRange =
        targetDates.length > 1
          ? ` (${targetDates.length} days: ${formatDisplayDate(targetDates[0])} – ${formatDisplayDate(
              targetDates[targetDates.length - 1]
            )})`
          : '';

      triggerEmailNotification(
        'created',
        firstBooking,
        `${room.name}${summaryRange} (${formatHour(data.startHour)} – ${formatHour(
          data.endHour
        )} WIB) ${statusText}!`,
        customDayLabel
      );
    }
  };

  const handleDeleteBooking = (id: string) => {
    if (!currentAdmin) return;
    const target = bookings.find((b) => b.id === id);
    setBookings((prev) => prev.filter((b) => b.id !== id));
    if (target) {
      const room = getRoomById(target.roomId);
      triggerEmailNotification(
        'deleted',
        target,
        `Booking "${target.title}" for ${room.name} was cancelled by Admin.`
      );
    }
  };

  const bgGradient =
    activeView === 'detail'
      ? `linear-gradient(to bottom right, rgba(214,227,255,0.75), rgba(245,236,227,0.88), rgba(255,218,214,0.65)), url('${STITCH_IMAGES.bgAbstract}')`
      : `linear-gradient(to bottom right, rgba(250,248,253,0.88), rgba(245,236,227,0.85)), url('${STITCH_IMAGES.bgAbstract}')`;

  return (
    <div
      className="bg-light-surface text-light-on-surface font-body min-h-screen flex flex-col"
      style={{
        backgroundImage: bgGradient,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
    >
      <Header
        activeView={activeView}
        onNavigate={handleNavigate}
        currentAdmin={currentAdmin}
        onAdminActionClick={handleAdminActionClick}
      />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        {activeView === 'dashboard' && toastMessage && (
          <div role="status" className="mb-6">
            <div className="flex flex-wrap items-center justify-between gap-4 px-4 py-3 rounded-md bg-success-container border border-success/30 text-on-success-container shadow-sm">
              <div className="flex items-center gap-2.5">
                <span className="material-symbols-outlined text-success text-[20px]" aria-hidden="true">
                  mark_email_read
                </span>
                <p className="font-body text-body-md font-medium">{toastMessage}</p>
              </div>
              <div className="flex items-center gap-3">
                {toastMailto && (
                  <a
                    href={toastMailto}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded bg-success text-white font-label text-label-sm hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                      mail
                    </span>
                    <span>Open Email Draft</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={dismissToast}
                  aria-label="Close notification"
                  className="text-on-success-container hover:opacity-75 transition-opacity"
                >
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {activeView === 'dashboard' && (
          <DashboardView
            bookings={bookings}
            currentAdmin={currentAdmin}
            currentWibHour={currentWibHour}
            todayWibDate={todayWibDate}
            onOpenRoomDetail={handleOpenRoomDetail}
            onOpenWeeklyCalendar={handleOpenWeeklyCalendar}
            onApproveBooking={handleApproveBooking}
            onEditBooking={handleEditBooking}
            onDeleteBooking={handleDeleteBooking}
          />
        )}

        {activeView === 'detail' && (
          <DetailRoomView
            selectedRoomId={selectedRoomId}
            bookings={bookings}
            currentAdmin={currentAdmin}
            currentWibHour={currentWibHour}
            todayWibDate={todayWibDate}
            toastMessage={toastMessage}
            toastMailto={toastMailto}
            onDismissToast={dismissToast}
            onSelectRoom={(id) => setSelectedRoomId(id)}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onOpenCalendarForRoom={(roomId) => handleOpenWeeklyCalendar(roomId)}
            onOpenQuickBooking={(roomId, hour) =>
              handleOpenBookingModal(roomId, getDefaultBookingDateStr(todayWibDate), hour)
            }
            onOpenAdminModal={handleAdminActionClick}
            onApproveBooking={handleApproveBooking}
            onEditBooking={handleEditBooking}
            onDeleteBooking={handleDeleteBooking}
          />
        )}

        {activeView === 'calendar' && (
          <WeeklyCalendarView
            bookings={bookings}
            selectedRoomFilter={calendarRoomFilter}
            currentAdmin={currentAdmin}
            todayWibDate={todayWibDate}
            toastMessage={toastMessage}
            toastMailto={toastMailto}
            onDismissToast={dismissToast}
            onChangeRoomFilter={(filter) => setCalendarRoomFilter(filter)}
            onBackToDashboard={() => handleNavigate('dashboard')}
            onOpenRoomDetail={handleOpenRoomDetail}
            onClickEmptySlot={(roomId, dateStr, hour) =>
              handleOpenBookingModal(roomId, dateStr, hour)
            }
            onEditBooking={handleEditBooking}
          />
        )}
      </main>

      <AdminLoginModal
        isOpen={isAdminModalOpen}
        onClose={() => setIsAdminModalOpen(false)}
        onLogin={handleAdminLogin}
      />

      <BookingModal
        isOpen={isBookingModalOpen}
        initialState={bookingModalInit}
        bookings={bookings}
        currentAdmin={currentAdmin}
        onClose={() => setIsBookingModalOpen(false)}
        onSaveBooking={handleSaveBooking}
        onDeleteBooking={handleDeleteBooking}
      />
    </div>
  );
}
