import { NextResponse } from 'next/server';

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, email, phone, destinationZip, destinationState, jobsiteType, notes, items, subtotal, tax, totalSqft } = body;

        if (!name || !email || !destinationZip) {
            return NextResponse.json({ error: 'Name, email, and destination ZIP code are required' }, { status: 400 });
        }

        // Generate formal quote reference number
        const quoteRef = `CFQ-${Math.floor(100000 + Math.random() * 900000)}`;

        console.log(`[Freight Quote Request Created] Ref: ${quoteRef}, Client: ${name} (${email}), Zip: ${destinationZip}, State: ${destinationState || 'Out-of-State'}, SQFT: ${totalSqft}, Subtotal: $${subtotal}`);

        return NextResponse.json({
            success: true,
            quoteRef,
            message: 'Your architectural freight quotation request has been received. Our logistics desk will provide an optimized LTL carrier quote within 24 hours.',
        });
    } catch (err: any) {
        console.error('Freight Quote Error:', err);
        return NextResponse.json({ error: err.message || 'Failed to submit quote request' }, { status: 500 });
    }
}
