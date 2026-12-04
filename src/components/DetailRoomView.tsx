import {
  formatDayShort,
  formatDisplayDate,
  formatHour,
  formatShortDate,
  getRoomById,
  HOURS,
  isRoomBusyAtHour,
  ROOMS,
} from '../data/rooms';
import type { Booking } from '../types';

interface DetailRoomViewProps {
  selectedRoomId: string;
  bookings: Booking[];
  currentAdmin: string | null;
  currentWibHour: number;
  todayWibDate: string;
  toastMessage: string | null;
  toastMailto: string | null;
  onDismissToast: () => void;
  onSelectRoom: (roomId: string) => void;
  onBackToDashboard: () => void;
  onOpenCalendarForRoom: (roomId: string) => void;
  onOpenQuickBooking: (roomId: string, startHour?: number) => void;
  onOpenAdminModal: () => void;
  onApproveBooking: (id: string) => void;
  onEditBooking: (booking: Booking) => void;
  onDeleteBooking: (id: string) => void;
}

export function DetailRoomView({
  selectedRoomId,
  bookings,
  currentAdmin,
  currentWibHour,
  todayWibDate,
  toastMessage,
  toastMailto,
  onDismissToast,
  onSelectRoom,
  onBackToDashboard,
  onOpenCalendarForRoom,
  onOpenQuickBooking,
  onOpenAdminModal,
  onApproveBooking,
  onEditBooking,
  onDeleteBooking,
}: DetailRoomViewProps) {
  const room = getRoomById(selectedRoomId);
  const todayBookings = bookings.filter(
    (b) => b.roomId === room.id && b.date === todayWibDate
  );
  const isBusyNow = isRoomBusyAtHour(bookings, room.id, todayWibDate, currentWibHour);
  const upcomingList = bookings
    .filter((b) => b.roomId === room.id && b.date >= todayWibDate)
    .sort((a, b) => a.date.localeCompare(b.date) || a.startHour - b.startHour);

  return (
    <div className="flex flex-col gap-6">
      {/* Notification Toast Banner */}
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

      {/* Back Navigation + Quick Room Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded bg-light-surface-container-lowest border border-light-outline-variant text-ceva-navy font-label text-label-md hover:border-ceva-blue shadow-sm transition-colors duration-150 whitespace-nowrap shrink-0"
        >
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">
            arrow_back
          </span>
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {ROOMS.map((r) => {
            const active = r.id === room.id;
            return (
              <button
                key={r.id}
                type="button"
                onClick={() => onSelectRoom(r.id)}
                className={`px-3 py-1.5 rounded-full border font-label text-label-sm whitespace-nowrap shrink-0 transition-colors ${
                  active
                    ? 'bg-ceva-navy text-light-on-primary border-ceva-navy'
                    : 'bg-light-surface-container-lowest text-ceva-navy border-light-outline-variant hover:border-ceva-blue'
                }`}
              >
                {r.name}
              </button>
            );
          })}
        </div>
      </div>

      {/* CEVA Logistics Blended Hero Detail Card */}
      <section className="relative rounded-lg overflow-hidden shadow-md border border-light-brown/60 bg-ceva-navy text-light-on-primary">
        <div className="relative z-10 bg-gradient-to-r from-ceva-navy via-ceva-blue/90 to-ceva-red/85 p-6 md:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="flex flex-col gap-3">
            <span className="font-headline text-label-lg font-extrabold tracking-wider text-light-brown-soft uppercase">
              MEETING ROOM BOOKING CAOI
            </span>
            <div className="flex flex-wrap items-center gap-3">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-light-brown-soft text-on-light-brown font-label text-label-sm shadow-sm">
                <span className="material-symbols-outlined text-[15px]" aria-hidden="true">
                  corporate_fare
                </span>
                <span>CEVA Air Ocean Indonesia - Head Office Blugreen</span>
              </span>

              {isBusyNow ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-warning-container text-on-warning-container font-label text-label-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-warning" />
                  <span>In Use Now</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                  <span className="w-1.5 h-1.5 rounded-full bg-success" />
                  <span>Available Now</span>
                </span>
              )}
            </div>

            <h1 className="font-headline text-display-md text-light-on-primary">{room.name}</h1>

            <div className="flex flex-wrap items-center gap-5 text-body-md text-light-on-primary">
              <div className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-light-brown" aria-hidden="true">
                  groups
                </span>
                <span className="font-mono">{room.capacity}</span>
              </div>
              <div className="inline-flex items-center gap-2">
                <span className="material-symbols-outlined text-[20px] text-light-brown" aria-hidden="true">
                  tv
                </span>
                <span>{room.facilities}</span>
              </div>
            </div>
          </div>

          {/* Key Actions */}
          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenQuickBooking(room.id)}
              className="inline-flex items-center gap-2 px-5 py-3 rounded bg-ceva-red text-on-ceva-red font-label text-label-lg shadow-md hover:bg-light-tertiary border border-light-on-primary/20 transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                calendar_add_on
              </span>
              <span>Book This Room</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenCalendarForRoom(room.id)}
              className="inline-flex items-center gap-2 px-4 py-3 rounded bg-ceva-navy/85 text-light-on-primary font-label text-label-lg border border-light-on-primary/30 hover:bg-ceva-navy transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                calendar_view_week
              </span>
              <span>1-Week Calendar</span>
            </button>

            <button
              type="button"
              onClick={onOpenAdminModal}
              className="inline-flex items-center gap-2 px-4 py-3 rounded bg-light-brown-soft text-on-light-brown font-label text-label-lg hover:bg-light-brown transition-colors duration-150 whitespace-nowrap"
            >
              <span className="material-symbols-outlined text-[20px]" aria-hidden="true">
                edit_calendar
              </span>
              <span>{currentAdmin ? 'Admin Mode Active' : 'Manage (Admin)'}</span>
            </button>
          </div>
        </div>
        <div className="h-1.5 bg-gradient-to-r from-light-brown via-ceva-red to-ceva-navy" />
      </section>

      {/* Two-Column Detail Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* Left 2/3: Hourly Availability & Bookings Today */}
        <section className="lg:col-span-2 bg-light-surface-container-lowest border border-light-outline-variant rounded-md shadow-sm overflow-hidden">
          <header className="px-6 py-4 bg-light-surface-container-low border-b border-light-outline-variant flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-headline text-headline-sm text-ceva-navy">
                Today&apos;s Schedule &amp; Availability (WIB)
              </h2>
              <p className="font-body text-body-sm text-light-on-surface-variant">
                {formatDisplayDate(todayWibDate)} • Click an empty slot to book directly without conflicts
              </p>
            </div>
            <span className="px-3 py-1 rounded-full bg-light-secondary-container text-light-on-secondary-container font-mono text-label-sm tabular-nums">
              {todayBookings.length} {todayBookings.length === 1 ? 'Booking' : 'Bookings'}
            </span>
          </header>

          <div className="divide-y divide-light-outline-variant/60">
            {HOURS.map((hour) => {
              const booking = todayBookings.find(
                (item) => hour >= item.startHour && hour < item.endHour
              );
              const linkedConflict = !booking
                ? bookings.find(
                    (item) =>
                      room.linkedRooms?.includes(item.roomId) &&
                      item.date === todayWibDate &&
                      hour >= item.startHour &&
                      hour < item.endHour
                  )
                : undefined;

              if (booking) {
                return (
                  <div
                    key={hour}
                    className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 bg-light-secondary-container/25"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-mono-md text-ceva-navy font-semibold tabular-nums w-44 shrink-0">
                        {formatHour(hour)} – {formatHour(hour + 0.5)}
                      </span>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-title text-title-md text-ceva-navy truncate">{booking.title}</p>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full font-label text-[11px] shrink-0 ${
                              booking.status === 'approved'
                                ? 'bg-success-container text-on-success-container'
                                : 'bg-warning-container text-on-warning-container'
                            }`}
                          >
                            {booking.status === 'approved' && (
                              <span className="material-symbols-outlined text-[12px]" aria-hidden="true">
                                lock
                              </span>
                            )}
                            <span>{booking.status === 'approved' ? 'Booked' : 'Placeholder Booking'}</span>
                          </span>
                        </div>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {booking.requestor}
                          {booking.email ? ` • ${booking.email}` : ''}
                        </p>
                      </div>
                    </div>

                    {currentAdmin ? (
                      <div className="flex items-center gap-2 shrink-0">
                        {booking.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onApproveBooking(booking.id)}
                            className="px-3 py-1.5 rounded bg-success-container text-on-success-container font-label text-label-sm hover:bg-success hover:text-white transition-colors"
                          >
                            Approve
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => onEditBooking(booking)}
                          className="px-3 py-1.5 rounded bg-light-secondary-container text-light-on-secondary-container font-label text-label-sm hover:bg-ceva-blue hover:text-white transition-colors"
                        >
                          Modify
                        </button>
                        <button
                          type="button"
                          onClick={() => onDeleteBooking(booking.id)}
                          className="px-3 py-1.5 rounded bg-light-error-container text-light-on-error-container font-label text-label-sm hover:bg-ceva-red hover:text-on-ceva-red transition-colors"
                        >
                          Delete
                        </button>
                      </div>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-light-surface-container text-light-on-surface-variant font-label text-label-sm shrink-0">
                        <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                          lock
                        </span>
                        <span>Locked</span>
                      </span>
                    )}
                  </div>
                );
              }

              if (linkedConflict) {
                const linkedRoom = getRoomById(linkedConflict.roomId);
                return (
                  <div
                    key={hour}
                    className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 bg-warning-container/25"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      <span className="font-mono text-mono-md text-on-warning-container font-semibold tabular-nums w-44 shrink-0">
                        {formatHour(hour)} – {formatHour(hour + 0.5)}
                      </span>
                      <div className="min-w-0">
                        <p className="font-title text-title-md text-on-warning-container truncate">
                          Reserved via {linkedRoom.name} ({linkedConflict.title})
                        </p>
                        <p className="font-body text-body-sm text-light-on-surface-variant truncate">
                          {linkedConflict.requestor} • Linked room unavailable
                        </p>
                      </div>
                    </div>
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-warning-container text-on-warning-container font-label text-label-sm shrink-0">
                      <span className="material-symbols-outlined text-[14px]" aria-hidden="true">
                        link
                      </span>
                      <span>Linked Room</span>
                    </span>
                  </div>
                );
              }

              return (
                <div
                  key={hour}
                  className="px-6 py-3.5 flex flex-wrap items-center justify-between gap-4 hover:bg-light-brown-soft/35 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <span className="font-mono text-mono-md text-light-on-surface-variant tabular-nums w-44 shrink-0">
                      {formatHour(hour)} – {formatHour(hour + 0.5)}
                    </span>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-success-container text-on-success-container font-label text-label-sm">
                      Available
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenQuickBooking(room.id, hour)}
                    className="px-3.5 py-1.5 rounded bg-ceva-red text-on-ceva-red font-label text-label-sm hover:bg-light-tertiary transition-colors whitespace-nowrap"
                  >
                    Book This Slot
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Right 1/3: Room Specs (Light Brown Accent Card) & Weekly Preview */}
        <aside className="flex flex-col gap-5">
          <section className="bg-light-brown-soft border border-light-brown/70 rounded-md p-5 shadow-sm flex flex-col gap-4">
            <header className="flex items-center gap-2.5 border-b border-light-brown/40 pb-3">
              <span className="material-symbols-outlined text-on-light-brown text-[22px]" aria-hidden="true">
                info
              </span>
              <h2 className="font-headline text-title-lg text-on-light-brown">Room Specifications &amp; Rules</h2>
            </header>

            <dl className="flex flex-col gap-3 text-body-md">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-light-brown font-medium">Max Capacity</dt>
                <dd className="font-mono text-ceva-navy font-semibold">{room.capacity}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-on-light-brown font-medium">Operating Hours</dt>
                <dd className="font-mono text-ceva-navy font-semibold text-right">Mon–Fri, 08:00 AM – 05:00 PM</dd>
              </div>
              <div className="flex flex-col gap-1">
                <dt className="text-on-light-brown font-medium">Available Facilities</dt>
                <dd className="text-on-light-brown bg-light-surface-container-lowest/80 px-3 py-2 rounded border border-light-brown/40">
                  {room.facilities}
                </dd>
              </div>
            </dl>

            <div className="pt-2 border-t border-light-brown/40 flex flex-col gap-2 text-body-sm text-on-light-brown">
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-ceva-red text-[18px] shrink-0" aria-hidden="true">
                  block
                </span>
                <span>Conflict Prevention: Booked slots are automatically locked against double-booking.</span>
              </div>
              <div className="flex items-start gap-2">
                <span className="material-symbols-outlined text-ceva-blue text-[18px] shrink-0" aria-hidden="true">
                  mail
                </span>
                <span>
                  An Outlook email draft (To &amp; CC left blank) opens automatically upon
                  submission for notification.
                </span>
              </div>
            </div>
          </section>

          <section className="bg-light-surface-container-lowest border border-light-outline-variant rounded-md p-5 shadow-sm flex flex-col gap-3">
            <header className="flex items-center justify-between gap-2">
              <h2 className="font-headline text-title-md text-ceva-navy">Upcoming Schedule</h2>
              <span className="font-mono text-label-sm text-light-on-surface-variant">Up to 1 Yr</span>
            </header>

            <div className="flex flex-col gap-2">
              {upcomingList.length === 0 ? (
                <p className="text-body-sm text-light-on-surface-variant italic">
                  No upcoming bookings scheduled.
                </p>
              ) : (
                upcomingList.map((b) => (
                  <div
                    key={b.id}
                    className="p-3 rounded bg-light-surface-container-low border border-light-outline-variant/60 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="font-label text-label-md text-ceva-navy truncate">{b.title}</p>
                        <span
                          className={`px-1.5 py-0.5 rounded text-[10px] font-label font-semibold shrink-0 ${
                            b.status === 'approved'
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-warning-container text-on-warning-container'
                          }`}
                        >
                          {b.status === 'approved' ? 'Booked' : 'Placeholder Booking'}
                        </span>
                      </div>
                      <p className="font-body text-body-sm text-light-on-surface-variant">
                        {formatDayShort(b.date)}, {formatShortDate(b.date)} • {b.requestor}
                      </p>
                    </div>
                    <span className="font-mono text-label-sm text-ceva-navy shrink-0 tabular-nums">
                      {formatHour(b.startHour)} – {formatHour(b.endHour)}
                    </span>
                  </div>
                ))
              )}
            </div>
          </section>
        </aside>
      </div>
    </div>
  );
}
