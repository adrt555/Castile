"use client";

import React, { useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useCart } from "../../../../context/CartContext";

function CheckoutSuccessContent() {
    const searchParams = useSearchParams();
    const sessionId = searchParams.get("session_id");
    const { clearCart } = useCart();

    // Automatically clear cart upon reaching success page
    useEffect(() => {
        clearCart();
    }, [clearCart]);

    const orderNumber = sessionId
        ? `CAST-${sessionId.slice(-7).toUpperCase()}`
        : `CAST-${Math.floor(100000 + Math.random() * 900000)}`;

    return (
        <div className="min-h-screen bg-[#0c0c0c] text-zinc-100 pt-28 sm:pt-36 pb-24 px-4 sm:px-6">
            <div className="max-w-3xl mx-auto">
                
                {/* Confirmation Card */}
                <div className="bg-[#141414] rounded-3xl border border-white/10 p-8 sm:p-12 shadow-2xl space-y-8 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-[#C5A880]/5 rounded-full blur-3xl pointer-events-none" />

                    {/* Badge & Title */}
                    <div className="text-center space-y-4">
                        <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center shadow-lg animate-[fadeIn_0.5s_ease-out]">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                        </div>
                        
                        <div>
                            <span className="text-[10px] font-mono uppercase tracking-[0.3em] text-emerald-400 font-bold">
                                Payment Confirmed via Stripe
                            </span>
                            <h1 className="text-3xl sm:text-5xl font-playfair font-bold text-white tracking-tight mt-1">
                                Thank You For Your Order
                            </h1>
                        </div>

                        <div className="inline-block bg-white/5 border border-white/10 px-4 py-2 rounded-full font-mono text-xs text-[#C5A880]">
                            Order Confirmation: <strong className="text-white font-bold">{orderNumber}</strong>
                        </div>
                    </div>

                    {/* Notice */}
                    <div className="bg-white/5 border border-white/10 rounded-2xl p-6 text-sm text-zinc-300 space-y-2">
                        <p className="font-semibold text-white">
                            Your transaction has been processed securely.
                        </p>
                        <p className="text-xs text-zinc-400 leading-relaxed font-light">
                            An official Stripe receipt and digital copy of your order specifications have been dispatched to your email. Mandatory 7.0% Sales Tax has been itemized and recorded.
                        </p>
                    </div>

                    {/* What happens next */}
                    <div className="space-y-4 pt-4 border-t border-white/10">
                        <h3 className="text-xs font-mono font-bold uppercase tracking-[0.25em] text-[#C5A880]">
                            What Happens Next
                        </h3>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-left">
                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-1.5">
                                <span className="text-xs font-bold text-[#C5A880] font-mono">01. Staging</span>
                                <h4 className="text-xs font-bold text-white">Warehouse Palletizing</h4>
                                <p className="text-[11px] text-zinc-400 font-light leading-relaxed">
                                    Your porcelain tiles are pulled from inventory and prepared with structural pallet banding.
                                </p>
                            </div>

                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-1.5">
                                <span className="text-xs font-bold text-[#C5A880] font-mono">02. Logistics</span>
                                <h4 className="text-xs font-bold text-white">Delivery Coordination</h4>
                                <p className="text-[11px] text-zinc-400 font-light leading-relaxed">
                                    Our logistics desk will reach out within 24 business hours to confirm site access or warehouse pickup.
                                </p>
                            </div>

                            <div className="bg-white/5 border border-white/5 rounded-xl p-4 space-y-1.5">
                                <span className="text-xs font-bold text-[#C5A880] font-mono">03. Support</span>
                                <h4 className="text-xs font-bold text-white">Dedicated Concierge</h4>
                                <p className="text-[11px] text-zinc-400 font-light leading-relaxed">
                                    Need installation guidelines or trim pieces? Contact us at info@castileusa.com.
                                </p>
                            </div>
                        </div>
                    </div>

                    {/* Action buttons */}
                    <div className="flex flex-col sm:flex-row gap-4 pt-4">
                        <Link
                            href="/products"
                            className="flex-1 py-4 bg-white text-zinc-950 hover:bg-zinc-200 text-center rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-md"
                        >
                            Continue Shopping
                        </Link>
                        <Link
                            href="/catalogs"
                            className="flex-1 py-4 bg-white/10 hover:bg-white/20 border border-white/15 text-white text-center rounded-xl text-xs font-bold uppercase tracking-widest transition-all"
                        >
                            View 2026 Tile Books
                        </Link>
                    </div>

                </div>

            </div>
        </div>
    );
}

export default function CheckoutSuccessPage() {
    return (
        <Suspense fallback={<div className="min-h-screen bg-black text-center pt-40 text-xs font-mono text-zinc-500 uppercase tracking-widest animate-pulse">Loading Order Receipt...</div>}>
            <CheckoutSuccessContent />
        </Suspense>
    );
}
