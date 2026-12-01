import { useState } from 'react';
import {
  DAY_DATES_SHORT,
  DAYS,
  formatHour,
  getRoomById,
  HOURS,
  ROOMS,
  TODAY_DAY_INDEX,
} from '../data/rooms';
import type { Booking } from '../types';

interface WeeklyCalendarViewProps {
  bookings: Booking[];
  selectedRoomFilter: string;
  currentAdmin: string | null;
  toastMessage: string | null;
  toastMailto: string | null;
  onDismissToast: () => void;
  onChangeRoomFilter: (roomFilter: string) => void;
  onBackToDashboard: () => void;
  onOpenRoomDetail: (roomId: string) => void;
  onClickEmptySlot: (roomId: string, dayIndex: number, hour: number) => void;
  onEditBooking: (booking: Booking) => void;
}

export function WeeklyCalendarView({
  bookings,
  selectedRoomFilter,
  currentAdmin,
  toastMessage,
  toastMailto,
  onDismissToast,
  onChangeRoomFilter,
  onBackToDashboard,
  onOpenRoomDetail,
  onClickEmptySlot,
  onEditBooking,
}: WeeklyCalendarViewProps) {
  const [inspectingBooking, setInspectingBooking] = useState<Booking | null>(null);

  const activeRoom = selectedRoomFilter === 'all' ? null : getRoomById(selectedRoomFilter);
  const filteredBookings =
    selectedRoomFilter === 'all'
      ? bookings
      : bookings.filter((b) => {
          if (b.roomId === selectedRoomFilter) return true;
          return activeRoom?.linkedRooms?.includes(b.roomId) ?? false;
        });

  const targetBookingRoomId = selectedRoomFilter === 'all' ? ROOMS[0].id : selectedRoomFilter;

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
              30 Nov – 4 Dec 2026 (Mon–Fri) • Click an empty 30-min slot to book directly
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
            onClick={() => onClickEmptySlot(targetBookingRoomId, TODAY_DAY_INDEX, 11)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded bg-ceva-red text-on-ceva-red font-label text-label-md hover:bg-light-tertiary shadow-sm transition-colors whitespace-nowrap"
          >
            <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
              add
            </span>
            <span>Create Booking</span>
          </button>
        </div>
      </div>

      {/* Room Filter Pills */}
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

      {/* Outlook-Style 5-Day Half-Hour Matrix (Mon-Fri) */}
      <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-x-auto">
        <div className="min-w-[820px]">
          {/* Day Headers */}
          <div className="grid grid-cols-[104px_repeat(5,minmax(140px,1fr))] bg-light-surface-container-low border-b border-light-outline-variant">
            <div className="py-3 px-3 font-mono text-label-sm text-light-on-surface-variant border-r border-light-outline-variant/60 flex items-center justify-center">
              WIB
            </div>
            {DAYS.map((day, dayIdx) => {
              const isToday = dayIdx === TODAY_DAY_INDEX;
              return (
                <div
                  key={day}
                  className={`py-2.5 px-3 border-r last:border-r-0 border-light-outline-variant/60 flex flex-col items-center ${
                    isToday ? 'bg-ceva-navy text-light-on-primary' : 'text-ceva-navy'
                  }`}
                >
                  <span className="font-headline text-label-md">{day}</span>
                  <span
                    className={`font-mono text-body-sm ${
                      isToday ? 'text-light-on-primary-container' : 'text-light-on-surface-variant'
                    }`}
                  >
                    {DAY_DATES_SHORT[dayIdx]}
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

                {DAYS.map((_, dayIdx) => {
                  const slotBookings = filteredBookings.filter(
                    (b) => b.dayIndex === dayIdx && hour >= b.startHour && hour < b.endHour
                  );
                  const isToday = dayIdx === TODAY_DAY_INDEX;

                  return (
                    <div
                      key={dayIdx}
                      className={`p-1.5 border-r last:border-r-0 border-light-outline-variant/50 flex flex-col gap-1 transition-colors ${
                        isToday ? 'bg-light-secondary-container/10' : ''
                      } ${slotBookings.length === 0 ? 'hover:bg-light-brown-soft/35 cursor-pointer group' : ''}`}
                      onClick={() => {
                        if (slotBookings.length === 0) {
                          onClickEmptySlot(targetBookingRoomId, dayIdx, hour);
                        }
                      }}
                    >
                      {slotBookings.length === 0 ? (
                        <div className="flex-1 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-ceva-red/10 text-ceva-red font-label text-body-sm">
                            <span className="material-symbols-outlined text-[14px]">add</span>
                            Book
                          </span>
                        </div>
                      ) : (
                        slotBookings.map((b) => {
                          const bRoom = getRoomById(b.roomId);
                          const isLinked =
                            selectedRoomFilter !== 'all' && b.roomId !== selectedRoomFilter;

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
                                isLinked
                                  ? 'bg-warning-container/70 border-warning/40 text-on-warning-container hover:bg-warning-container'
                                  : 'bg-light-secondary-container border-ceva-blue/30 text-light-on-secondary-container hover:bg-ceva-blue hover:text-white'
                              }`}
                            >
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
                  {getRoomById(inspectingBooking.roomId).name} • {DAYS[inspectingBooking.dayIndex]},{' '}
                  {DAY_DATES_SHORT[inspectingBooking.dayIndex]} 2026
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
                  {inspectingBooking.requestor} ({inspectingBooking.email})
                </p>
              </div>
              <div>
                <span className="font-label text-label-sm text-light-on-surface-variant">Status</span>
                <p className="font-medium text-ceva-navy">
                  {inspectingBooking.status === 'approved' ? 'Approved' : 'Pending Approval'}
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
