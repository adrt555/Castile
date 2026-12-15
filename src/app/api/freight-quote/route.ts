import { NextResponse } from 'next/server';
import prisma from '../../../lib/prisma';
import { sendNotificationEmail } from '../../../lib/mailer';
import { esc } from '../../../lib/appointmentEmails';

const txt = (v: unknown, max = 200) => String(v ?? '').trim().slice(0, max);
const num = (v: unknown) => Number(v) || 0;
const money = (v: unknown) => `$${num(v).toFixed(2)}`;

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const name = txt(body.name);
        const email = txt(body.email);
        const phone = txt(body.phone, 40);
        const zip = txt(body.destinationZip, 12);
        const state = txt(body.destinationState, 40);
        const notes = txt(body.notes, 2000);
        const items: Record<string, unknown>[] = Array.isArray(body.items) ? body.items.slice(0, 100) : [];

        if (!name || !email || !zip) {
            return NextResponse.json({ error: 'Add your name, email and destination ZIP code.' }, { status: 400 });
        }

        const quoteRef = `CFQ-${Math.floor(100000 + Math.random() * 900000)}`;
        const message = [
            `Freight quote ${quoteRef}`,
            `Ship to: ${zip}${state ? `, ${state}` : ''}`,
            '',
            ...items.map(i => `${num(i.boxes)} boxes of ${txt(i.name)} (${txt(i.color)}, ${txt(i.size)}), SKU ${txt(i.sku, 60)}: ${money(num(i.boxes) * num(i.pricePerBox))}`),
            '',
            `Material: ${money(body.subtotal)} for ${num(body.totalBoxes)} boxes, ${num(body.totalSqft)} sq ft`,
            notes ? `Notes: ${notes}` : '',
        ].join('\n').trim();

        await prisma.contactInquiry.create({
            data: { name, email, phone: phone || null, projectType: 'Freight quote', message, status: 'New' },
        });

        // The CRM has no screen for these yet: the email is how Adrian finds out, so a failed send is a failed request.
        const sent = await sendNotificationEmail({
            subject: `Freight quote ${quoteRef}: ${name}, ZIP ${zip}`,
            replyTo: email,
            html: `<div style="font-family:Arial,sans-serif;color:#18222c;font-size:15px;line-height:1.6;max-width:640px">
                <h2 style="margin:0 0 12px">Freight quote request ${quoteRef}</h2>
                <p><strong>${esc(name)}</strong><br>${esc(email)}${phone ? `<br>${esc(phone)}` : ''}</p>
                <p style="white-space:pre-wrap">${esc(message)}</p>
                <p style="color:#52606b">Reply to this email to answer the customer.</p>
            </div>`,
        });
        if (!sent.success) throw new Error(`Notification not sent for ${quoteRef}`);

        return NextResponse.json({ success: true, quoteRef });
    } catch (err) {
        console.error('Freight quote error:', err);
        return NextResponse.json({ error: 'We could not save your request. Try again, or call (786) 781-4383.' }, { status: 500 });
    }
}
