"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";

type Lang = "es" | "en";

const SLOTS = ["09:00 AM", "10:00 AM", "11:00 AM", "01:00 PM", "02:00 PM", "03:00 PM"];

const T = {
    es: {
        eyebrow: "Agenda tu cita",
        title: "Una hora, dedicada a tu proyecto.",
        intro: "Reserva una consulta privada de una hora con Adrian Castilla. Traemos las piezas reales para que veas color, textura y formato antes de decidir.",
        interest: "¿Qué estás buscando?",
        interests: ["Porcelain Tile", "Indoor & Outdoor", "Keystone", "Coral Stone", "Aún no lo sé"],
        format: "¿Cómo prefieres reunirte?",
        formats: [
            { v: "Showroom Consultation", l: "Consulta en showroom", d: "Muestras físicas, con calma" },
            { v: "On-site Visit", l: "Visita a tu proyecto", d: "Medimos y vemos la luz real" },
            { v: "Virtual Video (Zoom)", l: "Video llamada", d: "Desde donde estés" },
            { v: "Phone Call", l: "Llamada", d: "Rápido y directo" },
        ],
        project: "Tipo de proyecto",
        projects: [
            { v: "Residential", l: "Residencial" },
            { v: "Commercial", l: "Comercial" },
            { v: "Architecture / Design", l: "Arquitecto / Diseñador" },
        ],
        date: "Elige el día",
        time: "Elige la hora",
        loading: "Consultando disponibilidad…",
        none: "No quedan horarios este día. Prueba otra fecha.",
        details: "Tus datos",
        name: "Nombre completo", phone: "Teléfono", email: "Email", company: "Empresa (opcional)",
        notes: "Cuéntanos del proyecto (metros, fechas, colección que te gustó…)",
        submit: "Confirmar solicitud", sending: "Enviando…",
        required: "Completa nombre, teléfono, email, día y hora.",
        doneTitle: "¡Solicitud recibida!",
        doneBody: "Adrian te confirmará la cita por teléfono o email en breve.",
        addCal: "Añadir al calendario", another: "Hacer otra reserva",
        or: "¿Prefieres hablar ahora?", call: "Llamar", whatsapp: "Mensaje de texto",
        weekdays: "Lunes a viernes · citas de 1 hora",
        interestedIn: "Interesado en",
        hint: "Respondemos el mismo día hábil.",
    },
    en: {
        eyebrow: "Scan to book",
        title: "One hour, devoted to your project.",
        intro: "Book a private one-hour consultation with Adrian Castilla. We bring the real pieces so you can judge color, texture and format before you decide.",
        interest: "What are you looking for?",
        interests: ["Porcelain Tile", "Indoor & Outdoor", "Keystone", "Coral Stone", "Not sure yet"],
        format: "How would you like to meet?",
        formats: [
            { v: "Showroom Consultation", l: "Showroom consultation", d: "Physical samples, unhurried" },
            { v: "On-site Visit", l: "Visit your project", d: "We measure and see the real light" },
            { v: "Virtual Video (Zoom)", l: "Video call", d: "From wherever you are" },
            { v: "Phone Call", l: "Phone call", d: "Quick and direct" },
        ],
        project: "Project type",
        projects: [
            { v: "Residential", l: "Residential" },
            { v: "Commercial", l: "Commercial" },
            { v: "Architecture / Design", l: "Architect / Designer" },
        ],
        date: "Choose a day",
        time: "Choose a time",
        loading: "Checking availability…",
        none: "No times left on this day. Please try another date.",
        details: "Your details",
        name: "Full name", phone: "Phone", email: "Email", company: "Company (optional)",
        notes: "Tell us about the project (square feet, timing, a collection you liked…)",
        submit: "Request appointment", sending: "Sending…",
        required: "Please complete name, phone, email, day and time.",
        doneTitle: "Request received!",
        doneBody: "Adrian will confirm your appointment by phone or email shortly.",
        addCal: "Add to calendar", another: "Book another time",
        or: "Rather talk now?", call: "Call", whatsapp: "Text us",
        weekdays: "Monday to Friday · 1-hour appointments",
        interestedIn: "Interested in",
        hint: "We reply the same business day.",
    },
};

function ymd(d: Date) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function slotToHour(slot: string) {
    const [hm, ap] = slot.split(" ");
    let h = parseInt(hm.split(":")[0], 10);
    if (ap === "PM" && h !== 12) h += 12;
    return h;
}
function nextWeekdays(n: number) {
    const out: Date[] = [];
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    // skip today if the last slot has already started
    if (new Date().getHours() >= 15) d.setDate(d.getDate() + 1);
    while (out.length < n) {
        if (d.getDay() !== 0 && d.getDay() !== 6) out.push(new Date(d));
        d.setDate(d.getDate() + 1);
    }
    return out;
}

