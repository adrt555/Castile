import { NextResponse } from 'next/server';
import Stripe from 'stripe';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export async function POST(req: Request) {
  try {
    const { quoteId, displayId, amount, clientName, documentType } = await req.json();

    if (!quoteId || !amount) {
      return NextResponse.json({ error: 'Missing parameters' }, { status: 400 });
    }

    const isPO = documentType === 'PURCHASE ORDER';
    
    const origin = req.headers.get('origin') || req.headers.get('referer');
    let redirectBase = process.env.NEXT_PUBLIC_BASE_URL;
    if (!redirectBase || redirectBase.includes('localhost')) {
      if (origin) {
        try {
          redirectBase = new URL(origin).origin;
        } catch {}
      }
    }
    if (!redirectBase || redirectBase.includes('localhost')) {
      redirectBase = 'https://www.castileusa.com';
    }
    
    const cleanQuoteId = encodeURIComponent(String(quoteId).trim());
    const successUrl = isPO 
      ? `${redirectBase}/invoice/${cleanQuoteId}?success=true&session_id={CHECKOUT_SESSION_ID}&type=po`
      : `${redirectBase}/invoice/${cleanQuoteId}?success=true&session_id={CHECKOUT_SESSION_ID}`;
      
    const cancelUrl = isPO
      ? `${redirectBase}/admin/purchase-orders?canceled=true`
      : `${redirectBase}/invoice/${cleanQuoteId}?canceled=true`;

    // Create Checkout Session (Apple Pay, Google Pay, Link & Credit Cards automatically enabled)
    const session = await stripe.checkout.sessions.create({
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: isPO ? `Payment for Purchase Order #${displayId || quoteId}` : `Payment for Quote #${displayId || quoteId}`,
              description: clientName ? `${isPO ? 'Manufacturer/Client' : 'Client'}: ${clientName}` : undefined,
            },
            unit_amount: Math.round(amount * 100), // Convert to cents
          },
          quantity: 1,
        },
      ],
      mode: 'payment',
      invoice_creation: {
        enabled: true,
      },
      success_url: successUrl,
      cancel_url: cancelUrl,
      metadata: {
        quoteId: quoteId,
        documentType: documentType || 'ORDER',
      },
    });

    return NextResponse.json({ url: session.url });
  } catch (err: any) {
    console.error('Stripe Error:', err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}
