import { useState } from 'react';
import {
  DAY_SHORT,
  formatHour,
  getRoomById,
  isRoomBusyAtHour,
  ROOMS,
  STITCH_IMAGES,
  TODAY_DAY_INDEX,
} from '../data/rooms';
import type { Booking, DashboardTab } from '../types';
import { RoomImage } from './RoomImage';

interface DashboardViewProps {
  bookings: Booking[];
  currentAdmin: string | null;
  currentWibHour: number;
  onOpenRoomDetail: (roomId: string) => void;
  onOpenWeeklyCalendar: (roomId?: string) => void;
  onOpenBookingModal: (roomId: string) => void;
  onApproveBooking: (id: string) => void;
  onEditBooking: (booking: Booking) => void;
  onDeleteBooking: (id: string) => void;
}

export function DashboardView({
  bookings,
  currentAdmin,
  currentWibHour,
  onOpenRoomDetail,
  onOpenWeeklyCalendar,
  onOpenBookingModal,
  onApproveBooking,
  onEditBooking,
  onDeleteBooking,
}: DashboardViewProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('today');

  const todayBookings = bookings
    .filter((b) => b.dayIndex === TODAY_DAY_INDEX)
    .sort((a, b) => a.startHour - b.startHour);

  const busyRoomCount = ROOMS.filter((room) =>
    isRoomBusyAtHour(bookings, room.id, TODAY_DAY_INDEX, currentWibHour)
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
              CEVA Air Ocean Indonesia - Head Office Blugreen • 08:00 AM – 05:00 PM WIB
            </span>
            <h2 className="font-headline text-headline-md text-light-on-primary">
              Meeting Room Schedule Dashboard
            </h2>
            <p className="font-body text-body-md text-light-on-primary-container">
              Monitor today&apos;s availability across 9 meeting rooms and view the 1-week schedule summary (Monday–Sunday, Jakarta Time).
            </p>
          </div>

          <div className="flex flex-row md:flex-col justify-between items-center md:items-end gap-4 shrink-0">
            <img
              src="/assets/aistudio/CEVA_WhiteRed_33a480fb.png"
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
            <p className="font-headline text-headline-lg text-ceva-navy tabular-nums">{bookings.length}</p>
            <p className="font-body text-body-sm text-light-on-surface-variant">Monday – Sunday (WIB)</p>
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
            <p className="font-body text-body-sm text-light-on-surface-variant">Jakarta Time Zone (WIB)</p>
          </div>
        </article>
      </section>

      {/* View 1: Today's Room Grid (9 Rooms) */}
      {activeTab === 'today' ? (
        <section className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <h2 className="font-headline text-headline-md text-ceva-navy">Today&apos;s Meeting Room Status</h2>
            <span className="font-mono text-label-md text-light-on-surface-variant">Tuesday, 1 Dec 2026</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {ROOMS.map((room) => {
              const roomToday = todayBookings.filter((b) => b.roomId === room.id);
              const isBusyNow = isRoomBusyAtHour(bookings, room.id, TODAY_DAY_INDEX, currentWibHour);

              return (
                <article
                  key={room.id}
                  className="h-full bg-light-surface-container-lowest border border-light-outline-variant rounded-md overflow-hidden flex flex-col justify-between hover:border-ceva-blue transition-colors duration-150 shadow-sm"
                >
                  <div
                    onClick={() => onOpenRoomDetail(room.id)}
                    className="relative h-32 w-full bg-ceva-navy overflow-hidden cursor-pointer group"
                  >
                    <RoomImage
                      src={room.photo}
                      alt={`${room.name} Meeting Room`}
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                    <div className="absolute top-2.5 right-2.5">
                      {isBusyNow ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                          <span>In Use</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm shadow-sm">
                          <span className="w-1.5 h-1.5 rounded-full bg-success" />
                          <span>Available</span>
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div className="flex flex-col gap-3">
                      <header className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-headline text-title-lg text-ceva-navy">{room.name}</h3>
                          <p className="font-mono text-mono-md text-light-on-surface-variant">{room.capacity}</p>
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
                              className="flex items-center justify-between text-body-sm bg-light-surface-container-low px-2.5 py-1.5 rounded"
                            >
                              <span className="font-medium text-ceva-navy truncate pr-2">{b.title}</span>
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

                    <footer className="pt-3 border-t border-light-outline-variant/60 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => onOpenRoomDetail(room.id)}
                        className="font-label text-label-sm text-ceva-blue hover:text-ceva-navy transition-colors whitespace-nowrap"
                      >
                        Room Details
                      </button>
                      <button
                        type="button"
                        onClick={() => onOpenBookingModal(room.id)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded bg-ceva-navy text-light-on-primary font-label text-label-md hover:bg-ceva-blue transition-colors duration-150 whitespace-nowrap"
                      >
                        <span className="material-symbols-outlined text-[16px]" aria-hidden="true">
                          calendar_add_on
                        </span>
                        <span>Book Room</span>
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
                  {DAY_SHORT.map((day, idx) => (
                    <th
                      key={day}
                      className={`py-3 px-3 font-label text-label-md ${
                        idx >= 5 ? 'text-light-on-surface-variant' : 'text-ceva-navy'
                      } ${idx === TODAY_DAY_INDEX ? 'bg-light-secondary-container/40' : ''}`}
                    >
                      {day}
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
                    {[0, 1, 2, 3, 4, 5, 6].map((dayIdx) => {
                      const dayItems = bookings.filter((b) => b.roomId === room.id && b.dayIndex === dayIdx);
                      return (
                        <td
                          key={dayIdx}
                          className={`py-3 px-3 ${dayIdx === TODAY_DAY_INDEX ? 'bg-light-secondary-container/20' : ''}`}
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
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                            Approved
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                            Pending Approval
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
