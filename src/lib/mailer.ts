import nodemailer from 'nodemailer';

/**
 * Outgoing email.
 * Preferred: Resend (RESEND_API_KEY) — domain castileusa.com verified in Resend, so mail is
 * DKIM-signed and passes the domain's DMARC (p=quarantine).
 * Fallback: SMTP (SMTP_HOST/SMTP_PORT/SMTP_USER/SMTP_PASS).
 * With neither configured, emails are only logged (nothing is sent).
 *
 * MAIL_FROM     e.g. "Castile <citas@castileusa.com>"
 * NOTIFY_EMAIL  where booking/contact alerts go (default adrian@castileusa.com)
 */

export const NOTIFY_EMAIL = process.env.NOTIFY_EMAIL || 'adrian@castileusa.com';
const FROM = process.env.MAIL_FROM || process.env.SMTP_FROM || 'Castile <citas@castileusa.com>';

export type Attachment = { filename: string; content: string; contentType?: string };

type SendArgs = {
    to: string | string[];
    subject: string;
    html: string;
    text?: string;
    replyTo?: string;
    attachments?: Attachment[];
};

let smtp: nodemailer.Transporter | null = null;
function smtpTransport() {
    if (!smtp) {
        const port = Number(process.env.SMTP_PORT) || 465;
        smtp = nodemailer.createTransport({
            host: process.env.SMTP_HOST || 'smtp.gmail.com',
            port,
            secure: process.env.SMTP_SECURE ? process.env.SMTP_SECURE === 'true' : port === 465,
            auth: { user: process.env.SMTP_USER!, pass: process.env.SMTP_PASS! },
        });
    }
    return smtp;
}

export function emailConfigured() {
    return Boolean(process.env.RESEND_API_KEY || process.env.SMTP_USER);
}

export async function sendEmail({ to, subject, html, text, replyTo, attachments }: SendArgs) {
    const recipients = Array.isArray(to) ? to : [to];

    if (process.env.RESEND_API_KEY) {
        try {
            const res = await fetch('https://api.resend.com/emails', {
                method: 'POST',
                headers: { Authorization: `Bearer ${process.env.RESEND_API_KEY}`, 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    from: FROM,
                    to: recipients,
                    subject,
                    html,
                    text,
                    reply_to: replyTo || undefined,
                    attachments: attachments?.map(a => ({
                        filename: a.filename,
                        content: Buffer.from(a.content).toString('base64'),
                        content_type: a.contentType,
                    })),
                }),
                signal: AbortSignal.timeout(15000),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                console.error('Resend error', res.status, data);
                return { success: false, error: data?.message || `Resend ${res.status}` };
            }
            return { success: true, messageId: data.id as string };
        } catch (err: any) {
            console.error('Resend request failed:', err);
            return { success: false, error: err.message };
        }
    }

    if (process.env.SMTP_USER) {
        try {
            const info = await smtpTransport().sendMail({
                from: FROM,
                to: recipients.join(', '),
                replyTo: replyTo || undefined,
                subject,
                html,
                text,
                attachments: attachments?.map(a => ({ filename: a.filename, content: a.content, contentType: a.contentType })),
            });
            return { success: true, messageId: info.messageId };
        } catch (err: any) {
            console.error('SMTP send failed:', err);
            return { success: false, error: err.message };
        }
    }

    console.warn(`[EMAIL NOT SENT — no RESEND_API_KEY/SMTP configured] to=${recipients.join(',')} subject=${subject}`);
    return { success: true, mocked: true };
}

/** Alert to the business inbox (contact form, bookings). */
export async function sendNotificationEmail({ subject, html, replyTo }: { subject: string; html: string; replyTo?: string }) {
    return sendEmail({ to: NOTIFY_EMAIL, subject, html, replyTo });
}

export async function sendPasswordResetEmail(email: string, token: string) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.castileusa.com';
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;

    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #f4f4f4;">
            <div style="max-width: 500px; background: #ffffff; margin: 0 auto; border-radius: 8px; padding: 30px; border: 1px solid #e0e0e0;">
                <h2 style="color: #111111; margin-top: 0;">Castile Admin Password Reset</h2>
                <p style="color: #444444; font-size: 14px; line-height: 1.5;">
                    You requested a password reset for your Castile admin account. Click the button below to set a new password:
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="background: #a5823f; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 4px; font-weight: bold; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p style="color: #888888; font-size: 12px;">This link will expire in 1 hour. If you did not request this, please ignore this email.</p>
            </div>
        </div>
    `;

    if (!emailConfigured()) console.log(`[PASSWORD RESET] ${email}: ${resetUrl}`);
    return sendEmail({ to: email, subject: 'Castile Admin Password Reset', html });
}
