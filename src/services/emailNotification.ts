import {
  ADMIN_NOTIFICATION_EMAILS,
  formatDisplayDate,
  formatHour,
  getRoomById,
} from '../data/rooms';
import type { Booking } from '../types';

export type BookingEmailEvent = 'created' | 'approved' | 'modified' | 'deleted';

export interface EmailSendResult {
  mode: 'push' | 'mailto';
  ok: boolean;
  mailtoUrl: string;
  to: string[];
  cc: string[];
}

function getEmailJsConfig() {
  const serviceId = (import.meta.env.VITE_EMAILJS_SERVICE_ID ?? '').trim();
  const templateId = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID ?? '').trim();
  const publicKey = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY ?? '').trim();
  const enabled = Boolean(serviceId && templateId && publicKey);
  return { serviceId, templateId, publicKey, enabled };
}

export function isPushEmailConfigured(): boolean {
  return getEmailJsConfig().enabled;
}

function triggerMailtoLink(mailtoUrl: string) {
  try {
    const link = document.createElement('a');
    link.href = mailtoUrl;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  } catch {
    // Fallback anchor remains available in toast
  }
}

export function buildBookingEmailDraft(
  event: BookingEmailEvent,
  booking: Booking,
  adminEmail?: string | null,
  customDayLabel?: string
) {
  const room = getRoomById(booking.roomId);
  const dayLabel = customDayLabel ?? formatDisplayDate(booking.date);
  const timeRange = `${formatHour(booking.startHour)} – ${formatHour(booking.endHour)} WIB`;
  const statusLabel =
    booking.status === 'approved'
      ? 'Booked (Approved & Locked)'
      : 'Placeholder Booking (Pending Admin Approval)';

  const isCreated = event === 'created';
  const to = isCreated ? [...ADMIN_NOTIFICATION_EMAILS] : [booking.email].filter(Boolean);
  const cc = isCreated
    ? [booking.email].filter(Boolean)
    : ADMIN_NOTIFICATION_EMAILS.filter((addr) => addr !== booking.email);

  let eventLabel = 'Placeholder Booking Request';
  let subject = `[MEETING ROOM BOOKING CAOI] Placeholder Booking: ${room.name} — ${booking.title}`;
  let intro =
    'A new Placeholder Booking has been submitted and requires Admin approval to lock the room as Booked:';

  if (event === 'approved') {
    eventLabel = 'Room Booked (Approved)';
    subject = `[MEETING ROOM BOOKING CAOI] Booked: ${room.name} — ${booking.title}`;
    intro = `Your meeting room booking has been APPROVED and locked as Booked by Admin (${adminEmail ?? 'CAOI Admin'}).`;
  } else if (event === 'modified') {
    eventLabel = 'Booking Schedule Updated';
    subject = `[MEETING ROOM BOOKING CAOI] Schedule Updated: ${room.name} — ${booking.title}`;
    intro = `Your meeting room booking schedule has been UPDATED by Admin (${adminEmail ?? 'CAOI Admin'}). Please review the updated details below:`;
  } else if (event === 'deleted') {
    eventLabel = 'Booking Cancelled';
    subject = `[MEETING ROOM BOOKING CAOI] Booking Cancelled: ${room.name} — ${booking.title}`;
    intro = `Your meeting room booking has been CANCELLED / REMOVED by Admin (${adminEmail ?? 'CAOI Admin'}).`;
  }

  const bodyLines = [
    isCreated ? 'Hello CAOI Meeting Room Admins,' : `Hello ${booking.requestor},`,
    '',
    intro,
    '',
    `Room: ${room.name}`,
    `Date: ${dayLabel}`,
    `Time: ${timeRange}`,
    `Agenda: ${booking.title}`,
    `Requestor: ${booking.requestor} (${booking.email})`,
    `Status: ${event === 'deleted' ? 'Cancelled' : statusLabel}`,
    '',
    isCreated
      ? 'Please log in to the MEETING ROOM BOOKING CAOI dashboard to approve or modify this schedule.'
      : 'If you have any questions regarding this update, please reply to the CAOI Meeting Room Admins.',
  ];

  const body = bodyLines.join('\n');
  const ccQuery = cc.length > 0 ? `&cc=${encodeURIComponent(cc.join(','))}` : '';
  const mailtoUrl = `mailto:${encodeURIComponent(to.join(','))}?subject=${encodeURIComponent(
    subject
  )}${ccQuery}&body=${encodeURIComponent(body)}`;

  return {
    to,
    cc,
    subject,
    body,
    mailtoUrl,
    roomName: room.name,
    dayLabel,
    timeRange,
    eventLabel,
    statusLabel: event === 'deleted' ? 'Cancelled' : statusLabel,
  };
}

export async function sendBookingEmailNotification(
  event: BookingEmailEvent,
  booking: Booking,
  adminEmail?: string | null,
  customDayLabel?: string
): Promise<EmailSendResult> {
  const draft = buildBookingEmailDraft(event, booking, adminEmail, customDayLabel);
  const config = getEmailJsConfig();

  if (!config.enabled) {
    triggerMailtoLink(draft.mailtoUrl);
    return {
      mode: 'mailto',
      ok: true,
      mailtoUrl: draft.mailtoUrl,
      to: draft.to,
      cc: draft.cc,
    };
  }

  try {
    const response = await fetch('https://api.emailjs.com/api/v1.0/email/send', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        service_id: config.serviceId,
        template_id: config.templateId,
        user_id: config.publicKey,
        template_params: {
          to_email: draft.to.join(', '),
          cc_email: draft.cc.join(', '),
          reply_to: event === 'created' ? booking.email : adminEmail ?? ADMIN_NOTIFICATION_EMAILS[0],
          subject: draft.subject,
          event_type: draft.eventLabel,
          room_name: draft.roomName,
          day_label: draft.dayLabel,
          time_range: draft.timeRange,
          agenda: booking.title,
          requestor_name: booking.requestor,
          requestor_email: booking.email,
          admin_email: adminEmail ?? ADMIN_NOTIFICATION_EMAILS.join(', '),
          status_label: draft.statusLabel,
          message: draft.body,
        },
      }),
    });

    if (!response.ok) {
      throw new Error(`EmailJS error: ${response.status}`);
    }

    return {
      mode: 'push',
      ok: true,
      mailtoUrl: draft.mailtoUrl,
      to: draft.to,
      cc: draft.cc,
    };
  } catch {
    triggerMailtoLink(draft.mailtoUrl);
    return {
      mode: 'mailto',
      ok: false,
      mailtoUrl: draft.mailtoUrl,
      to: draft.to,
      cc: draft.cc,
    };
  }
}
