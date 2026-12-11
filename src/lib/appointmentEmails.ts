import crypto from 'crypto';
import { sendEmail, NOTIFY_EMAIL } from './mailer';

export type Appt = {
    id: string;
    name: string;
    email: string;
    phone: string;
    company?: string | null;
    projectType?: string | null;
    meetingType?: string | null;
    date: string;      // YYYY-MM-DD
    timeSlot: string;  // "01:00 PM"
    duration?: number;
    status: string;
    notes?: string | null;
};

const BASE = (process.env.NEXT_PUBLIC_BASE_URL || 'https://www.castileusa.com').replace(/\/$/, '');
const PHONE = '(786) 781-4383';
const PHONE_TEL = '+17867814383';
const TZ = 'America/New_York';

export const esc = (v: unknown) =>
    String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

/* ---------- signed admin action links (confirm / decline) ---------- */

function secret() {
    return process.env.APPOINTMENT_SECRET || process.env.AUTH_SECRET || '';
}
export type ApptAction = 'confirm' | 'decline';
export function signAction(id: string, action: ApptAction) {
    return crypto.createHmac('sha256', secret()).update(`${id}:${action}`).digest('base64url');
}
export function verifyAction(id: string, action: string, sig: string) {
    if (!secret() || (action !== 'confirm' && action !== 'decline') || !sig) return false;
    const expected = Buffer.from(signAction(id, action));
    const got = Buffer.from(sig);
    return expected.length === got.length && crypto.timingSafeEqual(expected, got);
}
export function manageUrl(id: string, action: ApptAction) {
    return `${BASE}/book/manage?id=${encodeURIComponent(id)}&a=${action}&sig=${signAction(id, action)}`;
}

/* ---------- helpers ---------- */

export function langOf(a: Appt): 'es' | 'en' {
    return /Language:\s*Espa/i.test(a.notes || '') ? 'es' : 'en';
}

function slotTo24(slot: string) {
    const m = slot.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
    if (!m) return { h: 9, m: 0 };
    let h = Number(m[1]) % 12;
    if (m[3].toUpperCase() === 'PM') h += 12;
    return { h, m: Number(m[2]) };
}

/** Wall-clock time in New York → UTC Date (DST-aware). */
export function startUtc(a: Appt) {
    const [y, mo, d] = a.date.split('-').map(Number);
    const { h, m } = slotTo24(a.timeSlot);
    const guess = Date.UTC(y, mo - 1, d, h, m);
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: TZ, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric' })
        .formatToParts(new Date(guess)).reduce<Record<string, number>>((o, p) => (p.type !== 'literal' ? { ...o, [p.type]: Number(p.value) } : o), {});
    const asNy = Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute);
    return new Date(guess + (guess - asNy));
}

function prettyDate(a: Appt, lang: 'es' | 'en') {
    return new Intl.DateTimeFormat(lang === 'es' ? 'es-US' : 'en-US', { timeZone: TZ, weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })
        .format(startUtc(a));
}

const MEETING_ES: Record<string, string> = {
    'Showroom Consultation': 'Consulta en showroom',
    'On-site Visit': 'Visita a tu proyecto',
    'Virtual Video (Zoom)': 'Videollamada (Zoom)',
    'Phone Call': 'Llamada telefónica',
};
const meeting = (a: Appt, lang: 'es' | 'en') => {
    const t = a.meetingType || 'Showroom Consultation';
    return lang === 'es' ? MEETING_ES[t] || t : t;
};

export function icsFor(a: Appt) {
    const start = startUtc(a);
    const end = new Date(start.getTime() + (a.duration || 60) * 60000);
    const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lang = langOf(a);
    const title = lang === 'es' ? 'Cita con Castile — Adrian Castilla' : 'Castile consultation — Adrian Castilla';
    const desc = `${meeting(a, lang)}. ${lang === 'es' ? 'Teléfono' : 'Phone'}: ${PHONE}`;
    const clean = (s: string) => s.replace(/[\\;,]/g, m => '\\' + m).replace(/\n/g, '\\n');
    return [
        'BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Castile//Appointments//EN', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
        'BEGIN:VEVENT',
        `UID:${a.id}@castileusa.com`,
        `DTSTAMP:${f(new Date())}`,
        `DTSTART:${f(start)}`,
        `DTEND:${f(end)}`,
        `SUMMARY:${clean(title)}`,
        `DESCRIPTION:${clean(desc)}`,
        'ORGANIZER;CN=Adrian Castilla:mailto:adrian@castileusa.com',
        'STATUS:CONFIRMED',
        'END:VEVENT', 'END:VCALENDAR',
    ].join('\r\n');
}

function googleCalUrl(a: Appt) {
    const start = startUtc(a);
    const end = new Date(start.getTime() + (a.duration || 60) * 60000);
    const f = (d: Date) => d.toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '');
    const lang = langOf(a);
    const q = new URLSearchParams({
        action: 'TEMPLATE',
        text: lang === 'es' ? 'Cita con Castile — Adrian Castilla' : 'Castile consultation — Adrian Castilla',
        dates: `${f(start)}/${f(end)}`,
        details: `${meeting(a, lang)} · ${PHONE}`,
    });
    return `https://calendar.google.com/calendar/render?${q}`;
}

