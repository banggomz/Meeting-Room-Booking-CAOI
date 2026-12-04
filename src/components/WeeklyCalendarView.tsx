import { useState } from 'react';
import {
  addDays,
  formatDayName,
  formatDisplayDate,
  formatHour,
  formatShortDate,
  formatWeekRangeLabel,
  getDefaultBookingDateStr,
  getMaxBookingDateStr,
  getMondayOfWeek,
  getRoomById,
  getWeekDates,
  HOURS,
  ROOMS,
} from '../data/rooms';
import type { Booking } from '../types';

interface WeeklyCalendarViewProps {
  bookings: Booking[];
  selectedRoomFilter: string;
  currentAdmin: string | null;
  todayWibDate: string;
  toastMessage: string | null;
  toastMailto: string | null;
  onDismissToast: () => void;
  onChangeRoomFilter: (roomFilter: string) => void;
  onBackToDashboard: () => void;
  onOpenRoomDetail: (roomId: string) => void;
  onClickEmptySlot: (roomId: string, dateStr: string, hour: number) => void;
  onEditBooking: (booking: Booking) => void;
}

export function WeeklyCalendarView({
  bookings,
  selectedRoomFilter,
  currentAdmin,
  todayWibDate,
  toastMessage,
  toastMailto,
  onDismissToast,
  onChangeRoomFilter,
  onBackToDashboard,
  onOpenRoomDetail,
  onClickEmptySlot,
  onEditBooking,
}: WeeklyCalendarViewProps) {
  const defaultWeekMonday = getMondayOfWeek(getDefaultBookingDateStr(todayWibDate));
  const maxBookingDate = getMaxBookingDateStr(todayWibDate);
  const maxWeekMonday = getMondayOfWeek(maxBookingDate);

  const [weekMonday, setWeekMonday] = useState<string>(defaultWeekMonday);
  const [inspectingBooking, setInspectingBooking] = useState<Booking | null>(null);

  const weekDates = getWeekDates(weekMonday);
  const weekRangeLabel = formatWeekRangeLabel(weekMonday);
  const isAtCurrentWeek = weekMonday === defaultWeekMonday;
  const canGoNextWeek = addDays(weekMonday, 7) <= maxWeekMonday;

  const activeRoom = selectedRoomFilter === 'all' ? null : getRoomById(selectedRoomFilter);
  const filteredBookings =
    selectedRoomFilter === 'all'
      ? bookings
      : bookings.filter((b) => {
          if (b.roomId === selectedRoomFilter) return true;
          return activeRoom?.linkedRooms?.includes(b.roomId) ?? false;
        });

  const targetBookingRoomId = selectedRoomFilter === 'all' ? ROOMS[0].id : selectedRoomFilter;
  const createBookingDate = weekDates.includes(todayWibDate)
    ? todayWibDate
    : weekMonday < todayWibDate
      ? getDefaultBookingDateStr(todayWibDate)
      : weekMonday;

  return (
    <div className="flex flex-col gap-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div role="status" className="w-full">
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
                onClick={onDismissToast}
                aria-label="Close notification"
                className="text-on-success-container hover:opacity-75 transition-opacity"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={onBackToDashboard}
            className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-ceva-navy font-label text-label-md hover:border-ceva-blue shadow-sm transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              arrow_back
            </span>
            <span>Dashboard</span>
          </button>

          <div>
            <span className="font-headline text-[11px] font-extrabold tracking-wider text-ceva-red uppercase">
              MEETING ROOM BOOKING CAOI
            </span>
            <h1 className="font-headline text-headline-md text-ceva-navy">
              Weekly Booking Calendar (WIB)
            </h1>
            <p className="font-body text-body-sm text-light-on-surface-variant">
              {weekRangeLabel} (Mon–Fri) • Click an empty 30-min slot to book directly (up to 1 year ahead)
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {activeRoom && (
            <button
              type="button"
              onClick={() => onOpenRoomDetail(activeRoom.id)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded bg-light-brown-soft border border-light-brown/60 text-on-light-brown font-label text-label-md hover:bg-light-brown transition-colors whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[17px]" aria-hidden="true">
                meeting_room
              </span>
              <span>{activeRoom.name} Details</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onClickEmptySlot(targetBookingRoomId, createBookingDate, 11)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-ceva-red text-on-ceva-red font-label text-label-md hover:bg-light-tertiary shadow-sm transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Create Booking</span>
          </button>
        </div>
      </div>

      {/* Week Navigation Bar (< Previous Week / Date Range / > Next Week) + Room Filter Pills */}
      <div className="flex flex-col gap-3">
        <div className="flex flex-wrap items-center justify-between gap-3 bg-light-surface-container-lowest border border-light-outline-variant rounded-md px-4 py-2.5 shadow-sm">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWeekMonday((prev) => addDays(prev, -7))}
              aria-label="Previous week"
              title="Previous Week"
              className="inline-flex items-center justify-center w-9 h-9 rounded border border-light-outline-variant bg-light-surface-container-low text-ceva-navy hover:border-ceva-blue hover:bg-light-secondary-container/40 transition-colors font-bold text-base"
            >
              &lt;
            </button>

            <div className="px-3 py-1.5 rounded bg-light-surface-container-low border border-light-outline-variant/70 flex items-center gap-2">
              <span className="material-symbols-outlined text-[18px] text-ceva-blue" aria-hidden="true">
                date_range
              </span>
              <span className="font-headline text-title-md text-ceva-navy tabular-nums whitespace-nowrap">
                {weekRangeLabel}
              </span>
            </div>

            <button
              type="button"
              disabled={!canGoNextWeek}
              onClick={() => setWeekMonday((prev) => addDays(prev, 7))}
              aria-label="Next week"
              title="Next Week"
              className={`inline-flex items-center justify-center w-9 h-9 rounded border font-bold text-base transition-colors ${
                canGoNextWeek
                  ? 'border-light-outline-variant bg-light-surface-container-low text-ceva-navy hover:border-ceva-blue hover:bg-light-secondary-container/40'
                  : 'border-light-outline-variant/50 bg-light-surface-container text-light-on-surface-variant/40 cursor-not-allowed'
              }`}
            >
              &gt;
            </button>
          </div>

          <div className="flex items-center gap-2">
            {!isAtCurrentWeek && (
              <button
                type="button"
                onClick={() => setWeekMonday(defaultWeekMonday)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded border border-ceva-blue/40 bg-light-secondary-container/40 text-ceva-navy font-label text-label-sm hover:bg-light-secondary-container transition-colors whitespace-nowrap"
              >
                <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                  today
                </span>
                <span>Current Week</span>
              </button>
            )}
            <span className="font-mono text-body-sm text-light-on-surface-variant">
              Bookable up to {formatShortDate(maxBookingDate)} {maxBookingDate.slice(0, 4)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onChangeRoomFilter('all')}
            className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
              selectedRoomFilter === 'all'
                ? 'bg-ceva-navy text-light-on-primary border-ceva-navy'
                : 'bg-light-surface-container-lowest text-ceva-navy border-light-outline-variant hover:border-ceva-blue'
            }`}
          >
            All Rooms (9)
          </button>
          {ROOMS.map((room) => (
            <button
              key={room.id}
              type="button"
              onClick={() => onChangeRoomFilter(room.id)}
              className={`px-3.5 py-1.5 rounded-full border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                selectedRoomFilter === room.id
                  ? 'bg-ceva-navy text-light-on-primary border-ceva-navy'
                  : 'bg-light-surface-container-lowest text-ceva-navy border-light-outline-variant hover:border-ceva-blue'
              }`}
            >
              {room.name}
            </button>
          ))}
        </div>
      </div>

      {/* Outlook-Style 5-Day Half-Hour Matrix (Mon-Fri) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-x-auto">
        <div className="min-w-[820px]">
          {/* Day Headers */}
          <div className="grid grid-cols-[104px_repeat(5,minmax(140px,1fr))] bg-light-surface-container-low border-b border-light-outline-variant">
            <div className="py-3 px-3 font-mono text-label-sm text-light-on-surface-variant border-r border-light-outline-variant/60 flex items-center justify-center">
              WIB
            </div>
            {weekDates.map((dateStr) => {
              const isToday = dateStr === todayWibDate;
              return (
                <div
                  key={dateStr}
                  className={`py-2.5 px-3 border-r last:border-r-0 border-light-outline-variant/60 flex flex-col items-center ${
                    isToday ? 'bg-ceva-navy text-light-on-primary' : 'text-ceva-navy'
                  }`}
                >
                  <span className="font-headline text-label-md">{formatDayName(dateStr)}</span>
                  <span
                    className={`font-mono text-body-sm ${
                      isToday ? 'text-light-on-primary-container' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {formatShortDate(dateStr)}
                  </span>
                </div>
              );
            })}
          </div>

          {/* 30-Minute Rows */}
          <div className="divide-y divide-light-outline-variant/60">
            {HOURS.map((hour) => (
              <div
                key={hour}
                className="grid grid-cols-[104px_repeat(5,minmax(140px,1fr))] min-h-[56px]"
              >
                <div className="py-2 px-2 font-mono text-body-sm text-light-on-surface-variant tabular-nums border-r border-light-outline-variant/60 flex items-center justify-center bg-light-surface-container-low/40 whitespace-nowrap">
                  {formatHour(hour)}
                </div>

                {weekDates.map((dateStr) => {
                  const slotBookings = filteredBookings.filter(
                    (b) => b.date === dateStr && hour >= b.startHour && hour < b.endHour
                  );
                  const isToday = dateStr === todayWibDate;
                  const isBookableDate = dateStr >= todayWibDate && dateStr <= maxBookingDate;

                  return (
                    <div
                      key={dateStr}
                      className={`p-1.5 border-r last:border-r-0 border-light-outline-variant/50 flex flex-col gap-1 transition-colors ${
                        isToday ? 'bg-light-secondary-container/10' : ''
                      } ${
                        slotBookings.length === 0 && isBookableDate
                          ? 'hover:bg-light-brown-soft/35 cursor-pointer group'
                          : ''
                      }`}
                      onClick={() => {
                        if (slotBookings.length === 0 && isBookableDate) {
                          onClickEmptySlot(targetBookingRoomId, dateStr, hour);
                        }
                      }}
                    >
                      {slotBookings.length === 0 ? (
                        isBookableDate ? (
                          <div className="flex-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-ceva-red/10 text-ceva-red font-label text-body-sm">
                              <span className="material-symbols-outlined text-[14px]">add</span>
                              Book
                            </span>
                          </div>
                        ) : null
                      ) : (
                        slotBookings.map((b) => {
                          const bRoom = getRoomById(b.roomId);
                          const isLinked =
                            selectedRoomFilter !== 'all' && b.roomId !== selectedRoomFilter;
                          const isBooked = b.status === 'approved';

                          return (
                            <button
                              key={b.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (currentAdmin) {
                                  onEditBooking(b);
                                } else {
                                  setInspectingBooking(b);
                                }
                              }}
                              className={`w-full text-left px-2 py-1.5 rounded border text-body-sm transition-colors ${
                                isBooked
                                  ? 'bg-light-secondary-container border-ceva-blue/40 text-light-on-secondary-container hover:bg-ceva-blue hover:text-white'
                                  : isLinked
                                    ? 'bg-warning-container/75 border-warning/50 text-on-warning-container hover:bg-warning-container'
                                    : 'bg-warning-container/80 border-dashed border-warning text-on-warning-container hover:bg-warning-container'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1 mb-0.5">
                                <span
                                  className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-label font-semibold leading-none ${
                                    isBooked
                                      ? 'bg-ceva-navy text-white'
                                      : 'bg-warning/20 text-on-warning-container border border-warning/40'
                                  }`}
                                >
                                  {isBooked && (
                                    <span className="material-symbols-outlined text-[11px]" aria-hidden="true">
                                      lock
                                    </span>
                                  )}
                                  <span>{isBooked ? 'Booked' : 'Placeholder Booking'}</span>
                                </span>
                              </div>
                              <div className="font-label text-body-sm font-semibold truncate">
                                {b.title}
                              </div>
                              <div className="flex items-center justify-between gap-1 text-[11px] opacity-85 truncate">
                                <span className="truncate">{bRoom.name}</span>
                                <span className="font-mono shrink-0 tabular-nums">
                                  {formatHour(b.startHour)}–{formatHour(b.endHour)}
                                </span>
                              </div>
                            </button>
                          );
                        })
                      )}
                    </div>
                  );
                })}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Read-only Inspection Dialog for Non-Admin Users */}
      {inspectingBooking && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ceva-navy/50 backdrop-blur-[1px]"
          onClick={(e) => {
            if (e.target === e.currentTarget) setInspectingBooking(null);
          }}
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-md rounded-md bg-light-surface-container-lowest border border-light-outline-variant shadow-xl overflow-hidden">
            <header className="flex items-start justify-between gap-4 px-6 py-4 bg-gradient-to-r from-ceva-navy to-ceva-blue text-light-on-primary">
              <div>
                <h2 className="font-headline text-title-lg">Booking Details</h2>
                <p className="font-body text-body-sm text-light-on-primary-container">
                  {getRoomById(inspectingBooking.roomId).name} • {formatDisplayDate(inspectingBooking.date)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingBooking(null)}
                aria-label="Close dialog"
                className="p-1 rounded text-light-on-primary hover:bg-ceva-navy/40"
              >
                <span className="material-symbols-outlined text-[20px]">close</span>
              </button>
            </header>

            <div className="p-6 flex flex-col gap-3 text-body-md">
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Agenda</span>
                <p className="font-title text-title-md text-ceva-navy">{inspectingBooking.title}</p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Time (WIB)</span>
                <p className="font-mono text-ceva-navy tabular-nums">
                  {formatHour(inspectingBooking.startHour)} – {formatHour(inspectingBooking.endHour)} WIB
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Requestor</span>
                <p className="text-light-on-surface">
                  {inspectingBooking.requestor}
                  {inspectingBooking.email ? ` (${inspectingBooking.email})` : ''}
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Status</span>
                <p className="mt-0.5">
                  {inspectingBooking.status === 'approved' ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        lock
                      </span>
                      <span>Booked (Approved by Admin)</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                      <span>Placeholder Booking (Pending Admin Approval)</span>
                    </span>
                  )}
                </p>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const roomId = inspectingBooking.roomId;
                    setInspectingBooking(null);
                    onOpenRoomDetail(roomId);
                  }}
                  className="px-4 py-2 rounded border border-light-outline-variant text-ceva-navy font-label text-label-md hover:bg-light-surface-container"
                >
                  View Room Details
                </button>
                <button
                  type="button"
                  onClick={() => setInspectingBooking(null)}
                  className="px-4 py-2 rounded bg-ceva-navy text-light-on-primary font-label text-label-md hover:bg-ceva-blue"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
