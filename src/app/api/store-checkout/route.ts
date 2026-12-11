import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { items, deliveryType, customerEmail } = body;

        if (!items || !Array.isArray(items) || items.length === 0) {
            return NextResponse.json({ error: 'Cart is empty' }, { status: 400 });
        }

        const redirectBase = process.env.NEXT_PUBLIC_BASE_URL || 'https://www.castileusa.com';

        // 1. Calculate subtotal by full boxes accurately
        let subtotal = 0;
        let totalSqft = 0;
        let totalBoxes = 0;

        const line_items: any[] = [];

        items.forEach((item: any) => {
            const boxes = Math.max(1, Number(item.boxes) || 1);
            const sqftPerBox = Number(item.sqftPerBox) || 15.5;
            const pricePerSqft = Number(item.pricePerSqft) || 4.58;
            const pricePerBox = Number(item.pricePerBox) || parseFloat((pricePerSqft * sqftPerBox).toFixed(2));
            const sqft = Number(item.sqft) || parseFloat((boxes * sqftPerBox).toFixed(2));

            const lineTotal = boxes * pricePerBox;
            subtotal += lineTotal;
            totalSqft += sqft;
            totalBoxes += boxes;

            const imageUrl = item.image && item.image.startsWith('http') ? [item.image] : undefined;

            line_items.push({
                price_data: {
                    currency: 'usd',
                    product_data: {
                        name: `${item.name || item.collection} (${item.color || 'Standard'} / ${item.finish || 'Matte'})`,
                        description: `${boxes} ${boxes === 1 ? 'Box' : 'Boxes'} (${sqft.toFixed(2)} SQFT total) • Format: ${item.size || 'Standard'} • SKU: ${item.sku || 'N/A'}`,
                        images: imageUrl,
                    },
                    unit_amount: Math.round(pricePerBox * 100), // in cents per box
                },
                quantity: boxes,
            });
        });

        // 2. Add exact 7.0% Sales Tax line item
        const taxAmount = parseFloat((subtotal * 0.07).toFixed(2));
        line_items.push({
            price_data: {
                currency: 'usd',
                product_data: {
                    name: 'Sales Tax (Florida 7.0%)',
                    description: `State & local sales tax (7.0%) on material subtotal ($${subtotal.toFixed(2)})`,
                },
                unit_amount: Math.round(taxAmount * 100), // in cents
            },
            quantity: 1,
        });

        // 3. Create Stripe Checkout Session
        const session = await stripe.checkout.sessions.create({
            payment_method_types: ['card'],
            line_items,
            mode: 'payment',
            customer_email: customerEmail || undefined,
            billing_address_collection: 'required',
            shipping_address_collection: {
                allowed_countries: ['US'],
            },
            invoice_creation: {
                enabled: true,
            },
            success_url: `${redirectBase}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
            cancel_url: `${redirectBase}/cart?canceled=true`,
            metadata: {
                orderType: 'ONLINE_STORE_FULL_BOX',
                deliveryType: deliveryType || 'florida',
                totalSqft: totalSqft.toFixed(2),
                totalBoxes: totalBoxes.toString(),
                subtotal: subtotal.toFixed(2),
                tax: taxAmount.toFixed(2),
                grandTotal: (subtotal + taxAmount).toFixed(2),
            },
        });

        return NextResponse.json({ url: session.url, sessionId: session.id });
    } catch (err: any) {
        console.error('Store Checkout Error:', err);
        return NextResponse.json({ error: err.message || 'Error creating checkout session' }, { status: 500 });
    }
}
