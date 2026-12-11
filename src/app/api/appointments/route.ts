import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';
import { sendNotificationEmail } from '../../../lib/mailer';

// Valid 1-hour appointment slots from 9am to 4pm
export const VALID_SLOTS = [
    '09:00 AM',
    '10:00 AM',
    '11:00 AM',
    '01:00 PM',
    '02:00 PM',
    '03:00 PM',
];

// GET: Check booked slots for a specific date
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const date = searchParams.get('date');

        if (!date) {
            return NextResponse.json({ error: 'Date is required (YYYY-MM-DD)' }, { status: 400 });
        }

        // Fetch all appointments for this date that are not declined
        const bookedAppointments = await prisma.appointment.findMany({
            where: {
                date,
                status: {
                    in: ['Pending', 'Confirmed'],
                },
            },
            select: {
                timeSlot: true,
                status: true,
            },
        });

        const bookedSlots = bookedAppointments.map(a => a.timeSlot);

        return NextResponse.json({
            date,
            bookedSlots,
            availableSlots: VALID_SLOTS.filter(slot => !bookedSlots.includes(slot)),
        });
    } catch (err: any) {
        console.error('Error fetching appointments:', err);
        return NextResponse.json({ error: 'Failed to fetch appointment availability' }, { status: 500 });
    }
}

const esc = (v: unknown) => String(v ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

// POST: Request a new appointment
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, phone, company, projectType, meetingType, date, timeSlot, notes } = body;
        if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
            return NextResponse.json({ error: 'Invalid date' }, { status: 400 });
        }

        if (!name || !email || !phone || !date || !timeSlot) {
            return NextResponse.json(
                { error: 'Name, email, phone, date, and time slot are required' },
                { status: 400 }
            );
        }

        // 1. Verify date is Monday - Friday
        // Parse date YYYY-MM-DD in UTC to avoid timezone shift
        const [year, month, day] = date.split('-').map(Number);
        const parsedDate = new Date(Date.UTC(year, month - 1, day));
        const dayOfWeek = parsedDate.getUTCDay(); // 0 = Sunday, 6 = Saturday

        if (dayOfWeek === 0 || dayOfWeek === 6) {
            return NextResponse.json(
                { error: 'Appointments are strictly available Monday through Friday.' },
                { status: 400 }
            );
        }

        // 2. Verify time slot is valid
        if (!VALID_SLOTS.includes(timeSlot)) {
            return NextResponse.json(
                { error: `Invalid time slot. Allowed 1-hour slots are: ${VALID_SLOTS.join(', ')}` },
                { status: 400 }
            );
        }

        // 3. Check for double-booking conflict
        const existing = await prisma.appointment.findUnique({
            where: {
                date_timeSlot: {
                    date,
                    timeSlot,
                },
            },
        });

        if (existing && existing.status !== 'Declined') {
            return NextResponse.json(
                { error: `This time slot (${timeSlot} on ${date}) has already been reserved. Please select another slot.` },
                { status: 409 }
            );
        }

        // 4. Create appointment in database
        const data = {
            name,
            email,
            phone,
            company: company || null,
            projectType: projectType || 'Residential',
            meetingType: meetingType || 'Showroom Consultation',
            date,
            timeSlot,
            duration: 60,
            status: 'Pending',
            notes: notes || null,
        };
        // A previously declined request keeps the (date, timeSlot) row: reuse it instead of failing the unique key
        const appointment = existing
            ? await prisma.appointment.update({ where: { id: existing.id }, data })
            : await prisma.appointment.create({ data });

        // 5. Send notification email to Adrian@castileusa.com
        const emailHtml = `
            <div style="font-family: Arial, sans-serif; background-color: #f4f4f4; padding: 25px;">
                <div style="max-width: 600px; background: #ffffff; margin: 0 auto; border-radius: 8px; border: 1px solid #e0e0e0; overflow: hidden;">
                    <div style="background: #111111; color: #ffffff; padding: 20px 25px; border-bottom: 3px solid #d97706;">
                        <h2 style="margin: 0; font-size: 18px; letter-spacing: 2px; text-transform: uppercase; color: #ffffff;">
                            CASTILE SURFACES
                        </h2>
                        <p style="margin: 4px 0 0 0; font-size: 12px; color: #d97706; font-weight: bold; text-transform: uppercase; letter-spacing: 1px;">
                            New Appointment Consultation Request (1 Hour)
                        </p>
                    </div>

                    <div style="padding: 25px;">
                        <p style="font-size: 14px; color: #333333; line-height: 1.5; margin-top: 0;">
                            A new client has requested a 1-hour architectural consultation. This appointment requires your confirmation.
                        </p>

                        <table style="width: 100%; border-collapse: collapse; font-size: 13px; margin: 20px 0;">
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; width: 35%; border: 1px solid #e5e7eb;">Client Name:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(name)}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Email:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;"><a href="mailto:${esc(email)}" style="color: #d97706;">${esc(email)}</a></td>
                            </tr>
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Phone:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;"><a href="tel:${esc(phone)}" style="color: #111827;">${esc(phone)}</a></td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Company / Firm:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(company || 'N/A')}</td>
                            </tr>
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Project Type:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(projectType || 'Standard')}</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Consultation Format:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb; font-weight: bold; color: #111827;">${esc(meetingType || 'Showroom Consultation')}</td>
                            </tr>
                            <tr style="background: #fffbeb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #fde68a; color: #b45309;">Requested Date:</td>
                                <td style="padding: 10px; border: 1px solid #fde68a; font-weight: bold; color: #b45309; font-size: 14px;">${esc(date)}</td>
                            </tr>
                            <tr style="background: #fffbeb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #fde68a; color: #b45309;">Requested Time:</td>
                                <td style="padding: 10px; border: 1px solid #fde68a; font-weight: bold; color: #b45309; font-size: 14px;">${esc(timeSlot)} (Duration: 1 Hour)</td>
                            </tr>
                            <tr>
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Status:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb; color: #d97706; font-weight: bold;">Pending Confirmation</td>
                            </tr>
                            ${notes ? `
                            <tr style="background: #f9fafb;">
                                <td style="padding: 10px; font-weight: bold; border: 1px solid #e5e7eb;">Project Notes:</td>
                                <td style="padding: 10px; border: 1px solid #e5e7eb;">${esc(notes).replace(/\n/g, '<br>')}</td>
                            </tr>
                            ` : ''}
                        </table>

                        <p style="font-size: 12px; color: #6b7280; margin-top: 20px;">
                            Appointment ID: <code>${appointment.id}</code>
                        </p>
                    </div>

                    <div style="background: #f3f4f6; padding: 12px 25px; text-align: center; font-size: 11px; color: #9ca3af;">
                        Castile Architectural Surfaces • Appointment Dispatch
                    </div>
                </div>
            </div>
        `;

        await sendNotificationEmail({
            subject: `[New Appointment Request] ${String(name).slice(0, 80)} — ${date} at ${timeSlot} (1 Hour)`,
            html: emailHtml,
            replyTo: email,
        });

        return NextResponse.json({
            success: true,
            appointmentId: appointment.id,
            message: 'Appointment request submitted successfully. Adrian will confirm your booking shortly.',
        });
    } catch (err: any) {
        console.error('Error creating appointment:', err);
        return NextResponse.json({ error: err.message || 'Failed to submit appointment request' }, { status: 500 });
    }
}
