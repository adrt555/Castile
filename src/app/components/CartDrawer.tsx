"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../../context/CartContext";

export default function CartDrawer() {
    const {
        items,
        isCartOpen,
        setIsCartOpen,
        removeItem,
        updateQuantity,
        totalBoxes,
        totalSqft,
        subtotal,
        tax,
        total,
        deliveryType,
        setDeliveryType,
    } = useCart();

    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [outOfStateMode, setOutOfStateMode] = useState(false);
    const [quoteSubmitted, setQuoteSubmitted] = useState<string | null>(null);
    const [isSubmittingQuote, setIsSubmittingQuote] = useState(false);

    // Form state for Out-of-State quote
    const [quoteForm, setQuoteForm] = useState({
        name: "",
        email: "",
        phone: "",
        zip: "",
        state: "",
        notes: "",
    });

    if (!isCartOpen) return null;

    // Handle Direct Checkout for Florida / Local
    const handleCheckout = async () => {
        if (items.length === 0) return;
        setIsCheckingOut(true);
        try {
            const res = await fetch("/api/store-checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items,
                    deliveryType: deliveryType,
                }),
            });

            const data = await res.json();
            if (data.url) {
                window.location.href = data.url;
            } else {
                alert(data.error || "Failed to initialize checkout. Please try again.");
                setIsCheckingOut(false);
            }
        } catch (err) {
            console.error("Checkout redirect error:", err);
            alert("Connection error. Please try again.");
            setIsCheckingOut(false);
        }
    };

    // Handle Out-of-state Freight Quote submission
    const handleQuoteSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!quoteForm.name || !quoteForm.email || !quoteForm.zip) {
            alert("Please complete name, email, and destination ZIP code.");
            return;
        }

        setIsSubmittingQuote(true);
        try {
            const res = await fetch("/api/freight-quote", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: quoteForm.name,
                    email: quoteForm.email,
                    phone: quoteForm.phone,
                    destinationZip: quoteForm.zip,
                    destinationState: quoteForm.state,
                    notes: quoteForm.notes,
                    items,
                    subtotal,
                    tax,
                    totalSqft,
                    totalBoxes,
                }),
            });

            const data = await res.json();
            if (data.success) {
                setQuoteSubmitted(data.quoteRef);
            } else {
                alert(data.error || "Failed to submit quote request.");
            }
        } catch (err) {
            console.error("Quote submission error:", err);
            alert("Failed to submit quote. Please try again.");
        } finally {
            setIsSubmittingQuote(false);
        }
    };

    return (
        <div className="fixed inset-0 z-[200] overflow-hidden animate-[fadeIn_0.2s_ease-out]">
            {/* Backdrop */}
            <div
                className="absolute inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
                onClick={() => setIsCartOpen(false)}
            />

            <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
                <div className="w-screen max-w-md bg-ivory text-ink border-l border-line shadow-2xl flex flex-col justify-between">
                    
                    {/* Header */}
                    <div className="p-6 border-b border-line flex items-center justify-between">
                        <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-full bg-sand flex items-center justify-center text-gold">
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                            </div>
                            <div>
                                <h2 className="text-base font-bold uppercase tracking-[0.2em] font-serif text-ink">
                                    Shopping Bag
                                </h2>
                                <p className="text-[10px] text-stone font-mono">
                                    {totalBoxes} {totalBoxes === 1 ? 'Box' : 'Boxes'} • {totalSqft} SQFT
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() => setIsCartOpen(false)}
                            className="text-stone hover:text-gold p-2 rounded-full hover:bg-paper transition-colors cursor-pointer"
                            aria-label="Close Shopping Bag"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                    </div>

                    {/* Body: Items list or Out-of-State Quote Form */}
                    <div className="flex-1 overflow-y-auto p-6 space-y-6 divide-y divide-line">
                        
                        {items.length === 0 ? (
                            <div className="text-center py-20 space-y-4">
                                <div className="w-16 h-16 rounded-full bg-paper border border-line mx-auto flex items-center justify-center text-mist">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                                </div>
                                <h3 className="text-sm font-bold uppercase tracking-widest text-ink">Your Bag is Empty</h3>
                                <p className="text-xs text-mist max-w-xs mx-auto font-light">
                                    Explore our architectural collections and luxury accents to add porcelain tiles to your project.
                                </p>
                                <Link
                                    href="/products"
                                    onClick={() => setIsCartOpen(false)}
                                    className="inline-block mt-4 px-6 py-2.5 bg-ink text-white rounded-full text-[10px] font-bold uppercase tracking-widest hover:bg-gold-dark transition-colors"
                                >
                                    Browse Collections
                                </Link>
                            </div>
                        ) : quoteSubmitted ? (
                            <div className="text-center py-10 space-y-4 animate-[fadeIn_0.3s_ease-out]">
                                <div className="w-14 h-14 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                </div>
                                <span className="text-[10px] font-mono uppercase tracking-widest text-emerald-400 font-bold block">
                                    Freight Quote Request Submitted
                                </span>
                                <h3 className="text-xl font-serif font-bold text-ink">
                                    Reference: {quoteSubmitted}
                                </h3>
                                <p className="text-xs text-stone leading-relaxed max-w-xs mx-auto font-light">
                                    Thank you! Our logistics team will calculate the most cost-effective LTL freight route to ZIP <strong>{quoteForm.zip}</strong> and email you a formal payable invoice within 24 hours.
                                </p>
                                <button
                                    onClick={() => {
                                        setQuoteSubmitted(null);
                                        setOutOfStateMode(false);
                                    }}
                                    className="px-6 py-2.5 bg-sand hover:bg-sand text-ink rounded-full text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
                                >
                                    Back to Bag
                                </button>
                            </div>
                        ) : outOfStateMode ? (
                            <form onSubmit={handleQuoteSubmit} className="space-y-4 pt-2 animate-[fadeIn_0.3s_ease-out]">
                                <div className="flex items-center justify-between pb-2 border-b border-line">
                                    <h3 className="text-xs font-bold uppercase tracking-widest text-gold">
                                        National Freight Quote (Out-of-State)
                                    </h3>
                                    <button
                                        type="button"
                                        onClick={() => setOutOfStateMode(false)}
                                        className="text-[10px] text-stone hover:text-gold uppercase tracking-wider underline cursor-pointer"
                                    >
                                        Cancel
                                    </button>
                                </div>

                                <div className="space-y-3">
                                    <div>
                                        <label className="text-[9px] uppercase tracking-wider font-mono text-stone block mb-1">Your Name *</label>
                                        <input
                                            type="text"
                                            required
                                            value={quoteForm.name}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                                            placeholder="Jane Doe"
                                            className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist focus:outline-none focus:border-[#C5A880]"
                                        />
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-stone block mb-1">Email *</label>
                                            <input
                                                type="email"
                                                required
                                                value={quoteForm.email}
                                                onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                                                placeholder="name@domain.com"
                                                className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist focus:outline-none focus:border-amber-500"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-stone block mb-1">Phone Number</label>
                                            <input
                                                type="tel"
                                                value={quoteForm.phone}
                                                onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                                                placeholder="(555) 000-0000"
                                                className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist focus:outline-none focus:border-amber-500"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-3">
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-stone block mb-1">Destination ZIP Code *</label>
                                            <input
                                                type="text"
                                                required
                                                value={quoteForm.zip}
                                                onChange={(e) => setQuoteForm({ ...quoteForm, zip: e.target.value })}
                                                placeholder="e.g. 90210, 10001"
                                                className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist focus:outline-none focus:border-amber-500 font-mono"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-stone block mb-1">State</label>
                                            <input
                                                type="text"
                                                value={quoteForm.state}
                                                onChange={(e) => setQuoteForm({ ...quoteForm, state: e.target.value })}
                                                placeholder="e.g. CA, NY, TX"
                                                className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist focus:outline-none focus:border-amber-500"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-[9px] uppercase tracking-wider font-mono text-stone block mb-1">Jobsite Delivery Notes (Optional)</label>
                                        <textarea
                                            rows={2}
                                            value={quoteForm.notes}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, notes: e.target.value })}
                                            placeholder="Requires Liftgate, Residential Street, Commercial Loading Dock..."
                                            className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist focus:outline-none focus:border-amber-500"
                                        />
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={isSubmittingQuote}
                                    className="w-full py-3.5 bg-amber-500 hover:bg-amber-400 text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-lg active:scale-98 disabled:opacity-50 cursor-pointer"
                                >
                                    {isSubmittingQuote ? "Submitting Request..." : "Request Freight Quote"}
                                </button>
                            </form>
                        ) : (
                            items.map((item) => {
                                const lineTotal = (item.boxes * item.pricePerBox).toFixed(2);
                                return (
                                    <div key={item.sku} className="pt-4 first:pt-0 flex gap-4">
                                        {/* Thumbnail */}
                                        <div className="relative w-20 h-20 rounded-lg overflow-hidden bg-paper border border-line shrink-0">
                                            <Image
                                                src={item.image}
                                                alt={item.name}
                                                fill
                                                className="object-cover"
                                            />
                                        </div>

                                        {/* Item Info */}
                                        <div className="flex-1 min-w-0">
                                            <div className="flex justify-between items-start">
                                                <h4 className="text-sm font-serif font-bold text-ink truncate pr-2">
                                                    {item.name}
                                                </h4>
                                                <button
                                                    onClick={() => removeItem(item.sku)}
                                                    className="text-mist hover:text-rose-400 transition-colors p-1 cursor-pointer"
                                                    title="Remove item"
                                                >
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"/></svg>
                                                </button>
                                            </div>

                                            <p className="text-[10px] text-stone uppercase tracking-wider font-mono">
                                                {item.color} • {item.finish} • {item.size}
                                            </p>
                                            <p className="text-[9px] text-mist font-mono">
                                                {item.sqft} SQFT ({item.sqftPerBox} sf/box)
                                            </p>

                                            <div className="flex items-center justify-between mt-3">
                                                {/* Boxes Adjuster */}
                                                <div className="flex items-center bg-paper border border-line rounded-md overflow-hidden">
                                                    <button
                                                        onClick={() => updateQuantity(item.sku, item.boxes - 1)}
                                                        className="px-2.5 py-1 text-stone hover:text-gold hover:bg-sand transition-colors font-bold text-xs cursor-pointer"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="px-2 text-xs font-mono font-bold text-ink min-w-[32px] text-center">
                                                        {item.boxes} {item.boxes === 1 ? 'box' : 'bxs'}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.sku, item.boxes + 1)}
                                                        className="px-2.5 py-1 text-stone hover:text-gold hover:bg-sand transition-colors font-bold text-xs cursor-pointer"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                {/* Price */}
                                                <div className="text-right">
                                                    <span className="text-sm font-playfair font-bold text-ink block">
                                                        ${lineTotal}
                                                    </span>
                                                    <span className="text-[9px] text-stone font-mono">
                                                        ${item.pricePerSqft.toFixed(2)} / sqft
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                );
                            })
                        )}

                    </div>

                    {/* Footer: Destination toggle & Financial summary */}
                    {items.length > 0 && !quoteSubmitted && (
                        <div className="p-6 border-t border-line bg-ivory space-y-4">
                            
                            {/* Destination Selector Tabs */}
                            <div>
                                <label className="text-[9px] uppercase tracking-widest font-mono text-stone block mb-2 font-bold">
                                    Delivery Destination
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDeliveryType("florida");
                                            setOutOfStateMode(false);
                                        }}
                                        className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border text-left flex flex-col cursor-pointer ${
                                            !outOfStateMode
                                                ? "bg-sand border-gold/60 text-ink shadow-sm"
                                                : "bg-paper border-line text-stone hover:border-gold"
                                        }`}
                                    >
                                        <span>Florida / Pickup</span>
                                        <span className="text-[8px] font-normal text-gold">Direct Order</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDeliveryType("out_of_state");
                                            setOutOfStateMode(true);
                                        }}
                                        className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all border text-left flex flex-col cursor-pointer ${
                                            outOfStateMode
                                                ? "bg-sand border-gold/60 text-ink shadow-sm"
                                                : "bg-paper border-line text-stone hover:border-gold"
                                        }`}
                                    >
                                        <span>Outside Florida</span>
                                        <span className="text-[8px] font-normal text-stone">Freight Quote</span>
                                    </button>
                                </div>
                            </div>

                            {/* Financial Calculations Box */}
                            <div className="space-y-2 pt-2 border-t border-line text-xs">
                                <div className="flex justify-between text-stone">
                                    <span>Material Subtotal</span>
                                    <span className="font-mono text-ink">${subtotal.toFixed(2)}</span>
                                </div>

                                <div className="flex justify-between text-stone">
                                    <span className="flex items-center gap-1">
                                        <span>Sales Tax (7.0%)</span>
                                        <span className="text-[9px] bg-gold/15 text-gold px-1.5 py-0.2 rounded font-mono">FL 7%</span>
                                    </span>
                                    <span className="font-mono text-gold font-bold">${tax.toFixed(2)}</span>
                                </div>

                                <div className="flex justify-between text-stone">
                                    <span>Shipping / Freight</span>
                                    <span className="font-mono text-ink">
                                        {outOfStateMode ? "Quoted Separately" : "Pickup / Local Delivery"}
                                    </span>
                                </div>

                                <div className="flex justify-between text-base font-bold text-ink pt-2 border-t border-line">
                                    <span className="font-serif">Grand Total</span>
                                    <span className="font-playfair text-xl text-gold">${total.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Clean Checkout Action Button */}
                            {!outOfStateMode ? (
                                <button
                                    onClick={handleCheckout}
                                    disabled={isCheckingOut}
                                    className="w-full py-4 bg-gold hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-lg active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
                                >
                                    {isCheckingOut ? (
                                        <>
                                            <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                            <span>Processing...</span>
                                        </>
                                    ) : (
                                        <>
                                            <span>Proceed to Checkout</span>
                                            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                                        </>
                                    )}
                                </button>
                            ) : (
                                <button
                                    onClick={() => setOutOfStateMode(true)}
                                    className="w-full py-3.5 bg-sand hover:bg-sand border border-line text-ink rounded-xl text-xs font-bold uppercase tracking-widest transition-all cursor-pointer"
                                >
                                    Enter Destination ZIP for Quote
                                </button>
                            )}

                        </div>
                    )}

                </div>
            </div>
        </div>
    );
}
