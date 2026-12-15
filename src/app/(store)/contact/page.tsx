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
            setError("Add your name, email and a short message so we can reply.");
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
            <section className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-12 sm:pt-20 pb-24 grid grid-cols-1 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] gap-14 lg:gap-24">
                {/* Left: details */}
                <div>
                    <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.04] text-ink">Tell us about your project</h1>
                    <p className="mt-7 max-w-md text-[17px] leading-relaxed text-stone">
                        Ask about a collection, a quote or trade pricing. Adrian Castilla replies the same business day.
                    </p>

                    <div className="mt-12 border-t border-line">
                        {[
                            ["Call or text", <a key="p" href="tel:+17867814383" className="link-line">(786) 781-4383</a>],
                            ["Email", <a key="e" href="mailto:adrian@castileusa.com" className="link-line">adrian@castileusa.com</a>],
                            ["Hours", "Monday to Friday, 9 AM to 4 PM"],
                            ["Visits", "By appointment, in person, at your project or by video"],
                        ].map(([k, v]) => (
                            <div key={k as string} className="grid grid-cols-[110px_minmax(0,1fr)] sm:grid-cols-[150px_minmax(0,1fr)] gap-4 py-5 border-b border-line">
                                <span className="text-[16px] text-stone pt-1">{k}</span>
                                <span className="text-[19px] text-ink leading-snug">{v}</span>
                            </div>
                        ))}
                    </div>

                    <div className="mt-10">
                                                <p className="text-[18px] text-ink max-w-[44ch]">Rather see the tile first? Reserve an hour and we will have the pieces ready.</p>
                        <Link href="/book" className="btn-outline mt-5">Book a visit</Link>
                    </div>
                </div>

                {/* Right: form */}
                <div className="bg-paper p-6 sm:p-10 self-start">
                    {state === "sent" ? (
                        <div className="py-16 text-center">
                            <div className="mx-auto mb-7 h-14 w-14 rounded-full bg-ink flex items-center justify-center text-white">
                                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                            </div>
                            <h2 className="font-display text-[34px] text-ink">Message sent</h2>
                            <p className="mt-3 text-stone">Adrian will reply by email or phone the same business day.</p>
                            <Link href="/products" className="btn-outline mt-8">Browse collections</Link>
                        </div>
                    ) : (
                        <form onSubmit={submit} noValidate>
                            <h2 className="font-display text-[34px] text-ink">Send a message</h2>
                            <div className="h-6" />

                            <p className="eyebrow mb-3">What is it about?</p>
                            <div className="flex flex-wrap gap-2 mb-8">
                                {TOPICS.map(t => (
                                    <button key={t} type="button" onClick={() => setForm({ ...form, projectType: t })} aria-pressed={form.projectType === t}
                                        className={`px-4 py-2.5 border text-[15px] cursor-pointer transition-colors ${form.projectType === t ? "bg-ink border-ink text-white" : "bg-white border-line text-ink hover:border-ink"}`}>
                                        {t}
                                    </button>
                                ))}
                            </div>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <label className="block"><span className="eyebrow block mb-1.5">Full name (required)</span><input className="field" autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} /></label>
                                <label className="block"><span className="eyebrow block mb-1.5">Email (required)</span><input className="field" type="email" autoComplete="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} /></label>
                                <label className="block"><span className="eyebrow block mb-1.5">Phone</span><input className="field" type="tel" autoComplete="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} /></label>
                                <label className="block"><span className="eyebrow block mb-1.5">Company or firm</span><input className="field" autoComplete="organization" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} /></label>
                                <label className="block sm:col-span-2"><span className="eyebrow block mb-1.5">Project details (required)</span><textarea className="field min-h-[160px] resize-y" placeholder="Square footage, timing, collections you like"
                                    value={form.message} onChange={e => setForm({ ...form, message: e.target.value })} /></label>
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
