"use client";

import { useState } from "react";
import Link from "next/link";
import { useCart } from "../../../context/CartContext";
import BagItem from "../../components/BagItem";

const usd = (n: number) => n.toLocaleString("en-US", { style: "currency", currency: "USD" });

export default function CartPage() {
    const { items, clearCart, totalBoxes, totalSqft, subtotal, tax, total, deliveryType, setDeliveryType } = useCart();
    const freight = deliveryType === "out_of_state";

    const [busy, setBusy] = useState(false);
    const [error, setError] = useState("");
    const [quoteRef, setQuoteRef] = useState("");
    const [form, setForm] = useState({ name: "", email: "", phone: "", zip: "", state: "", notes: "" });
    const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setForm({ ...form, [k]: e.target.value });

    const post = async (url: string, body: unknown) => {
        const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
        return res.json();
    };

    const checkout = async () => {
        setBusy(true);
        setError("");
        try {
            const data = await post("/api/store-checkout", { items, deliveryType });
            if (data.url) { window.location.href = data.url; return; }
            setError("Checkout did not open. Try again, or call (786) 781-4383 and we will take the order.");
        } catch {
            setError("No connection. Check your internet and try again.");
        }
        setBusy(false);
    };

    const requestQuote = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim() || !form.zip.trim()) {
            setError("Add your name, email and destination ZIP code.");
            return;
        }
        setBusy(true);
        setError("");
        try {
            const data = await post("/api/freight-quote", {
                name: form.name, email: form.email, phone: form.phone, destinationZip: form.zip, destinationState: form.state, notes: form.notes,
                items, subtotal, totalSqft, totalBoxes,
            });
            if (data.success) setQuoteRef(data.quoteRef);
            else setError(data.error || "We could not save your request. Try again, or call (786) 781-4383.");
        } catch {
            setError("No connection. Check your internet and try again.");
        }
        setBusy(false);
    };

    const destination = (on: boolean) => `text-left p-4 border cursor-pointer transition-colors ${on ? "border-ink ring-1 ring-ink bg-white" : "border-line bg-white hover:border-ink"}`;

    return (
        <div className="bg-white pt-[76px] sm:pt-[88px] pb-28 min-h-[70vh]">
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-12 sm:pt-16">
                <div className="flex flex-wrap items-baseline justify-between gap-4">
                    <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.04] text-ink">Your bag</h1>
                    {items.length > 0 && <button type="button" onClick={clearCart} className="text-[16px] text-stone link-line cursor-pointer">Empty bag</button>}
                </div>

                {items.length === 0 ? (
                    <div className="mt-6">
                        <p className="text-[18px] text-stone max-w-[52ch]">Nothing here yet. Choose a tile, enter your square footage and we work out the boxes for you.</p>
                        <Link href="/products" className="btn-ink mt-8">Browse collections</Link>
                    </div>
                ) : (
                    <div className="mt-10 grid lg:grid-cols-[7fr_5fr] gap-12 lg:gap-16 items-start">
                        <div>
                            <ul className="divide-y divide-line border-y border-line">
                                {items.map(item => <BagItem key={item.sku} item={item} />)}
                            </ul>
                            <p className="mt-5 text-[16px] leading-relaxed text-stone max-w-[62ch]">
                                Tile is sold by the full box. Order everything together to keep the color consistent, and save a few spare pieces for repairs.
                            </p>
                        </div>

                        <section className="bg-paper p-6 sm:p-8 lg:sticky lg:top-[112px]" aria-label="Order summary">
                            <h2 className="font-display text-[28px] text-ink">Where is it going?</h2>
                            <div className="mt-4 grid grid-cols-2 gap-3">
                                <button type="button" aria-pressed={!freight} onClick={() => { setDeliveryType("florida"); setError(""); }} className={destination(!freight)}>
                                    <span className="block text-[16px] font-semibold text-ink">Florida</span>
                                    <span className="block text-[14px] text-stone">Pickup or local delivery</span>
                                </button>
                                <button type="button" aria-pressed={freight} onClick={() => { setDeliveryType("out_of_state"); setError(""); }} className={destination(freight)}>
                                    <span className="block text-[16px] font-semibold text-ink">Another state</span>
                                    <span className="block text-[14px] text-stone">Freight quote first</span>
                                </button>
                            </div>

                            <dl className="mt-7 space-y-3 text-[16px]">
                                <Row k={`Material, ${totalBoxes} ${totalBoxes === 1 ? "box" : "boxes"} (${totalSqft} sq ft)`} v={usd(subtotal)} />
                                {freight ? (
                                    <Row k="Freight and tax" v="In your quote" />
                                ) : (
                                    <>
                                        <Row k="Florida sales tax, 7%" v={usd(tax)} />
                                        <Row k="Pickup or delivery" v="Arranged after you order" />
                                        <div className="flex justify-between items-baseline gap-4 pt-4 border-t border-line text-ink">
                                            <dt className="font-semibold">Total</dt>
                                            <dd className="text-[26px] font-semibold">{usd(total)}</dd>
                                        </div>
                                    </>
                                )}
                            </dl>

                            {!freight ? (
                                <>
                                    <button type="button" onClick={checkout} disabled={busy} className="btn-ink w-full mt-7 !py-5">{busy ? "Opening checkout…" : "Check out"}</button>
                                    <p className="mt-3 text-[14px] text-stone">You pay by card on Stripe&apos;s secure page. Castile never sees your card number.</p>
                                </>
                            ) : quoteRef ? (
                                <div className="mt-7 bg-white p-5" role="status">
                                    <p className="text-[18px] font-semibold text-ink">Freight quote requested</p>
                                    <p className="mt-1.5 text-[16px] text-stone">Your reference is {quoteRef}. We will email the freight cost to {form.email} within one business day. You pay nothing until you accept it.</p>
                                </div>
                            ) : (
                                <form onSubmit={requestQuote} noValidate className="mt-7 grid grid-cols-2 gap-4">
                                    <Field label="Full name" wide><input className="field" autoComplete="name" value={form.name} onChange={set("name")} /></Field>
                                    <Field label="Email" wide><input className="field" type="email" autoComplete="email" value={form.email} onChange={set("email")} /></Field>
                                    <Field label="Phone (optional)" wide><input className="field" type="tel" autoComplete="tel" value={form.phone} onChange={set("phone")} /></Field>
                                    <Field label="ZIP code"><input className="field" inputMode="numeric" autoComplete="postal-code" value={form.zip} onChange={set("zip")} /></Field>
                                    <Field label="State"><input className="field" autoComplete="address-level1" value={form.state} onChange={set("state")} /></Field>
                                    <Field label="Delivery notes (optional)" wide><textarea className="field resize-y" rows={2} placeholder="Liftgate, residential street, loading dock" value={form.notes} onChange={set("notes")} /></Field>
                                    <button type="submit" disabled={busy} className="btn-ink col-span-2 !py-5">{busy ? "Sending…" : "Request freight quote"}</button>
                                </form>
                            )}

                            {error && <p className="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-[15px] text-red-800" role="alert">{error}</p>}

                            <p className="mt-7 text-[15px] text-stone">Want someone to check the order first? Call Adrian at <a href="tel:+17867814383" className="text-ink link-line whitespace-nowrap">(786) 781-4383</a>.</p>
                        </section>
                    </div>
                )}
            </div>
        </div>
    );
}

function Row({ k, v }: { k: string; v: string }) {
    return (
        <div className="flex justify-between gap-4">
            <dt className="text-stone">{k}</dt>
            <dd className="text-ink text-right">{v}</dd>
        </div>
    );
}

function Field({ label, wide, children }: { label: string; wide?: boolean; children: React.ReactNode }) {
    return (
        <label className={wide ? "col-span-2" : ""}>
            <span className="eyebrow block mb-1.5">{label}</span>
            {children}
        </label>
    );
}
