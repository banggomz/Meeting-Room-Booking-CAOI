import { useEffect, useRef, useState } from 'react';
import { AdminLoginModal } from './components/AdminLoginModal';
import { AdminResetModal, type ResetMode } from './components/AdminResetModal';
import { BookingModal, type BookingModalInitialState } from './components/BookingModal';
import { DashboardView } from './components/DashboardView';
import { DetailRoomView } from './components/DetailRoomView';
import { Header } from './components/Header';
import { WeeklyCalendarView } from './components/WeeklyCalendarView';
import {
  ADMIN_ACCOUNTS,
  DEFAULT_BOOKINGS,
  formatDisplayDate,
  formatHour,
  getDefaultBookingDateStr,
  getRoomById,
  getTodayWibDateStr,
  ROOMS,
  STITCH_IMAGES,
} from './data/rooms';
import {
  approveBookingInFirestore,
  clearAllRecordedEmailsInFirestore,
  clearLegacyRecordedEmailsInFirestore,
  createBookingsInFirestore,
  deleteBookingInFirestore,
  fetchAllBookingsForBackup,
  migrateLocalBookingsToFirestore,
  resetBookingsInFirestore,
  subscribeToBookings,
  updateBookingInFirestore,
} from './services/bookingsFirestore';
import {
  buildBookingEmailDraft,
  isPushEmailConfigured,
  sendBookingEmailNotification,
  type BookingEmailEvent,
} from './services/emailNotification';
import { exportBookingsToExcel } from './services/exportExcel';
import type { Booking, ViewMode } from './types';

const BOOKINGS_STORAGE_KEY = 'ceva_bookings_v2';
const ADMIN_STORAGE_KEY = 'ceva_admin_v3';

