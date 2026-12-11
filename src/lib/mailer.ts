import nodemailer from 'nodemailer';

// Configure transporter
const transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST || 'smtp.gmail.com',
    port: Number(process.env.SMTP_PORT) || 465,
    secure: Boolean(process.env.SMTP_SECURE ?? true),
    auth: process.env.SMTP_USER ? {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
    } : undefined,
});

export async function sendNotificationEmail({
    subject,
    html,
    replyTo,
}: {
    subject: string;
    html: string;
    replyTo?: string;
}) {
    const to = 'Adrian@castileusa.com';
    const from = process.env.SMTP_FROM || 'Castile Architectural Surfaces <adrian@castileusa.com>';

    if (!process.env.SMTP_USER) {
        console.log(`[EMAIL NOTIFICATION TO: ${to}] Subject: ${subject}`);
        return { success: true, mocked: true };
    }

    try {
        const info = await transporter.sendMail({
            from,
            to,
            replyTo: replyTo || undefined,
            subject,
            html,
        });
        return { success: true, messageId: info.messageId };
    } catch (err: any) {
        console.error('Failed to send email notification:', err);
        return { success: false, error: err.message };
    }
}

export async function sendPasswordResetEmail(email: string, token: string) {
    const baseUrl = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.castileusa.com';
    const resetUrl = `${baseUrl}/reset-password?token=${token}&email=${encodeURIComponent(email)}`;
    const from = process.env.SMTP_FROM || 'Castile Security <adrian@castileusa.com>';

    const html = `
        <div style="font-family: Arial, sans-serif; padding: 20px; background: #f4f4f4;">
            <div style="max-width: 500px; background: #ffffff; margin: 0 auto; border-radius: 8px; padding: 30px; border: 1px solid #e0e0e0;">
                <h2 style="color: #111111; margin-top: 0;">Castile Admin Password Reset</h2>
                <p style="color: #444444; font-size: 14px; line-height: 1.5;">
                    You requested a password reset for your Castile admin account. Click the button below to set a new password:
                </p>
                <div style="text-align: center; margin: 30px 0;">
                    <a href="${resetUrl}" style="background: #d97706; color: #ffffff; padding: 12px 24px; text-decoration: none; border-radius: 6px; font-weight: bold; display: inline-block;">
                        Reset Password
                    </a>
                </div>
                <p style="color: #888888; font-size: 12px;">This link will expire in 1 hour. If you did not request this, please ignore this email.</p>
            </div>
        </div>
    `;

    if (!process.env.SMTP_USER) {
        console.log(`[PASSWORD RESET EMAIL TO: ${email}] Reset Link: ${resetUrl}`);
        return { success: true, mocked: true };
    }

    try {
        const info = await transporter.sendMail({
            from,
            to: email,
            subject: 'Castile Admin Password Reset',
            html,
        });
        return { success: true, messageId: info.messageId };
    } catch (err: any) {
        console.error('Failed to send password reset email:', err);
        return { success: false, error: err.message };
    }
}