/* ---------- layout ---------- */

function shell(inner: string, preheader = '') {
    return `<!doctype html><html><body style="margin:0;background:#f6f2ea;">
<span style="display:none;max-height:0;overflow:hidden;opacity:0;">${esc(preheader)}</span>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f6f2ea;padding:32px 12px;">
<tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e2dacb;">
<tr><td style="background:#121110;padding:26px 32px;text-align:center;">
  <img src="${BASE}/brand/castile-mark-email.png" width="54" alt="Castile" style="display:block;margin:0 auto 10px;">
  <div style="font-family:Georgia,'Times New Roman',serif;color:#ffffff;font-size:22px;letter-spacing:6px;">CASTILE</div>
  <div style="font-family:Arial,sans-serif;color:#c9aa6e;font-size:9px;letter-spacing:4px;margin-top:6px;">ARCHITECTURAL SURFACES</div>
</td></tr>
<tr><td style="padding:34px 32px 30px;font-family:Arial,Helvetica,sans-serif;color:#171512;font-size:15px;line-height:1.6;">
${inner}
</td></tr>
<tr><td style="border-top:1px solid #e2dacb;padding:20px 32px;font-family:Arial,sans-serif;font-size:12px;color:#6e675c;text-align:center;line-height:1.7;">
  Adrian Castilla · Flooring Sales Expert<br>
  <a href="tel:${PHONE_TEL}" style="color:#85682f;text-decoration:none;">${PHONE}</a> ·
  <a href="mailto:adrian@castileusa.com" style="color:#85682f;text-decoration:none;">adrian@castileusa.com</a> ·
  <a href="${BASE}" style="color:#85682f;text-decoration:none;">castileusa.com</a>
</td></tr>
</table></td></tr></table></body></html>`;
}

const h1 = (t: string) => `<h1 style="font-family:Georgia,'Times New Roman',serif;font-weight:normal;font-size:28px;line-height:1.2;margin:0 0 16px;color:#171512;">${t}</h1>`;
const btn = (href: string, label: string, bg = '#a5823f') =>
    `<a href="${href}" style="display:inline-block;background:${bg};color:#ffffff;text-decoration:none;font-family:Arial,sans-serif;font-size:12px;font-weight:bold;letter-spacing:2px;text-transform:uppercase;padding:14px 26px;margin:4px 6px 4px 0;">${label}</a>`;

