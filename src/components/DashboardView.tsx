import { useState } from 'react';
import {
  formatDayShort,
  formatDisplayDate,
  formatHour,
  formatShortDate,
  getDefaultBookingDateStr,
  getMondayOfWeek,
  getRoomById,
  getWeekDates,
  isRoomBusyAtHour,
  ROOMS,
  STITCH_IMAGES,
} from '../data/rooms';
import type { Booking, DashboardTab } from '../types';
import { RoomImage } from './RoomImage';

interface DashboardViewProps {
  bookings: Booking[];
  currentAdmin: string | null;
  currentWibHour: number;
  todayWibDate: string;
  onOpenRoomDetail: (roomId: string) => void;
  onOpenWeeklyCalendar: (roomId?: string) => void;
  onApproveBooking: (id: string) => void;
  onEditBooking: (booking: Booking) => void;
  onDeleteBooking: (id: string) => void;
}

export function DashboardView({
  bookings,
  currentAdmin,
  currentWibHour,
  todayWibDate,
  onOpenRoomDetail,
  onOpenWeeklyCalendar,
  onApproveBooking,
  onEditBooking,
  onDeleteBooking,
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('today');

  const activeWeekMonday = getMondayOfWeek(getDefaultBookingDateStr(todayWibDate));
  const currentWeekDates = getWeekDates(activeWeekMonday);

  const todayBookings = bookings
    .filter((b) => b.date === todayWibDate)
    .sort((a, b) => a.startHour - b.startHour);

  const thisWeekBookings = bookings.filter((b) => currentWeekDates.includes(b.date));

  const busyRoomCount = ROOMS.filter((room) =>
    isRoomBusyAtHour(bookings, room.id, todayWibDate, currentWibHour)
  ).length;
  const availableCount = ROOMS.length - busyRoomCount;

  return (
    <div className="flex flex-col gap-8">
      {/* Visual Hero Banner with CEVA Room Photo */}
      <section className="relative rounded-lg overflow-hidden shadow-md border border-light-brown/60 bg-ceva-navy text-light-on-primary">
        <RoomImage
          src={STITCH_IMAGES.boardroomLarge}
          alt="CEVA Air Ocean Indonesia Meeting Room"
          className="absolute inset-0 w-full h-full object-cover opacity-35"
        />
        <div className="relative z-10 bg-gradient-to-r from-ceva-navy/95 via-ceva-navy/80 to-ceva-blue/70 p-6 md:p-8 flex flex-col md:flex-row md:items-stretch justify-between gap-6">
          <div className="flex flex-col gap-2 max-w-3xl">
            <h1 className="font-headline text-3xl sm:text-4xl font-extrabold tracking-tight text-white uppercase">
              MEETING ROOM BOOKING CAOI
            </h1>
            <span className="inline-flex items-center gap-1.5 self-start px-3 py-1 rounded-full bg-light-brown-soft text-on-light-brown font-label text-label-sm">
              CEVA Air Ocean Indonesia - Head Office Blugreen • Mon–Fri, 08:00 AM – 05:00 PM WIB
            </span>
            <h2 className="font-headline text-headline-md text-light-on-primary">
              Meeting Room Schedule Dashboard
            </h2>
            <p className="font-body text-body-md text-light-on-primary-container">
              Monitor today&apos;s availability across 9 meeting rooms and view the 1-week schedule summary (Monday–Friday, Jakarta Time).
            </p>
          </div>

          <div className="flex flex-row md:flex-col justify-between items-center md:items-end gap-4 shrink-0">
            <img
              src={`${import.meta.env.BASE_URL}assets/aistudio/CEVA_WhiteRed_33a480fb.png`}
              alt="CEVA Logistics"
              className="h-14 sm:h-16 md:h-20 w-auto object-contain select-none"
            />

            <div className="inline-flex rounded border border-light-on-primary/30 bg-ceva-navy/85 p-1">
              <button
                type="button"
                onClick={() => setActiveTab('today')}
                className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors duration-150 ${
                  activeTab === 'today'
                    ? 'bg-ceva-red text-on-ceva-red shadow-sm'
                    : 'text-light-on-primary hover:bg-ceva-blue/40'
                }`}
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('week')}
                className={`px-3.5 py-1.5 rounded font-label text-label-md whitespace-nowrap transition-colors duration-150 ${
                  activeTab === 'week'
                    ? 'bg-ceva-red text-on-ceva-red shadow-sm'
                    : 'text-light-on-primary hover:bg-ceva-blue/40'
                }`}
              >
                1-Week Summary
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* KPI Summary Row */}
      <section aria-label="Today's Metrics Summary" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 items-stretch">
        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Today&apos;s Bookings</h2>
            <span className="material-symbols-outlined text-ceva-blue text-[20px]" aria-hidden="true">
              event_note
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-ceva-navy tabular-nums">{todayBookings.length}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Active schedules today</p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Available Rooms</h2>
            <span className="material-symbols-outlined text-success text-[20px]" aria-hidden="true">
              check_circle
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-ceva-navy tabular-nums">
              {availableCount} / {ROOMS.length}
            </p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Ready for direct booking</p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Weekly Bookings</h2>
            <span className="material-symbols-outlined text-ceva-blue text-[20px]" aria-hidden="true">
              date_range
            </span>
          </header>
          <div>
            <p className="font-headline text-headline-lg text-ceva-navy tabular-nums">{thisWeekBookings.length}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">This week (Mon–Fri WIB)</p>
          </div>
        </article>

        <article className="h-full bg-light-surface-container-lowest border border-light-outline-variant/70 rounded-md p-5 shadow-sm flex flex-col justify-between gap-2">
          <header className="flex items-center justify-between gap-2">
            <h2 className="font-label text-label-md text-light-on-surface-variant">Operating Hours</h2>
            <span className="material-symbols-outlined text-ceva-red text-[20px]" aria-hidden="true">
              schedule
            </span>
          </header>
          <div>
            <p className="font-mono text-title-lg text-ceva-navy tabular-nums">08:00 AM – 05:00 PM</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Monday – Friday (WIB)</p>
          </div>
        </article>
      </section>

      {/* View 1: Today's Room Grid (9 Rooms) */}
      {activeTab === 'today' ? (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-ceva-navy">Today&apos;s Meeting Room Status</h2>
            <span className="font-mono text-label-md text-light-on-surface-variant">
              {formatDisplayDate(todayWibDate)}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {ROOMS.map((room) => {
              const roomToday = todayBookings.filter((b) => b.roomId === room.id);
              const isBusyNow = isRoomBusyAtHour(bookings, room.id, todayWibDate, currentWibHour);

              return (
                <article
                  key={room.id}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between hover:border-ceva-blue transition-colors duration-150 shadow-sm"
                >
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3">
                      <header className="flex items-start justify-between gap-3">
                        <button
                          type="button"
                          onClick={() => onOpenRoomDetail(room.id)}
                          className="text-left group min-w-0"
                        >
                          <h3 className="font-headline text-title-lg text-ceva-navy group-hover:text-ceva-blue transition-colors">
                            {room.name}
                          </h3>
                          <p className="font-mono text-mono-md text-light-on-surface-variant">{room.capacity}</p>
                        </button>
                        <div className="shrink-0">
                          {isBusyNow ? (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                              <span>In Use</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                              <span className="w-1.5 h-1.5 rounded-full bg-success" />
                              <span>Available</span>
                            </span>
                          )}
                        </div>
                      </header>

                      <div className="flex items-center gap-1.5 text-body-sm text-light-on-surface-variant">
                        <span className="material-symbols-outlined text-[16px] text-ceva-blue shrink-0" aria-hidden="true">
                          tv
                        </span>
                        <span>{room.facilities}</span>
                      </div>

                      <div className="flex flex-col gap-1.5 pt-1">
                        {roomToday.length > 0 ? (
                          roomToday.map((b) => (
                            <div
                              key={b.id}
                              className="flex items-center justify-between gap-2 text-body-sm bg-light-surface-container-low px-2.5 py-1.5 rounded"
                            >
                              <div className="flex items-center gap-1.5 min-w-0">
                                <span
                                  className={`px-1.5 py-0.5 rounded text-[10px] font-label font-semibold shrink-0 ${
                                    b.status === 'approved'
                                      ? 'bg-success-container text-on-success-container'
                                      : 'bg-warning-container text-on-warning-container'
                                  }`}
                                >
                                  {b.status === 'approved' ? 'Booked' : 'Placeholder'}
                                </span>
                                <span className="font-medium text-ceva-navy truncate">{b.title}</span>
                              </div>
                              <span className="font-mono text-light-on-surface-variant shrink-0 tabular-nums">
                                {formatHour(b.startHour)} – {formatHour(b.endHour)}
                              </span>
                            </div>
                          ))
                        ) : (
                          <p className="font-body text-body-sm text-light-on-surface-variant italic">
                            No bookings scheduled today (08:00 AM – 05:00 PM WIB)
                          </p>
                        )}
                      </div>
                    </div>

                    <footer className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRoomDetail(room.id)}
                        className="inline-flex items-center gap-1 font-label text-label-sm text-ceva-blue hover:text-ceva-navy transition-colors whitespace-nowrap"
                      >
                        <span>Room Details</span>
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          arrow_forward
                        </span>
                      </button>
                    </footer>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      ) : (
        /* View 2: 1-Week Summary by Room */
        <section className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-ceva-navy">
              1-Week Schedule Summary by Room
            </h2>
            <button
              type="button"
              onClick={() => onOpenWeeklyCalendar()}
              className="inline-flex items-center gap-1.5 text-ceva-blue hover:text-ceva-navy font-label text-label-md transition-colors whitespace-nowrap"
            >
              <span>Open Full Weekly Calendar</span>
              <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                arrow_forward
              </span>
            </button>
          </div>

          <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                  <th className="py-3 px-4 font-label text-label-md text-ceva-navy">Meeting Room</th>
                  {currentWeekDates.map((dateStr) => (
                    <th
                      key={dateStr}
                      className={`py-3 px-3 font-label text-label-md text-ceva-navy ${
                        dateStr === todayWibDate ? 'bg-light-secondary-container/40' : ''
                      }`}
                    >
                      <div>{formatDayShort(dateStr)}</div>
                      <div className="font-mono text-[11px] font-normal text-light-on-surface-variant">
                        {formatShortDate(dateStr)}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-light-outline-variant/60">
                {ROOMS.map((room) => (
                  <tr key={room.id} className="hover:bg-light-surface-container-low/50">
                    <td className="py-3 px-4">
                      <button
                        type="button"
                        onClick={() => onOpenRoomDetail(room.id)}
                        className="text-left group"
                      >
                        <div className="font-title text-title-md text-ceva-navy group-hover:text-ceva-blue transition-colors">
                          {room.name}
                        </div>
                        <div className="font-mono text-body-sm text-light-on-surface-variant">{room.capacity}</div>
                      </button>
                    </td>
                    {currentWeekDates.map((dateStr) => {
                      const dayItems = bookings.filter((b) => b.roomId === room.id && b.date === dateStr);
                      return (
                        <td
                          key={dateStr}
                          className={`py-3 px-3 ${dateStr === todayWibDate ? 'bg-light-secondary-container/20' : ''}`}
                        >
                          {dayItems.length === 0 ? (
                            <span className="text-body-sm text-light-on-surface-variant">—</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => onOpenWeeklyCalendar(room.id)}
                              className="inline-flex items-center px-2 py-0.5 rounded bg-light-secondary-container text-light-on-secondary-container hover:bg-ceva-blue hover:text-white font-mono text-label-sm tabular-nums transition-colors whitespace-nowrap"
                            >
                              {dayItems.length} {dayItems.length === 1 ? 'booking' : 'bookings'}
                            </button>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* Today's Booking List Table */}
      <section className="flex flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <h2 className="font-headline text-headline-md text-ceva-navy">Today&apos;s Booking Schedule</h2>
          {currentAdmin && (
            <span className="font-body text-body-sm text-ceva-blue font-medium">
              Admin Mode Active ({currentAdmin}) — You can approve, modify, or delete bookings.
            </span>
          )}
        </div>

        <div className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-x-auto shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-light-surface-container-low border-b border-light-outline-variant">
                <th className="py-3 px-4 font-label text-label-md text-ceva-navy">Time (WIB)</th>
                <th className="py-3 px-4 font-label text-label-md text-ceva-navy">Meeting Room</th>
                <th className="py-3 px-4 font-label text-label-md text-ceva-navy">Meeting Agenda</th>
                <th className="py-3 px-4 font-label text-label-md text-ceva-navy">Requestor</th>
                <th className="py-3 px-4 font-label text-label-md text-ceva-navy">Status</th>
                <th className="py-3 px-4 font-label text-label-md text-ceva-navy text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-light-outline-variant/60">
              {todayBookings.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-6 px-4 text-center text-body-md text-light-on-surface-variant">
                    No bookings scheduled for today.
                  </td>
                </tr>
              ) : (
                todayBookings.map((b) => {
                  const room = getRoomById(b.roomId);
                  return (
                    <tr key={b.id} className="hover:bg-light-surface-container-low/50">
                      <td className="py-3 px-4 font-mono text-mono-md text-ceva-navy tabular-nums whitespace-nowrap">
                        {formatHour(b.startHour)} – {formatHour(b.endHour)} WIB
                      </td>
                      <td className="py-3 px-4 font-title text-title-md text-ceva-navy whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onOpenRoomDetail(room.id)}
                          className="hover:text-ceva-blue hover:underline text-left"
                        >
                          {room.name}
                        </button>
                      </td>
                      <td className="py-3 px-4 font-body text-body-md text-light-on-surface">{b.title}</td>
                      <td className="py-3 px-4">
                        <div className="font-body text-body-md text-light-on-surface">{b.requestor}</div>
                        <div className="font-body text-body-sm text-light-on-surface-variant">{b.email}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {b.status === 'approved' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                            <span className="material-symbols-outlined text-[13px]" aria-hidden="true">
                              lock
                            </span>
                            <span>Booked</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                            Placeholder Booking
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        {currentAdmin ? (
                          <div className="inline-flex items-center gap-2">
                            {b.status === 'pending' && (
                              <button
                                type="button"
                                onClick={() => onApproveBooking(b.id)}
                                className="px-2.5 py-1 rounded bg-success-container text-on-success-container font-label text-label-sm hover:bg-success hover:text-white transition-colors"
                              >
                                Approve
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => onEditBooking(b)}
                              className="px-2.5 py-1 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:bg-ceva-blue hover:text-white transition-colors"
                            >
                              Modify
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteBooking(b.id)}
                              className="px-2.5 py-1 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:bg-ceva-red hover:text-on-ceva-red transition-colors"
                            >
                              Delete
                            </button>
                          </div>
                        ) : (
                          <span className="font-body text-body-sm text-light-on-surface-variant">Locked</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
