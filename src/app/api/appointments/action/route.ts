import { NextResponse } from 'next/server';
import prisma from '../../../../lib/prisma';
import { verifyAction, sendClientConfirmed, sendClientDeclined } from '../../../../lib/appointmentEmails';

// POST from /book/manage (the signed link in Adrian's email). A POST — not the link itself —
// changes the status, so email link scanners (Proofpoint) can't confirm/decline by "clicking".
export async function POST(req: Request) {
    const form = await req.formData();
    const id = String(form.get('id') || '');
    const a = String(form.get('a') || '');
    const sig = String(form.get('sig') || '');
    const back = (extra: string) =>
        NextResponse.redirect(new URL(`/book/manage?id=${encodeURIComponent(id)}&a=${a}&sig=${encodeURIComponent(sig)}&${extra}`, req.url), 303);

    if (!verifyAction(id, a, sig)) return NextResponse.json({ error: 'Invalid or expired link' }, { status: 403 });

    const appt = await prisma.appointment.findUnique({ where: { id } });
    if (!appt) return NextResponse.json({ error: 'Appointment not found' }, { status: 404 });

    const status = a === 'confirm' ? 'Confirmed' : 'Declined';
    if (appt.status === status) return back('done=already');

    const updated = await prisma.appointment.update({ where: { id }, data: { status } });
    const sent = status === 'Confirmed' ? await sendClientConfirmed(updated) : await sendClientDeclined(updated);
    return back(sent.success ? 'done=1' : 'done=1&mail=failed');
}
