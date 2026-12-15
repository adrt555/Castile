"use client";

import { useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "../../../../context/CartContext";

const NEXT = [
    ["Check your email", "Stripe sends the receipt to the address you used to pay."],
    ["We call you", "Within one business day we confirm the boxes and agree on pickup or delivery."],
    ["Check the boxes", "Compare the color and lot number on every box before anything is installed."],
];

function Confirmation() {
    const sessionId = useSearchParams().get("session_id");
    const { clearCart } = useCart();

    useEffect(() => {
        if (sessionId) clearCart();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [sessionId]);

    if (!sessionId) {
        return (
            <>
                <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.04] text-ink">No order to show</h1>
                <p className="mt-5 text-[18px] text-stone max-w-[56ch]">This page opens at the end of checkout. If you paid and don&apos;t have a receipt, call (786) 781-4383.</p>
                <Link href="/cart" className="btn-ink mt-8">Go to your bag</Link>
            </>
        );
    }

    return (
        <>
            <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.04] text-ink">Thank you for your order</h1>
            <p className="mt-5 text-[18px] text-stone">Your order number is <strong className="text-ink">CAST-{sessionId.slice(-7).toUpperCase()}</strong>.</p>
            <h2 className="mt-14 text-[19px] font-semibold text-ink">What happens next</h2>
            <ol className="mt-5 space-y-6">
                {NEXT.map(([t, d], i) => (
                    <li key={t} className="text-[17px]">
                        <p className="font-semibold text-ink">{i + 1}. {t}</p>
                        <p className="mt-1 text-stone max-w-[58ch]">{d}</p>
                    </li>
                ))}
            </ol>
            <p className="mt-12 text-[17px] text-stone">
                Questions about the order? Call Adrian at <a href="tel:+17867814383" className="text-ink link-line whitespace-nowrap">(786) 781-4383</a> or write to <a href="mailto:adrian@castileusa.com" className="text-ink link-line">adrian@castileusa.com</a>.
            </p>
            <Link href="/products" className="btn-outline mt-9">Browse collections</Link>
        </>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <div className="bg-white pt-[76px] sm:pt-[88px] min-h-[70vh]">
            <div className="mx-auto max-w-[820px] px-5 sm:px-8 py-16 sm:py-24">
                <Suspense fallback={<p className="text-[18px] text-stone">Loading your order…</p>}>
                    <Confirmation />
                </Suspense>
            </div>
        </div>
    );
}