function loadInitialAdmin(): string | null {
  try {
    localStorage.removeItem('ceva_admin_v1');
    localStorage.removeItem('ceva_admin_v2');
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
  const [bookings, setBookings] = useState<Booking[]>(DEFAULT_BOOKINGS);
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
  const [isExportingExcel, setIsExportingExcel] = useState(false);
  const [isResetModalOpen, setIsResetModalOpen] = useState(false);
  const [isResettingBookings, setIsResettingBookings] = useState(false);
  const didMigrateLocalRef = useRef(false);
  const lastScrubbedAdminRef = useRef<string | null>(null);

  useEffect(() => {
    try {
      localStorage.removeItem('ceva_bookings_v1');
    } catch {
      // ignore
    }

    const unsubscribe = subscribeToBookings(
      (remoteBookings) => {
        setBookings(remoteBookings);
        if (!didMigrateLocalRef.current) {
          didMigrateLocalRef.current = true;
          void migrateLocalBookingsToFirestore(BOOKINGS_STORAGE_KEY, remoteBookings);
          void clearLegacyRecordedEmailsInFirestore().catch(() => {
            // ignore automatic cleanup errors if offline
          });
        }
      },
      (err) => {
        setToastMessage(`Database sync error: ${err.message}`);
        setToastMailto(null);
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentWibHour(getCurrentWibHour());
      setTodayWibDate(getTodayWibDateStr());
    }, 60000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!currentAdmin) {
      lastScrubbedAdminRef.current = null;
      return;
    }
    if (lastScrubbedAdminRef.current === currentAdmin) return;
    lastScrubbedAdminRef.current = currentAdmin;

    void clearAllRecordedEmailsInFirestore(currentAdmin)
      .then((clearedCount) => {
        if (clearedCount > 0) {
          setToastMessage(
            `Removed all previously recorded email addresses from ${clearedCount} booking record(s).`
          );
          setToastMailto(null);
        }
      })
      .catch((error) => {
        setToastMessage(
          `Failed to clear recorded emails: ${
            error instanceof Error ? error.message : 'Database error'
          }`
        );
        setToastMailto(null);
      });
  }, [currentAdmin]);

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

    showToast(
      pushConfigured
        ? `${summaryText} Sending email notification (To & CC blank)...`
        : `${summaryText} Outlook email draft opened (To & CC blank).`,
      draft.mailtoUrl
    );

    void sendBookingEmailNotification(event, booking, currentAdmin, customDayLabel).then((res) => {
      if (res.mode === 'push' && res.ok) {
        showToast(`${summaryText} Push email sent automatically (To & CC blank).`, null);
      } else if (pushConfigured && !res.ok) {
        showToast(
          `${summaryText} Automatic push failed; Outlook email draft opened (To & CC blank).`,
          res.mailtoUrl
        );
      }
    });
  };

  const handleApproveBooking = async (id: string) => {
    if (!currentAdmin) return;
    const target = bookings.find((b) => b.id === id);
    if (!target) return;
    try {
      await approveBookingInFirestore(id, currentAdmin);
      const updatedBooking: Booking = { ...target, status: 'approved' };
      const room = getRoomById(updatedBooking.roomId);
      triggerEmailNotification(
        'approved',
        updatedBooking,
        `Booking "${updatedBooking.title}" for ${room.name} approved & locked as Booked by ${currentAdmin}.`
      );
    } catch (error) {
      showToast(
        `Failed to approve booking: ${error instanceof Error ? error.message : 'Database error'}`
      );
    }
  };

  const handleSaveBooking = async (
    data: Omit<Booking, 'id'>,
    editingId?: string,
    multiDates?: string[]
  ) => {
    const room = getRoomById(data.roomId);
    try {
      if (editingId) {
        await updateBookingInFirestore(editingId, data, currentAdmin ?? ADMIN_ACCOUNTS[0].id);
        const updatedBooking: Booking = { ...data, id: editingId };
        triggerEmailNotification(
          'modified',
          updatedBooking,
          `Updated booking for ${room.name} (${formatHour(data.startHour)} – ${formatHour(
            data.endHour
          )} WIB).`
        );
      } else {
        const targetDates = multiDates && multiDates.length > 0 ? multiDates : [data.date];
        const createdBookings = await createBookingsInFirestore(data, targetDates, currentAdmin);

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
    } catch (error) {
      showToast(
        `Failed to save booking to database: ${
          error instanceof Error ? error.message : 'Database error'
        }`
      );
    }
  };

  const handleDeleteBooking = async (id: string) => {
    if (!currentAdmin) return;
    const target = bookings.find((b) => b.id === id);
    try {
      await deleteBookingInFirestore(id);
      if (target) {
        const room = getRoomById(target.roomId);
        triggerEmailNotification(
          'deleted',
          target,
          `Booking "${target.title}" for ${room.name} was cancelled by Admin.`
        );
      }
    } catch (error) {
      showToast(
        `Failed to delete booking: ${error instanceof Error ? error.message : 'Database error'}`
      );
    }
  };

  const handleExportExcel = async () => {
    if (!currentAdmin || isExportingExcel) return;
    setIsExportingExcel(true);
    try {
      const allBookings = await fetchAllBookingsForBackup();
      const filename = exportBookingsToExcel(allBookings);
      showToast(
        `Backup downloaded: ${filename} (${allBookings.length} total booking records).`
      );
    } catch (error) {
      showToast(
        `Failed to export Excel backup: ${
          error instanceof Error ? error.message : 'Database error'
        }`
      );
    } finally {
      setIsExportingExcel(false);
    }
  };

  const handleConfirmReset = async (mode: ResetMode, autoBackupExcel: boolean) => {
    if (!currentAdmin || bookings.length < 10000 || isResettingBookings) return;
    setIsResettingBookings(true);
    try {
      let backupNotice = '';
      if (autoBackupExcel) {
        const allBookings = await fetchAllBookingsForBackup();
        if (allBookings.length > 0) {
          const filename = exportBookingsToExcel(allBookings);
          backupNotice = ` Excel backup saved (${filename}).`;
        }
      }

      const { deletedCount } = await resetBookingsInFirestore(mode, todayWibDate);
      setIsResetModalOpen(false);

      if (mode === 'all') {
        showToast(
          `Database reset complete: ${deletedCount} booking record(s) deleted. Counter is back to 0.${backupNotice}`
        );
      } else {
        showToast(
          `Cleanup complete: ${deletedCount} past booking record(s) deleted.${backupNotice}`
        );
      }
    } catch (error) {
      showToast(
        `Failed to reset bookings: ${
          error instanceof Error ? error.message : 'Database error'
        }`
      );
    } finally {
      setIsResettingBookings(false);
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
        onExportExcel={handleExportExcel}
        onOpenResetModal={() => setIsResetModalOpen(true)}
        showResetAction={bookings.length >= 10000}
        isExportingExcel={isExportingExcel}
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

      {currentAdmin && bookings.length >= 10000 && (
        <AdminResetModal
          isOpen={isResetModalOpen}
          totalLoadedBookings={bookings.length}
          pastBookingsCount={bookings.filter((b) => b.date < todayWibDate).length}
          todayWibDate={todayWibDate}
          isResetting={isResettingBookings}
          onClose={() => setIsResetModalOpen(false)}
          onConfirmReset={handleConfirmReset}
        />
      )}
    </div>
  );
}