export default function BookingClient({ collection, color, heroImage }: { collection?: string; color?: string; heroImage?: string }) {
    const [lang, setLang] = useState<Lang>("es");
    const t = T[lang];

    useEffect(() => {
        if (typeof navigator !== "undefined" && !navigator.language.toLowerCase().startsWith("es")) setLang("en");
    }, []);

    const days = useMemo(() => nextWeekdays(15), []);
    const [interests, setInterests] = useState<number[]>([]);
    const [format, setFormat] = useState(0);
    const [project, setProject] = useState(0);
    const [date, setDate] = useState<string>(ymd(days[0]));
    const [booked, setBooked] = useState<string[] | null>(null);
    const [slot, setSlot] = useState("");
    const [form, setForm] = useState({ name: "", phone: "", email: "", company: "", notes: "" });
    const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">("idle");
    const [error, setError] = useState("");

    useEffect(() => {
        let alive = true;
        setBooked(null);
        setSlot("");
        fetch(`/api/appointments?date=${date}`)
            .then(r => r.json())
            .then(d => { if (alive) setBooked(Array.isArray(d.bookedSlots) ? d.bookedSlots : []); })
            .catch(() => { if (alive) setBooked([]); });
        return () => { alive = false; };
    }, [date]);

    const isToday = date === ymd(new Date());
    const nowHour = new Date().getHours();
    const slotOpen = (s: string) => !(booked || []).includes(s) && !(isToday && slotToHour(s) <= nowHour);
    const openSlots = SLOTS.filter(slotOpen);

    const dayLabel = (d: Date) => ({
        wd: d.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: "short" }).replace(".", ""),
        day: d.getDate(),
        mon: d.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { month: "short" }).replace(".", ""),
    });

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!form.name.trim() || !form.phone.trim() || !form.email.trim() || !slot) { setError(t.required); return; }
        setError("");
        setStatus("sending");
        const interestText = interests.map(i => T.en.interests[i]).join(", ");
        const lines = [
            interestText && `Interested in: ${interestText}`,
            collection && `Collection: ${collection}${color ? ` — ${color}` : ""}`,
            `Language: ${lang === "es" ? "Español" : "English"}`,
            `Source: castileusa.com/book (QR)`,
            form.notes.trim(),
        ].filter(Boolean);
        try {
            const res = await fetch("/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: form.name.trim(), email: form.email.trim(), phone: form.phone.trim(), company: form.company.trim(),
                    projectType: t.projects[project].v, meetingType: t.formats[format].v,
                    date, timeSlot: slot, notes: lines.join("\n"),
                }),
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || "Error");
            setStatus("done");
            window.scrollTo({ top: 0, behavior: "smooth" });
        } catch (err: unknown) {
            setStatus("error");
            setError(err instanceof Error ? err.message : "Error");
            if (res409(err)) setBooked(b => [...(b || []), slot]);
        }
    };
    const res409 = (err: unknown) => err instanceof Error && /already been reserved/i.test(err.message);

    const icsHref = useMemo(() => {
        if (!slot) return "#";
        const [y, m, d] = date.split("-").map(Number);
        const h = slotToHour(slot);
        const pad = (n: number) => String(n).padStart(2, "0");
        const start = `${y}${pad(m)}${pad(d)}T${pad(h)}0000`;
        const end = `${y}${pad(m)}${pad(d)}T${pad(h + 1)}0000`;
        const ics = [
            "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//Castile//Booking//EN", "BEGIN:VEVENT",
            `DTSTART;TZID=America/New_York:${start}`, `DTEND;TZID=America/New_York:${end}`,
            `SUMMARY:Castile — ${t.formats[format].l}`,
            "DESCRIPTION:Adrian Castilla · (786) 781-4383 · adrian@castileusa.com",
            "END:VEVENT", "END:VCALENDAR",
        ].join("\r\n");
        return `data:text/calendar;charset=utf-8,${encodeURIComponent(ics)}`;
    }, [date, slot, format, t]);

    const chosenDay = days.find(d => ymd(d) === date) || days[0];
    const prettyDate = chosenDay.toLocaleDateString(lang === "es" ? "es-US" : "en-US", { weekday: "long", month: "long", day: "numeric" });

    return (
        <div className="bg-ivory">
            {/* Header */}
            <section className="relative pt-[76px] sm:pt-[88px]">
                <div className="relative h-[300px] sm:h-[380px] overflow-hidden bg-charcoal">
                    {heroImage && <Image src={heroImage} alt="" fill priority sizes="100vw" className="object-cover opacity-70 animate-kenburns" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/40 to-transparent" />
                    <div className="absolute inset-x-0 bottom-0 mx-auto max-w-3xl px-5 sm:px-8 pb-10 text-white">
                        <div className="flex items-center justify-between mb-5">
                            <p className="eyebrow !text-gold-light">{t.eyebrow}</p>
                            <div className="flex border border-white/40 text-[11px] font-caps tracking-[0.2em]" role="group" aria-label="Language">
                                {(["es", "en"] as Lang[]).map(l => (
                                    <button key={l} type="button" onClick={() => setLang(l)}
                                        className={`px-3 py-1.5 cursor-pointer transition-colors ${lang === l ? "bg-white text-ink" : "text-white/80 hover:text-white"}`}>
                                        {l.toUpperCase()}
                                    </button>
                                ))}
                            </div>
                        </div>
                        <h1 className="font-display text-[40px] sm:text-6xl leading-[1.02] font-medium">{t.title}</h1>
                    </div>
                </div>
            </section>

            <div className="mx-auto max-w-3xl px-5 sm:px-8 pb-24">
                {status === "done" ? (
                    <div className="py-16 text-center animate-fade-in">
                        <div className="mx-auto mb-8 h-16 w-16 rounded-full border border-gold flex items-center justify-center text-gold">
                            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="m5 12.5 4.5 4.5L19 7.5" /></svg>
                        </div>
                        <h2 className="font-display text-5xl text-ink">{t.doneTitle}</h2>
                        <p className="mt-4 text-stone">{t.doneBody}</p>
                        <div className="mt-10 border-y border-line py-6 grid sm:grid-cols-3 gap-4 text-left sm:text-center">
                            <div><p className="eyebrow mb-1">{lang === "es" ? "Día" : "Day"}</p><p className="font-display text-2xl capitalize">{prettyDate}</p></div>
                            <div><p className="eyebrow mb-1">{lang === "es" ? "Hora" : "Time"}</p><p className="font-display text-2xl">{slot}</p></div>
                            <div><p className="eyebrow mb-1">{lang === "es" ? "Formato" : "Format"}</p><p className="font-display text-2xl">{t.formats[format].l}</p></div>
                        </div>
                        <div className="mt-10 flex flex-col sm:flex-row justify-center gap-3">
                            <a href={icsHref} download="castile-appointment.ics" className="btn-ink">{t.addCal}</a>
                            <Link href="/products" className="btn-outline">{lang === "es" ? "Ver colecciones" : "Browse collections"}</Link>
                        </div>
                    </div>
                ) : (
                    <form onSubmit={submit} className="pt-10" noValidate>
                        <p className="text-stone text-[17px] leading-relaxed">{t.intro}</p>
                        {collection && (
                            <p className="mt-5 inline-flex items-center gap-2 border border-gold/40 bg-white px-4 py-2 text-sm text-ink">
                                <span className="text-gold font-caps text-[10px] tracking-[0.25em]">{t.interestedIn}</span>
                                {collection}{color ? ` · ${color}` : ""}
                            </p>
                        )}

                        {/* 1. Interests */}
                        <Step n={1} title={t.interest}>
                            <div className="flex flex-wrap gap-2.5">
                                {t.interests.map((label, i) => {
                                    const on = interests.includes(i);
                                    return (
                                        <button key={label} type="button" aria-pressed={on}
                                            onClick={() => setInterests(v => on ? v.filter(x => x !== i) : [...v, i])}
                                            className={`px-5 py-3 border text-sm transition-all cursor-pointer ${on ? "bg-ink border-ink text-white" : "bg-white border-line text-ink hover:border-gold"}`}>
                                            {label}
                                        </button>
                                    );
                                })}
                            </div>
                        </Step>

                        {/* 2. Format */}
                        <Step n={2} title={t.format}>
                            <div className="grid sm:grid-cols-2 gap-2.5">
                                {t.formats.map((f, i) => (
                                    <button key={f.v} type="button" onClick={() => setFormat(i)} aria-pressed={format === i}
                                        className={`text-left p-4 border transition-all cursor-pointer ${format === i ? "border-gold bg-white shadow-[inset_0_0_0_1px_var(--color-gold)]" : "border-line bg-white/60 hover:border-gold/60"}`}>
                                        <span className="block font-display text-[22px] text-ink leading-tight">{f.l}</span>
                                        <span className="block text-[13px] text-stone mt-1">{f.d}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2">
                                <span className="eyebrow !text-stone">{t.project}</span>
                                {t.projects.map((p, i) => (
                                    <label key={p.v} className="inline-flex items-center gap-2 text-sm text-ink cursor-pointer">
                                        <input type="radio" name="project" checked={project === i} onChange={() => setProject(i)} className="accent-[var(--color-gold)]" />
                                        {p.l}
                                    </label>
                                ))}
                            </div>
                        </Step>

                        {/* 3. Date & time */}
                        <Step n={3} title={t.date} note={t.weekdays}>
                            <div className="-mx-5 sm:mx-0 px-5 sm:px-0 flex gap-2 overflow-x-auto pb-2 snap-x">
                                {days.map(d => {
                                    const v = ymd(d), on = v === date, l = dayLabel(d);
                                    return (
                                        <button key={v} type="button" onClick={() => setDate(v)} aria-pressed={on}
                                            className={`snap-start shrink-0 w-[68px] py-3 border text-center transition-all cursor-pointer ${on ? "bg-ink border-ink text-white" : "bg-white border-line text-ink hover:border-gold"}`}>
                                            <span className={`block text-[10px] uppercase tracking-[0.18em] ${on ? "text-gold-light" : "text-stone"}`}>{l.wd}</span>
                                            <span className="block font-display text-[28px] leading-none my-1">{l.day}</span>
                                            <span className={`block text-[10px] uppercase tracking-[0.18em] ${on ? "text-white/70" : "text-mist"}`}>{l.mon}</span>
                                        </button>
                                    );
                                })}
                            </div>

                            <p className="eyebrow !text-stone mt-7 mb-3">{t.time} · <span className="normal-case tracking-normal font-body text-[13px] capitalize">{prettyDate}</span></p>
                            {booked === null ? (
                                <p className="text-sm text-stone">{t.loading}</p>
                            ) : openSlots.length === 0 ? (
                                <p className="text-sm text-stone">{t.none}</p>
                            ) : (
                                <div className="grid grid-cols-3 gap-2.5">
                                    {SLOTS.map(s => {
                                        const open = slotOpen(s), on = slot === s;
                                        return (
                                            <button key={s} type="button" disabled={!open} onClick={() => setSlot(s)} aria-pressed={on}
                                                className={`py-3.5 border text-[15px] transition-all ${!open ? "border-line/60 text-mist/60 line-through cursor-not-allowed bg-transparent" : on ? "bg-gold border-gold text-white cursor-pointer" : "bg-white border-line text-ink hover:border-gold cursor-pointer"}`}>
                                                {s}
                                            </button>
                                        );
                                    })}
                                </div>
                            )}
                        </Step>

                        {/* 4. Details */}
                        <Step n={4} title={t.details}>
                            <div className="grid sm:grid-cols-2 gap-3">
                                <input className="field sm:col-span-2" placeholder={t.name} autoComplete="name" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                                <input className="field" placeholder={t.phone} type="tel" autoComplete="tel" inputMode="tel" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
                                <input className="field" placeholder={t.email} type="email" autoComplete="email" inputMode="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                                <input className="field sm:col-span-2" placeholder={t.company} autoComplete="organization" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
                                <textarea className="field sm:col-span-2 min-h-[110px] resize-y" placeholder={t.notes} value={form.notes} onChange={e => setForm({ ...form, notes: e.target.value })} />
                            </div>
                        </Step>

                        {error && <p className="mt-6 border-l-2 border-red-700 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{error}</p>}

                        <div className="mt-10 sticky bottom-0 -mx-5 sm:mx-0 px-5 sm:px-0 py-4 bg-ivory/95 backdrop-blur border-t border-line sm:border-0 sm:static sm:bg-transparent sm:py-0">
                            <button type="submit" disabled={status === "sending"} className="btn-gold w-full !py-5 text-[12.5px]">
                                {status === "sending" ? t.sending : slot ? `${t.submit} · ${slot}` : t.submit}
                            </button>
                            <p className="mt-3 text-center text-xs text-stone">{t.hint}</p>
                        </div>

                        <div className="mt-14 border-t border-line pt-10 text-center">
                            <p className="eyebrow !text-stone mb-5">{t.or}</p>
                            <div className="flex justify-center gap-3">
                                <a href="tel:+17867814383" className="btn-outline !px-6">{t.call}</a>
                                <a href="sms:+17867814383" className="btn-outline !px-6">{t.whatsapp}</a>
                            </div>
                            <p className="mt-6 font-display text-2xl text-ink">Adrian Castilla</p>
                            <p className="font-caps text-[10px] tracking-[0.3em] text-gold mt-1">Flooring Sales Expert</p>
                            <p className="mt-3 text-sm text-stone">(786) 781-4383 · adrian@castileusa.com</p>
                        </div>
                    </form>
                )}
            </div>
        </div>
    );
}

function Step({ n, title, note, children }: { n: number; title: string; note?: string; children: React.ReactNode }) {
    return (
        <fieldset className="mt-12 min-w-0">
            <legend className="w-full flex items-baseline gap-4 mb-5 border-b border-line pb-3">
                <span className="font-display text-gold text-2xl italic">0{n}</span>
                <span className="font-display text-[26px] sm:text-[30px] text-ink leading-tight">{title}</span>
                {note && <span className="ml-auto hidden sm:block text-xs text-stone">{note}</span>}
            </legend>
            {children}
        </fieldset>
    );
}
