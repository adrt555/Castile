import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';
import { sendAdminRequest, sendClientReceived } from '../../../lib/appointmentEmails';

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

        if (typeof email !== 'string' || !/^[^\s@]{1,64}@[^\s@]{1,190}\.[^\s@]{2,}$/.test(email) || String(name).length > 120 || String(phone).length > 40 || String(notes || '').length > 3000) {
            return NextResponse.json({ error: 'Please check your name, email and phone.' }, { status: 400 });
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

        // 5. Emails: alert to Adrian (with Confirm / Decline) + "request received" to the client
        await Promise.all([sendAdminRequest(appointment), sendClientReceived(appointment)]);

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