function detailsTable(a: Appt, lang: 'es' | 'en', withContact = false) {
    const L = lang === 'es'
        ? { date: 'Fecha', time: 'Hora', format: 'Formato', name: 'Nombre', phone: 'Teléfono', email: 'Email', company: 'Empresa', project: 'Proyecto', notes: 'Notas' }
        : { date: 'Date', time: 'Time', format: 'Format', name: 'Name', phone: 'Phone', email: 'Email', company: 'Company', project: 'Project', notes: 'Notes' };
    const rows: [string, string][] = [
        [L.date, esc(prettyDate(a, lang))],
        [L.time, `${esc(a.timeSlot)} (ET) · 1 h`],
        [L.format, esc(meeting(a, lang))],
    ];
    if (withContact) {
        rows.push(
            [L.name, esc(a.name)],
            [L.phone, `<a href="tel:${esc(a.phone)}" style="color:#85682f;">${esc(a.phone)}</a>`],
            [L.email, `<a href="mailto:${esc(a.email)}" style="color:#85682f;">${esc(a.email)}</a>`],
        );
        if (a.company) rows.push([L.company, esc(a.company)]);
        if (a.projectType) rows.push([L.project, esc(a.projectType)]);
        if (a.notes) rows.push([L.notes, esc(a.notes).replace(/\n/g, '<br>')]);
    }
    return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #e2dacb;margin:22px 0;">
${rows.map(([k, v]) => `<tr><td style="padding:11px 0;border-bottom:1px solid #e2dacb;width:120px;font-size:11px;letter-spacing:2px;text-transform:uppercase;color:#a5823f;vertical-align:top;">${k}</td><td style="padding:11px 0;border-bottom:1px solid #e2dacb;font-size:15px;color:#171512;">${v}</td></tr>`).join('\n')}
</table>`;
}

/* ---------- emails ---------- */

/** 1) To Adrian: new request, with one-tap Confirm / Decline. */
export function sendAdminRequest(a: Appt) {
    const canAct = Boolean(secret());
    const inner = `
<div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a5823f;margin-bottom:8px;">New appointment request</div>
${h1(`${esc(a.name)} wants to meet`)}
<p style="margin:0;color:#6e675c;">Requested from castileusa.com/book. The slot is held as <b>Pending</b> until you answer.</p>
${detailsTable(a, 'en', true)}
${canAct ? `<div>${btn(manageUrl(a.id, 'confirm'), 'Confirm')}${btn(manageUrl(a.id, 'decline'), 'Decline', '#6e675c')}</div>
<p style="font-size:12px;color:#9a9285;margin:14px 0 0;">Confirming emails the client a confirmation with a calendar invite. Reply to this email to write to the client directly.</p>` : ''}`;
    return sendEmail({
        to: NOTIFY_EMAIL,
        replyTo: a.email,
        subject: `New appointment: ${a.name.slice(0, 60)} — ${a.date} ${a.timeSlot}`,
        html: shell(inner, `${a.name} · ${a.date} ${a.timeSlot}`),
    });
}

/** 2) To the client right after booking: request received. */
export function sendClientReceived(a: Appt) {
    const lang = langOf(a);
    const first = esc(a.name.split(' ')[0]);
    const inner = lang === 'es' ? `
${h1(`Gracias, ${first}.`)}
<p style="margin:0;">Recibimos tu solicitud de cita. Adrian la revisará y te enviará la confirmación por email el mismo día hábil.</p>
${detailsTable(a, lang)}
<p style="margin:0;color:#6e675c;">¿Necesitas cambiar algo? Responde a este email o llámanos al <a href="tel:${PHONE_TEL}" style="color:#85682f;white-space:nowrap;">${PHONE}</a>.</p>` : `
${h1(`Thank you, ${first}.`)}
<p style="margin:0;">We received your appointment request. Adrian will review it and email your confirmation the same business day.</p>
${detailsTable(a, lang)}
<p style="margin:0;color:#6e675c;">Need to change something? Reply to this email or call <a href="tel:${PHONE_TEL}" style="color:#85682f;white-space:nowrap;">${PHONE}</a>.</p>`;
    return sendEmail({
        to: a.email,
        replyTo: NOTIFY_EMAIL,
        subject: lang === 'es' ? 'Recibimos tu solicitud de cita — Castile' : 'We received your appointment request — Castile',
        html: shell(inner, lang === 'es' ? 'Tu solicitud está en revisión' : 'Your request is being reviewed'),
    });
}

/** 3) To the client when Adrian confirms: confirmation + calendar invite. */
export function sendClientConfirmed(a: Appt) {
    const lang = langOf(a);
    const first = esc(a.name.split(' ')[0]);
    const inner = lang === 'es' ? `
<div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a5823f;margin-bottom:8px;">Cita confirmada</div>
${h1(`Te esperamos, ${first}.`)}
<p style="margin:0;">Tu cita con Adrian Castilla está confirmada. Adjuntamos la invitación para tu calendario.</p>
${detailsTable(a, lang)}
<div>${btn(googleCalUrl(a), 'Añadir a Google Calendar')}</div>
<p style="margin:18px 0 0;color:#6e675c;">Si necesitas reprogramar, responde a este email o llama al <a href="tel:${PHONE_TEL}" style="color:#85682f;white-space:nowrap;">${PHONE}</a>.</p>` : `
<div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#a5823f;margin-bottom:8px;">Appointment confirmed</div>
${h1(`See you soon, ${first}.`)}
<p style="margin:0;">Your appointment with Adrian Castilla is confirmed. A calendar invite is attached.</p>
${detailsTable(a, lang)}
<div>${btn(googleCalUrl(a), 'Add to Google Calendar')}</div>
<p style="margin:18px 0 0;color:#6e675c;">Need to reschedule? Reply to this email or call <a href="tel:${PHONE_TEL}" style="color:#85682f;white-space:nowrap;">${PHONE}</a>.</p>`;
    return sendEmail({
        to: a.email,
        replyTo: NOTIFY_EMAIL,
        subject: lang === 'es' ? `Cita confirmada — ${prettyDate(a, lang)}, ${a.timeSlot}` : `Appointment confirmed — ${prettyDate(a, lang)}, ${a.timeSlot}`,
        html: shell(inner, lang === 'es' ? 'Tu cita está confirmada' : 'Your appointment is confirmed'),
        attachments: [{ filename: 'castile-appointment.ics', content: icsFor(a), contentType: 'text/calendar; charset=utf-8; method=PUBLISH' }],
    });
}

/** 4) To the client when Adrian declines: invite to pick another time. */
export function sendClientDeclined(a: Appt) {
    const lang = langOf(a);
    const first = esc(a.name.split(' ')[0]);
    const inner = lang === 'es' ? `
${h1(`${first}, busquemos otro horario.`)}
<p style="margin:0;">Lo sentimos, el horario que elegiste ya no está disponible. Elige otro día y hora y te confirmamos enseguida.</p>
${detailsTable(a, lang)}
<div>${btn(`${BASE}/book`, 'Elegir otro horario')}</div>` : `
${h1(`${first}, let's find another time.`)}
<p style="margin:0;">Sorry, the time you picked is no longer available. Choose another day and time and we'll confirm right away.</p>
${detailsTable(a, lang)}
<div>${btn(`${BASE}/book`, 'Pick another time')}</div>`;
    return sendEmail({
        to: a.email,
        replyTo: NOTIFY_EMAIL,
        subject: lang === 'es' ? 'Tu solicitud de cita — elige otro horario' : 'Your appointment request — please pick another time',
        html: shell(inner),
    });
}
