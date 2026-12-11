"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../../../context/CartContext";

export default function CartPage() {
    const {
        items,
        removeItem,
        updateQuantity,
        clearCart,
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

    const handleCheckout = async () => {
        if (items.length === 0) return;
        setIsCheckingOut(true);
        try {
            const res = await fetch("/api/store-checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    items,
                    deliveryType,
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
            console.error("Checkout error:", err);
            alert("Connection error. Please try again.");
            setIsCheckingOut(false);
        }
    };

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
            console.error("Quote error:", err);
            alert("Failed to submit quote. Please try again.");
        } finally {
            setIsSubmittingQuote(false);
        }
    };

    return (
        <div className="min-h-screen bg-ivory text-ink pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-7xl mx-auto">
                
                {/* Editorial Header */}
                <div className="mb-12 pb-8 border-b border-line flex flex-col sm:flex-row sm:items-end justify-between gap-6">
                    <div>
                        <span className="text-gold font-mono text-[10px] sm:text-xs uppercase tracking-[0.3em] font-bold block mb-2">
                            Castile Procurement • Order Summary
                        </span>
                        <h1 className="text-4xl sm:text-6xl font-playfair font-bold text-ink tracking-tight">
                            Shopping Bag
                        </h1>
                    </div>

                    {items.length > 0 && (
                        <button
                            onClick={clearCart}
                            className="text-xs uppercase tracking-wider text-stone hover:text-rose-400 transition-colors underline self-start sm:self-auto font-mono cursor-pointer"
                        >
                            Clear All Items
                        </button>
                    )}
                </div>

                {items.length === 0 ? (
                    <div className="text-center py-28 border border-dashed border-line rounded-3xl bg-ivory p-8 space-y-6">
                        <div className="w-20 h-20 rounded-full bg-paper border border-line mx-auto flex items-center justify-center text-stone">
                            <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                        </div>
                        <h2 className="text-2xl font-playfair font-bold text-ink">Your Shopping Bag is Currently Empty</h2>
                        <p className="text-sm text-stone max-w-md mx-auto font-light leading-relaxed">
                            Browse our curated architectural porcelain surfaces and artisan luxury accents to add items to your project.
                        </p>
                        <Link
                            href="/products"
                            className="inline-block px-8 py-4 bg-ink text-white rounded-full text-xs font-bold uppercase tracking-widest hover:bg-gold-dark transition-colors shadow-lg"
                        >
                            Explore Collections
                        </Link>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 items-start">
                        
                        {/* Items Table / List */}
                        <div className="lg:col-span-2 space-y-6">
                            <div className="bg-ivory border border-line rounded-2xl p-6 divide-y divide-line">
                                {items.map((item) => {
                                    const lineTotal = (item.boxes * item.pricePerBox).toFixed(2);
                                    return (
                                        <div key={item.sku} className="py-6 first:pt-0 last:pb-0 flex flex-col sm:flex-row gap-6 items-start sm:items-center justify-between">
                                            
                                            <div className="flex gap-4 items-center">
                                                <div className="relative w-24 h-24 rounded-xl overflow-hidden bg-paper border border-line shrink-0">
                                                    <Image
                                                        src={item.image}
                                                        alt={item.name}
                                                        fill
                                                        className="object-cover"
                                                    />
                                                </div>
                                                <div className="space-y-1">
                                                    <h3 className="text-lg font-playfair font-bold text-ink">
                                                        {item.name}
                                                    </h3>
                                                    <p className="text-xs text-stone font-mono">
                                                        Color: <strong className="text-ink">{item.color}</strong> • Finish: <strong className="text-ink">{item.finish}</strong>
                                                    </p>
                                                    <p className="text-xs text-stone font-mono">
                                                        Format: {item.size} • SKU: {item.sku}
                                                    </p>
                                                    <p className="text-[11px] text-gold font-mono">
                                                        ${item.pricePerSqft.toFixed(2)} / sqft (${item.pricePerBox.toFixed(2)} / box • {item.sqftPerBox} sf/box)
                                                    </p>
                                                </div>
                                            </div>

                                            {/* Quantity & Actions */}
                                            <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-4">
                                                <div className="flex items-center bg-paper border border-line rounded-lg overflow-hidden">
                                                    <button
                                                        onClick={() => updateQuantity(item.sku, item.boxes - 1)}
                                                        className="px-3 py-1.5 text-stone hover:text-gold hover:bg-sand transition-colors font-bold text-sm cursor-pointer"
                                                    >
                                                        −
                                                    </button>
                                                    <span className="px-3 text-xs font-mono font-bold text-ink min-w-[40px] text-center">
                                                        {item.boxes} {item.boxes === 1 ? 'box' : 'boxes'}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.sku, item.boxes + 1)}
                                                        className="px-3 py-1.5 text-stone hover:text-gold hover:bg-sand transition-colors font-bold text-sm cursor-pointer"
                                                    >
                                                        +
                                                    </button>
                                                </div>

                                                <div className="text-right">
                                                    <span className="text-xl font-playfair font-bold text-ink block">
                                                        ${lineTotal}
                                                    </span>
                                                    <span className="text-[10px] text-stone font-mono block">
                                                        {item.sqft} SQFT Total
                                                    </span>
                                                </div>

                                                <button
                                                    onClick={() => removeItem(item.sku)}
                                                    className="text-xs text-mist hover:text-rose-400 transition-colors font-mono underline cursor-pointer"
                                                >
                                                    Remove
                                                </button>
                                            </div>

                                        </div>
                                    );
                                })}
                            </div>

                            {/* Additional Logistics Guidance */}
                            <div className="bg-ivory border border-line rounded-2xl p-6 text-xs text-stone space-y-2">
                                <p className="font-semibold text-ink uppercase tracking-wider text-[11px] font-mono">
                                    Full-Box Distribution Protocol
                                </p>
                                <p className="font-light leading-relaxed">
                                    • Porcelain tiles are shipped in factory-sealed structural cartons on shrink-wrapped pallets to eliminate transit damage.
                                </p>
                                <p className="font-light leading-relaxed">
                                    • Florida orders include free warehouse staging or local flat delivery. National orders outside Florida receive customized LTL carrier freight coordination.
                                </p>
                            </div>
                        </div>


                        {/* Order Summary Column */}
                        <div className="bg-ivory border border-line rounded-2xl p-6 sm:p-8 space-y-6 lg:sticky lg:top-32 shadow-xl">
                            <h2 className="text-xl font-playfair font-bold text-ink pb-4 border-b border-line">
                                Order Summary
                            </h2>

                            {/* Destination Tabs */}
                            <div>
                                <label className="text-[10px] uppercase tracking-widest font-mono text-stone block mb-2 font-bold">
                                    Select Shipping Destination
                                </label>
                                <div className="grid grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setDeliveryType("florida");
                                            setOutOfStateMode(false);
                                        }}
                                        className={`py-2.5 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border text-left flex flex-col cursor-pointer ${
                                            !outOfStateMode
                                                ? "bg-sand border-gold text-ink shadow-md"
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
                                        className={`py-2.5 px-3 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all border text-left flex flex-col cursor-pointer ${
                                            outOfStateMode
                                                ? "bg-sand border-gold text-ink shadow-md"
                                                : "bg-paper border-line text-stone hover:border-gold"
                                        }`}
                                    >
                                        <span>Outside Florida</span>
                                        <span className="text-[8px] font-normal text-stone">Freight Quote</span>
                                    </button>
                                </div>
                            </div>

                            {/* Calculation Rows */}
                            <div className="space-y-3 pt-4 border-t border-line text-sm">
                                <div className="flex justify-between text-stone">
                                    <span>Material Subtotal ({totalBoxes} {totalBoxes === 1 ? 'box' : 'boxes'})</span>
                                    <span className="font-mono text-ink">${subtotal.toFixed(2)}</span>
                                </div>

                                <div className="flex justify-between text-stone">
                                    <span className="flex items-center gap-1.5">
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

                                <div className="flex justify-between text-lg font-bold text-ink pt-4 border-t border-line">
                                    <span className="font-serif">Grand Total</span>
                                    <span className="font-playfair text-2xl text-gold">${total.toFixed(2)}</span>
                                </div>
                            </div>

                            {/* Clean Action Button */}
                            {!outOfStateMode ? (
                                <button
                                    onClick={handleCheckout}
                                    disabled={isCheckingOut}
                                    className="w-full py-4 bg-gold hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-xl active:scale-98 flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer"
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
                            ) : quoteSubmitted ? (
                                <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-center text-xs space-y-1">
                                    <p className="font-bold">Freight Quote Requested: {quoteSubmitted}</p>
                                    <p className="text-[10px] text-stone">We will email you a formal payable invoice within 24 hours.</p>
                                </div>
                            ) : (
                                <form onSubmit={handleQuoteSubmit} className="space-y-3 pt-2">
                                    <input
                                        type="text"
                                        required
                                        placeholder="Full Name *"
                                        value={quoteForm.name}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
                                        className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist"
                                    />
                                    <input
                                        type="email"
                                        required
                                        placeholder="Email Address *"
                                        value={quoteForm.email}
                                        onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                                        className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist"
                                    />
                                    <div className="grid grid-cols-2 gap-2">
                                        <input
                                            type="text"
                                            required
                                            placeholder="Destination ZIP *"
                                            value={quoteForm.zip}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, zip: e.target.value })}
                                            className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist font-mono"
                                        />
                                        <input
                                            type="text"
                                            placeholder="State (e.g. CA)"
                                            value={quoteForm.state}
                                            onChange={(e) => setQuoteForm({ ...quoteForm, state: e.target.value })}
                                            className="w-full bg-paper border border-line rounded-lg p-2.5 text-xs text-ink placeholder:text-mist"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={isSubmittingQuote}
                                        className="w-full py-3.5 bg-gold hover:bg-gold-dark text-white rounded-xl text-xs font-bold uppercase tracking-widest transition-all shadow-md active:scale-98 disabled:opacity-50 cursor-pointer"
                                    >
                                        {isSubmittingQuote ? "Submitting..." : "Request Freight Quote"}
                                    </button>
                                </form>
                            )}

                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}
