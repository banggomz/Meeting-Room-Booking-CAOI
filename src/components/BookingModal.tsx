import { useEffect, useState, type FormEvent } from 'react';
import {
  addDays,
  ADMIN_NOTIFICATION_EMAILS,
  END_HOURS,
  findConflictingBooking,
  formatDisplayDate,
  formatHour,
  formatShortDate,
  getDefaultBookingDateStr,
  getMaxBookingDateStr,
  getRoomById,
  getTodayWibDateStr,
  getWeekdayRange,
  HOURS,
  isValidDateStr,
  isWeekday,
  ROOMS,
} from '../data/rooms';
import type { Booking, BookingStatus } from '../types';

export interface BookingModalInitialState {
  roomId?: string;
  date?: string;
  startHour?: number;
  endHour?: number;
  editingBooking?: Booking | null;
}

interface BookingModalProps {
  isOpen: boolean;
  initialState: BookingModalInitialState;
  bookings: Booking[];
  currentAdmin: string | null;
  onClose: () => void;
  onSaveBooking: (booking: Omit<Booking, 'id'>, editingId?: string, multiDates?: string[]) => void;
  onDeleteBooking?: (id: string) => void;
}

export function BookingModal({
  isOpen,
  initialState,
  bookings,
  currentAdmin,
  onClose,
  onSaveBooking,
  onDeleteBooking,
}: BookingModalProps) {
  const todayWib = getTodayWibDateStr();
  const maxDateStr = getMaxBookingDateStr(todayWib);

  const [roomId, setRoomId] = useState(ROOMS[0].id);
  const [date, setDate] = useState(() => getDefaultBookingDateStr(todayWib));
  const [isMultiDay, setIsMultiDay] = useState(false);
  const [endDate, setEndDate] = useState('');
  const [startHour, setStartHour] = useState(11);
  const [endHour, setEndHour] = useState(11.5);
  const [title, setTitle] = useState('');
  const [requestor, setRequestor] = useState('');
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<BookingStatus>('pending');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    const editing = initialState.editingBooking;
    if (editing) {
      setRoomId(editing.roomId);
      setDate(editing.date);
      setIsMultiDay(false);
      setEndDate('');
      setStartHour(editing.startHour);
      setEndHour(editing.endHour);
      setTitle(editing.title);
      setRequestor(editing.requestor);
      setEmail(editing.email);
      setStatus(editing.status);
    } else {
      const sHour = initialState.startHour ?? 11;
      const startD = initialState.date ?? getDefaultBookingDateStr(todayWib);
      setRoomId(initialState.roomId ?? ROOMS[0].id);
      setDate(startD);
      setIsMultiDay(false);
      setEndDate('');
      setStartHour(sHour);
      setEndHour(initialState.endHour ?? Math.min(sHour + 0.5, 17));
      setTitle('');
      setRequestor('');
      setEmail('');
      setStatus(currentAdmin ? 'approved' : 'pending');
    }
    setErrorMsg('');
  }, [isOpen, initialState, currentAdmin, todayWib]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isEditing = Boolean(initialState.editingBooking);
  const selectedRoom = getRoomById(roomId);
  const minSelectableDate =
    isEditing && initialState.editingBooking && initialState.editingBooking.date < todayWib
      ? initialState.editingBooking.date
      : todayWib;

  const minEndDate = isValidDateStr(date) ? addDays(date, 1) : addDays(todayWib, 1);
  const effectiveEndDate = !isEditing && isMultiDay && isValidDateStr(endDate) ? endDate : '';
  const selectedMultiDates =
    effectiveEndDate && effectiveEndDate >= date ? getWeekdayRange(date, effectiveEndDate) : [];

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!isValidDateStr(date)) {
      setErrorMsg('Please select a valid booking date.');
      return;
    }
    if (!isWeekday(date)) {
      setErrorMsg('Operating days are Monday to Friday only. Please choose a weekday.');
      return;
    }
    if (date < minSelectableDate || date > maxDateStr) {
      setErrorMsg(`Booking date must be between today and ${formatDisplayDate(maxDateStr)} (1 year ahead).`);
      return;
    }

    let datesToBook = [date];
    if (!isEditing && isMultiDay && endDate) {
      if (!isValidDateStr(endDate)) {
        setErrorMsg('Please select a valid End Booking Date.');
        return;
      }
      if (endDate <= date) {
        setErrorMsg('End Booking Date must be after the start Booking Date.');
        return;
      }
      if (endDate > maxDateStr) {
        setErrorMsg(`End Booking Date cannot exceed ${formatDisplayDate(maxDateStr)} (1 year ahead).`);
        return;
      }
      if (!isWeekday(endDate)) {
        setErrorMsg('End Booking Date must fall on a weekday (Monday to Friday).');
        return;
      }
      datesToBook = getWeekdayRange(date, endDate);
      if (datesToBook.length === 0) {
        setErrorMsg('No working days (Monday–Friday) found in the selected date range.');
        return;
      }
    }

    if (endHour <= startHour) {
      setErrorMsg('End time must be later than start time.');
      return;
    }

    for (const targetDate of datesToBook) {
      const conflict = findConflictingBooking(
        bookings,
        roomId,
        targetDate,
        startHour,
        endHour,
        initialState.editingBooking?.id
      );

      if (conflict) {
        const conflictRoom = getRoomById(conflict.roomId);
        setErrorMsg(
          `Schedule conflict! ${conflictRoom.name} is already booked on ${formatShortDate(
            conflict.date
          )} for "${conflict.title}" (${formatHour(conflict.startHour)} – ${formatHour(
            conflict.endHour
          )} WIB).`
        );
        return;
      }
    }

    onSaveBooking(
      {
        roomId,
        date,
        startHour,
        endHour,
        title: title.trim(),
        requestor: requestor.trim(),
        email: email.trim(),
        status: isEditing ? status : currentAdmin ? 'approved' : 'pending',
      },
      initialState.editingBooking?.id,
      datesToBook
    );
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ceva-navy/50 backdrop-blur-[1px]"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="booking-modal-title"
    >
      <div className="w-full max-w-lg max-h-[90vh] flex flex-col rounded-md bg-light-surface-container-lowest text-light-on-surface border border-light-outline-variant shadow-xl overflow-hidden">
        <header className="flex items-start justify-between gap-4 px-6 py-4 bg-gradient-to-r from-ceva-navy to-ceva-blue text-light-on-primary shrink-0">
          <div>
            <h2 id="booking-modal-title" className="font-headline text-title-lg">
              {isEditing ? `Modify Booking — ${selectedRoom.name}` : 'Book Meeting Room'}
            </h2>
            <p className="font-body text-body-sm text-light-on-primary-container">
              Automatically emails Admins for approval or modification.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="p-1 rounded text-light-on-primary hover:bg-ceva-navy/40 transition-colors"
          >
            <span className="material-symbols-outlined text-[20px]">close</span>
          </button>
        </header>

        <form onSubmit={handleSubmit} className="p-6 flex flex-col gap-4 overflow-y-auto">
          {errorMsg && (
            <div className="px-3.5 py-2.5 rounded bg-light-error-container text-light-on-error-container font-body text-body-sm flex items-start gap-2">
              <span className="material-symbols-outlined text-[18px] shrink-0 mt-0.5">error</span>
              <span>{errorMsg}</span>
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">Meeting Room</span>
              <select
                value={roomId}
                onChange={(e) => {
                  setRoomId(e.target.value);
                  setErrorMsg('');
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              >
                {ROOMS.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name} ({r.capacity})
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">Booking Date (Mon–Fri, up to 1 yr)</span>
              <input
                type="date"
                value={date}
                min={minSelectableDate}
                max={maxDateStr}
                required
                onChange={(e) => {
                  const nextDate = e.target.value;
                  setDate(nextDate);
                  if (endDate && nextDate && endDate <= nextDate) {
                    setEndDate('');
                  }
                  if (nextDate && !isWeekday(nextDate)) {
                    setErrorMsg('Operating days are Monday to Friday only. Please choose a weekday.');
                  } else {
                    setErrorMsg('');
                  }
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              />
              {isValidDateStr(date) && (
                <span
                  className={`font-body text-body-sm ${
                    isWeekday(date) ? 'text-light-on-surface-variant' : 'text-light-error font-medium'
                  }`}
                >
                  {formatDisplayDate(date)}
                  {!isWeekday(date) ? ' (Weekend — Mon–Fri only)' : ''}
                </span>
              )}
            </label>
          </div>

          {!isEditing && (
            <div className="rounded border border-light-outline-variant/80 bg-light-surface-container-low/60 px-3.5 py-2.5 flex flex-col gap-2.5">
              <label className="inline-flex items-center gap-2.5 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={isMultiDay}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setIsMultiDay(checked);
                    if (!checked) {
                      setEndDate('');
                    }
                    setErrorMsg('');
                  }}
                  className="w-4 h-4 rounded border-light-outline text-ceva-blue focus:ring-ceva-blue"
                />
                <span className="font-label text-label-md text-ceva-navy">
                  Book more than 1 day (Enable End Booking Date)
                </span>
              </label>

              {isMultiDay && (
                <div className="flex flex-col gap-1.5 pl-6">
                  <label className="flex flex-col gap-1.5">
                    <span className="font-label text-label-sm text-light-on-surface-variant">
                      End Booking Date (Optional • Mon–Fri)
                    </span>
                    <input
                      type="date"
                      value={endDate}
                      min={minEndDate}
                      max={maxDateStr}
                      onChange={(e) => {
                        const nextEnd = e.target.value;
                        setEndDate(nextEnd);
                        if (nextEnd && !isWeekday(nextEnd)) {
                          setErrorMsg('End Booking Date must be a weekday (Monday to Friday).');
                        } else {
                          setErrorMsg('');
                        }
                      }}
                      className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
                    />
                  </label>
                  {endDate && isValidDateStr(endDate) && (
                    <span
                      className={`font-body text-body-sm ${
                        isWeekday(endDate) && selectedMultiDates.length > 0
                          ? 'text-ceva-blue font-medium'
                          : 'text-light-error font-medium'
                      }`}
                    >
                      {!isWeekday(endDate)
                        ? `${formatDisplayDate(endDate)} (Weekend — Mon–Fri only)`
                        : selectedMultiDates.length > 0
                          ? `Covers ${selectedMultiDates.length} working days (Mon–Fri, weekends skipped): ${formatShortDate(
                              selectedMultiDates[0]
                            )} – ${formatShortDate(selectedMultiDates[selectedMultiDates.length - 1])}`
                          : 'Select an End Booking Date after the start date.'}
                    </span>
                  )}
                </div>
              )}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">Start Time (WIB)</span>
              <select
                value={startHour}
                onChange={(e) => {
                  const nextStart = Number(e.target.value);
                  setStartHour(nextStart);
                  if (endHour <= nextStart) {
                    setEndHour(Math.min(nextStart + 0.5, 17));
                  }
                  setErrorMsg('');
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {formatHour(h)} WIB
                  </option>
                ))}
              </select>
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">End Time (WIB)</span>
              <select
                value={endHour}
                onChange={(e) => {
                  setEndHour(Number(e.target.value));
                  setErrorMsg('');
                }}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 font-mono text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              >
                {END_HOURS.filter((h) => h > startHour).map((h) => (
                  <option key={h} value={h}>
                    {formatHour(h)} WIB
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1.5">
            <span className="font-label text-label-md text-ceva-navy">Meeting Agenda</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
              placeholder="e.g. Operations Weekly Review"
              className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
            />
          </label>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">Requestor Name</span>
              <input
                type="text"
                value={requestor}
                onChange={(e) => setRequestor(e.target.value)}
                required
                placeholder="Full name"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              />
            </label>

            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">Requestor Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                placeholder="name@cevalogistics.com"
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2 text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              />
            </label>
          </div>

          {isEditing && currentAdmin && (
            <label className="flex flex-col gap-1.5">
              <span className="font-label text-label-md text-ceva-navy">Booking Status</span>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as BookingStatus)}
                className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3 py-2 text-body-md text-light-on-surface focus:border-ceva-blue focus:ring-2 focus:ring-ceva-blue/20 outline-none"
              >
                <option value="pending">Placeholder Booking (Pending Approval)</option>
                <option value="approved">Booked (Approved &amp; Locked)</option>
              </select>
            </label>
          )}

          <div className="px-3.5 py-2.5 rounded bg-light-brown-soft/70 border border-light-brown/50 text-body-sm text-on-light-brown flex items-start gap-2">
            <span className="material-symbols-outlined text-[18px] text-ceva-blue shrink-0 mt-0.5" aria-hidden="true">
              mail
            </span>
            {isEditing ? (
              <span>
                Saving changes automatically emails{' '}
                <span className="font-medium">{email || 'the requestor'}</span> (CC: Admins) with the updated schedule.
              </span>
            ) : (
              <span>
                {currentAdmin
                  ? 'Booked directly as Admin (status: Booked) and notifies '
                  : 'Submitted as a Placeholder Booking requiring Admin approval to lock as Booked. Emails '}
                <span className="font-medium">{ADMIN_NOTIFICATION_EMAILS.join(', ')}</span> (CC: Requestor email).
              </span>
            )}
          </div>

          <footer className="pt-3 border-t border-light-outline-variant flex items-center justify-between gap-3">
            <div>
              {isEditing && currentAdmin && onDeleteBooking && initialState.editingBooking && (
                <button
                  type="button"
                  onClick={() => {
                    onDeleteBooking(initialState.editingBooking!.id);
                    onClose();
                  }}
                  className="px-3.5 py-2 rounded bg-light-error-container text-light-on-error-container font-label text-label-md hover:bg-ceva-red hover:text-on-ceva-red transition-colors whitespace-nowrap"
                >
                  Delete Booking
                </button>
              )}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded border border-light-outline-variant bg-light-surface-container-lowest text-light-on-surface font-label text-label-lg hover:bg-light-surface-container transition-colors whitespace-nowrap"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded bg-ceva-red text-on-ceva-red font-label text-label-lg hover:bg-light-tertiary transition-colors whitespace-nowrap"
              >
                {isEditing ? 'Save Changes' : 'Submit Booking'}
              </button>
            </div>
          </footer>
        </form>
      </div>
    </div>
  );
}
