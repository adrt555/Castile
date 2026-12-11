"use client";

import { useState } from "react";
import Link from "next/link";

const TOPICS = ["Porcelain Tile", "Indoor & Outdoor", "Keystone", "Coral Stone", "Trade / Designer", "Order support"];

export default function ContactPage() {
    const [form, setForm] = useState({ name: "", email: "", phone: "", company: "", projectType: TOPICS[0], message: "" });
    const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
    const [error, setError] = useState("");

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
            setError("Please add your name, email and a short message.");
            return;
        }
        setError("");
        setState("sending");
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(form),
            });
            const data = await res.json();
            if (!res.ok || !data.success) throw new Error(data.error || "Failed to send message. Please try again.");
            setState("sent");
        } catch (err) {
            setState("idle");
            setError(err instanceof Error ? err.message : "Failed to send message.");
        }
    };

    return (
        <div className="bg-ivory pt-[76px] sm:pt-[88px]">
            <section className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-16 sm:pt-24 pb-24 grid lg:grid-cols-[1fr_1.15fr] gap-16 lg:gap-24">
                {/* Left: details */}
                <div>
                    <p className="eyebrow mb-5">Contact</p>
                    <h1 className="font-display text-[52px] sm:text-[80px] leading-[0.95] text-ink">Let&apos;s talk about your space.</h1>
                    <p className="mt-7 max-w-md text-[17px] leading-relaxed text-stone">
                        Questions on a collection, a quote for your project, or trade pricing — write to us and we reply the same business day.
                    </p>

                    <div className="mt-12 border-t border-line">
                        {[
                            ["Call or text", <a key="p" href="tel:+17867814383" className="link-line">(786) 781-4383</a>],
                            ["Email", <a key="e" href="mailto:adrian@castileusa.com" className="link-line">adrian@castileusa.com</a>],
                            ["Hours", "Monday – Friday · 9:00 AM – 4:00 PM"],
                            ["Visits", "By appointment — showroom, on site or video"],
                        ].map(([k, v]) => (
                            <div key={k as string} className="grid grid-cols-[150px_1fr] gap-4 py-5 border-b border-line">
                                <span className="font-caps text-[10.5px] tracking-[0.26em] text-gold pt-1">{k}</span>
                                <span className="font-display text-[24px] text-ink leading-snug">{v}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-12 bg-charcoal text-white p-8 sm:p-10">
                        <p className="eyebrow !text-gold-light mb-4">Prefer to meet?</p>
                        <p className="font-display text-3xl leading-tight">Book a private one-hour consultation and see the real pieces.</p>
                        <Link href="/book" className="btn-gold mt-7">Book a consultation</Link>
                    </div>
                </div>

                {/* Right: form */}
                <div className="bg-paper border border-line p-6 sm:p-12 self-start">
                    {state === "sent" ? (
                        <div className="py-16 text-center">
                            <div className="mx-auto mb-7 h-14 w-14 rounded-full border border-gold flex items-center justify-center text-gold">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                            </div>
                            <h2 className="font-display text-4xl text-ink">Message received.</h2>
                            <p className="mt-3 text-stone">Adrian will get back to you shortly.</p>
                            <Link href="/products" className="btn-outline mt-8">Browse collections</Link>
                        </div>
                    ) : (
                        <form onSubmit={submit} noValidate>
                            <h2 className="font-display text-[34px] text-ink">Send a message</h2>
                            <div className="gold-rule mt-4 mb-8" />

                            <p className="font-caps text-[10.5px] tracking-[0.26em] text-gold mb-3">Topic</p>
                            <div className="flex flex-wrap gap-2 mb-8">
                                {TOPICS.map(t => (
                                    <button key={t} type="button" onClick={() => setForm({ ...form, projectType: t })} aria-pressed={form.projectType === t}
                                        className={`px-4 py-2.5 border text-[13.5px] cursor-pointer transition-colors ${form.projectType === t ? "bg-ink border-ink text-white" : "bg-white border-line text-ink hover:border-gold"}`}>
                                        {t}
                                    </button>
                                ))}
                            </div>

                            <div className="grid sm:grid-cols-2 gap-3">
                                <input className="field" placeholder="Full name *" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} />
                                <input className="field" placeholder="Email *" type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
                                <input className="field" placeholder="Phone" type="tel" autoComplete="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                                <input className="field" placeholder="Company / firm" autoComplete="organization" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
                                <textarea className="field sm:col-span-2 min-h-[160px] resize-y" placeholder="Tell us about the project: square footage, timing, collections you like… *"
                                    value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} />
                            </div>

                            {error && <p className="mt-5 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}

                            <button type="submit" disabled={state === "sending"} className="btn-ink w-full mt-8 !py-5">
                                {state === "sending" ? "Sending…" : "Send message"}
                            </button>
                        </form>
                    )}
                </div>
            </section>
        </div>
    );
}
