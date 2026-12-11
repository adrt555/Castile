import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';
import { sendNotificationEmail } from '../../../lib/mailer';

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, phone, company, projectType, message } = body;

        if (!name || !email || !message) {
            return NextResponse.json(
                { error: 'Name, email, and message are required' },
                { status: 400 }
            );
        }

        // Save inquiry in database
        const inquiry = await prisma.contactInquiry.create({
            data: {
                name,
                email,
                phone: phone || null,
                company: company || null,
                projectType: projectType || 'General Inquiry',
                message,
                status: 'New',
            },
        });

        // Send email to Adrian@castileusa.com
        const emailHtml = `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 25px;">
                <div style="max-width: 600px; background: #ffffff; margin: 0 auto; border-radius: 8px; border: 1px solid #e0e0e0; overflow: hidden;">
                    <div style="background: #111111; color: #ffffff; padding: 20px 25px; border-bottom: 3px solid #d97706;">
                        <h2 style="margin: 0; font-size: 18px; letter-spacing: 2px; text-transform: uppercase; color: #ffffff;">
                            CASTILE SURFACES
                        </h2>
                        <p style="margin: 4px 0 0 0; font-size: 12px; color: #d97706; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">
                            New Direct Contact Inquiry
                        </p>
                    </div>

                    <div style="padding: 25px;">
                        <p style="font-size: 14px; color: #333333; line-height: 1.5; margin-top: 0;">
                            You have received a new contact message from the Castile website:
                        </p>

                        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 20px 0;">
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; width: 30%; border: 1px solid #e5e7eb;">Name:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(name)}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Email:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;"><a href="mailto:${esc(email)}" style="color: #d97706;">${esc(email)}</a></td>
                            </tr>
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Phone:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;"><a href="tel:${esc(phone || '')}" style="color: #111827;">${esc(phone || 'N/A')}</a></td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Company / Firm:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(company || 'N/A')}</td>
                            </tr>
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Project Type:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(projectType || 'General Inquiry')}</td>
                            </tr>
                        </table>

                        <div style="background: #f9fafb; border: 1px solid #e5e7eb; border-radius: 6px; padding: 15px; margin: 20px 0;">
                            <p style="margin: 0 0 8px 0; font-weight: bold; font-size: 12px; text-transform: uppercase; color: #4b5563;">Message / Project Brief:</p>
                            <p style="margin: 0; font-size: 14px; color: #111827; white-space: pre-wrap; line-height: 1.6;">${esc(message).replace(/\n/g, '<br>')}</p>
                        </div>

                        <p style="font-size: 12px; color: #6b7280; margin-top: 20px;">
                            Inquiry ID: <code>${inquiry.id}</code>
                        </p>
                    </div>

                    <div style="background: #f3f4f6; padding: 12px 25px; text-align: center; font-size: 11px; color: #9ca3af;">
                        Castile Architectural Surfaces • Customer Relations
                    </div>
                </div>
            </div>
        `;

        await sendNotificationEmail({
            subject: `[Website Contact Inquiry] ${name} (${projectType || 'General'})`,
            html: emailHtml,
            replyTo: email,
        });

        return NextResponse.json({
            success: true,
            inquiryId: inquiry.id,
            message: 'Your message has been sent successfully. We will get back to you shortly.',
        });
    } catch (err: any) {
        console.error('Error creating contact inquiry:', err);
        return NextResponse.json({ error: err.message || 'Failed to submit contact message' }, { status: 500 });
    }
}
