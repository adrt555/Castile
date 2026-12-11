"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

const TIME_SLOTS = [
    { slot: "09:00 AM", label: "09:00 AM – 10:00 AM", period: "Morning" },
    { slot: "10:00 AM", label: "10:00 AM – 11:00 AM", period: "Morning" },
    { slot: "11:00 AM", label: "11:00 AM – 12:00 PM", period: "Morning" },
    { slot: "01:00 PM", label: "01:00 PM – 02:00 PM", period: "Afternoon" },
    { slot: "02:00 PM", label: "02:00 PM – 03:00 PM", period: "Afternoon" },
    { slot: "03:00 PM", label: "03:00 PM – 04:00 PM", period: "Afternoon" },
];

export default function ContactPage() {
    const [activeTab, setActiveTab] = useState<"book" | "message">("book");

    // Form state: Appointment Booking
    const [selectedDate, setSelectedDate] = useState("");
    const [selectedSlot, setSelectedSlot] = useState("");
    const [meetingType, setMeetingType] = useState("Showroom Consultation");
    const [bookedSlots, setBookedSlots] = useState<string[]>([]);
    const [loadingSlots, setLoadingSlots] = useState(false);

    const [bookingForm, setBookingForm] = useState({
        name: "",
        email: "",
        phone: "",
        company: "",
        projectType: "Residential",
        notes: "",
    });

    const [bookingSubmitting, setBookingSubmitting] = useState(false);
    const [bookingSuccess, setBookingSuccess] = useState<string | null>(null);
    const [bookingError, setBookingError] = useState<string | null>(null);

    // Form state: Direct Message
    const [messageForm, setMessageForm] = useState({
        name: "",
        email: "",
        phone: "",
        company: "",
        projectType: "General Inquiry",
        message: "",
    });

    const [messageSubmitting, setMessageSubmitting] = useState(false);
    const [messageSuccess, setMessageSuccess] = useState<string | null>(null);
    const [messageError, setMessageError] = useState<string | null>(null);

    // Helper: calculate min date (today or next weekday)
    const getMinDate = () => {
        const today = new Date();
        // Return YYYY-MM-DD
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");
        return `${year}-${month}-${day}`;
    };

    // Check if selected date is weekend
    const isWeekend = (dateStr: string) => {
        if (!dateStr) return false;
        const [year, month, day] = dateStr.split("-").map(Number);
        const d = new Date(Date.UTC(year, month - 1, day));
        const dayOfWeek = d.getUTCDay();
        return dayOfWeek === 0 || dayOfWeek === 6;
    };

    // When date changes, fetch booked slots from API
    useEffect(() => {
        if (!selectedDate || isWeekend(selectedDate)) {
            setBookedSlots([]);
            return;
        }

        const fetchAvailability = async () => {
            setLoadingSlots(true);
            try {
                const res = await fetch(`/api/appointments?date=${selectedDate}`);
                const data = await res.json();
                if (data.bookedSlots) {
                    setBookedSlots(data.bookedSlots);
                }
            } catch (err) {
                console.error("Error fetching slot availability:", err);
            } finally {
                setLoadingSlots(false);
            }
        };

        fetchAvailability();
    }, [selectedDate]);

    // Handle Appointment Booking Submit
    const handleBookingSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setBookingError(null);

        if (!selectedDate || !selectedSlot) {
            setBookingError("Please select both a date and a 1-hour time slot.");
            return;
        }

        if (isWeekend(selectedDate)) {
            setBookingError("Appointments are available Monday through Friday only.");
            return;
        }

        setBookingSubmitting(true);
        try {
            const res = await fetch("/api/appointments", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    name: bookingForm.name,
                    email: bookingForm.email,
                    phone: bookingForm.phone,
                    company: bookingForm.company,
                    projectType: bookingForm.projectType,
                    meetingType: meetingType,
                    date: selectedDate,
                    timeSlot: selectedSlot,
                    notes: bookingForm.notes,
                }),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setBookingSuccess(data.appointmentId);
            } else {
                setBookingError(data.error || "Failed to schedule appointment. Please try another slot.");
            }
        } catch (err: any) {
            setBookingError("Network error. Please try again.");
        } finally {
            setBookingSubmitting(false);
        }
    };

    // Handle Direct Message Submit
    const handleMessageSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setMessageError(null);

        setMessageSubmitting(true);
        try {
            const res = await fetch("/api/contact", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(messageForm),
            });

            const data = await res.json();
            if (res.ok && data.success) {
                setMessageSuccess(data.inquiryId);
            } else {
                setMessageError(data.error || "Failed to send message. Please try again.");
            }
        } catch (err) {
            setMessageError("Network error. Please try again.");
        } finally {
            setMessageSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 pt-28 sm:pt-36 pb-24 px-4 sm:px-6 lg:px-8">
            <div className="max-w-6xl mx-auto">
                
                {/* Editorial Header */}
                <div className="text-center max-w-3xl mx-auto mb-14 space-y-4">
                    <span className="text-[#C5A880] font-mono text-[10px] sm:text-xs uppercase tracking-[0.35em] font-bold block">
                        Direct Architectural Liaison
                    </span>
                    <h1 className="text-4xl sm:text-6xl font-playfair font-bold text-white tracking-tight">
                        Contact & Consultations
                    </h1>
                    <p className="text-sm sm:text-base text-zinc-400 font-light leading-relaxed">
                        Connect directly with our surfaces team. Schedule a dedicated 1-hour architectural consultation or send your project specifications for review.
                    </p>
                </div>

                {/* Direct Contact Cards Bar */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-12">
                    <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
                        <div className="w-10 h-10 rounded-xl bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="20" height="16" x="2" y="4" rx="2"/><path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"/></svg>
                        </div>
                        <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 block font-bold">Direct Email</span>
                            <a href="mailto:Adrian@castileusa.com" className="text-sm font-semibold text-white hover:text-[#C5A880] transition-colors">
                                Adrian@castileusa.com
                            </a>
                            <p className="text-[11px] text-zinc-500 mt-0.5">Prompt responses within 24h</p>
                        </div>
                    </div>

                    <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
                        <div className="w-10 h-10 rounded-xl bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
                        </div>
                        <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 block font-bold">Consultation Hours</span>
                            <span className="text-sm font-semibold text-white">Mon – Fri • 9:00 AM – 4:00 PM</span>
                            <p className="text-[11px] text-zinc-500 mt-0.5">1-Hour Dedicated Slots</p>
                        </div>
                    </div>

                    <div className="bg-[#141414] border border-white/10 rounded-2xl p-6 flex items-start gap-4 shadow-sm">
                        <div className="w-10 h-10 rounded-xl bg-[#C5A880]/10 border border-[#C5A880]/30 flex items-center justify-center text-[#C5A880] shrink-0">
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>
                        </div>
                        <div>
                            <span className="text-[10px] uppercase font-mono tracking-widest text-zinc-400 block font-bold">Showroom & Warehouse</span>
                            <span className="text-sm font-semibold text-white">Florida Logistics Hub</span>
                            <p className="text-[11px] text-zinc-500 mt-0.5">Statewide & National Supply</p>
                        </div>
                    </div>
                </div>

                {/* Tab Switcher */}
                <div className="flex justify-center mb-10">
                    <div className="inline-flex p-1.5 rounded-full bg-[#141414] border border-white/10">
                        <button
                            onClick={() => setActiveTab("book")}
                            className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                activeTab === "book"
                                    ? "bg-[#C5A880] text-zinc-950 shadow-md"
                                    : "text-zinc-400 hover:text-white"
                            }`}
                        >
                            📅 Schedule 1-Hour Consultation
                        </button>
                        <button
                            onClick={() => setActiveTab("message")}
                            className={`px-6 py-2.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                                activeTab === "message"
                                    ? "bg-[#C5A880] text-zinc-950 shadow-md"
                                    : "text-zinc-400 hover:text-white"
                            }`}
                        >
                            ✉️ Send Direct Inquiry
                        </button>
                    </div>
                </div>

                {/* Main Content Area */}
                <div className="bg-[#141414] border border-white/10 rounded-3xl p-6 sm:p-10 shadow-2xl">
                    
                    {/* TAB 1: SCHEDULE 1-HOUR CONSULTATION */}
                    {activeTab === "book" && (
                        <div>
                            {bookingSuccess ? (
                                <div className="text-center py-16 space-y-5 animate-[fadeIn_0.3s_ease-out]">
                                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                    </div>
                                    <span className="text-xs font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold block">
                                        Consultation Request Received
                                    </span>
                                    <h3 className="text-3xl font-playfair font-bold text-white">
                                        Thank You, {bookingForm.name}!
                                    </h3>
                                    <div className="max-w-md mx-auto bg-white/5 border border-white/10 rounded-xl p-5 text-left text-xs space-y-2 text-zinc-300">
                                        <p><strong>Requested Date:</strong> {selectedDate}</p>
                                        <p><strong>Time Slot:</strong> {selectedSlot} (1 Hour Duration)</p>
                                        <p><strong>Format:</strong> {meetingType}</p>
                                        <p><strong>Status:</strong> <span className="text-[#C5A880] font-bold">Pending Confirmation by Adrian</span></p>
                                    </div>
                                    <p className="text-xs text-zinc-400 max-w-md mx-auto font-light leading-relaxed">
                                        Adrian has received your requested date and time at <strong>Adrian@castileusa.com</strong>. You will receive an email confirmation and calendar invite shortly.
                                    </p>
                                    <button
                                        onClick={() => {
                                            setBookingSuccess(null);
                                            setSelectedSlot("");
                                            setBookingForm({ name: "", email: "", phone: "", company: "", projectType: "Residential", notes: "" });
                                        }}
                                        className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                                    >
                                        Book Another Appointment
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleBookingSubmit} className="space-y-8">
                                    
                                    {bookingError && (
                                        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
                                            {bookingError}
                                        </div>
                                    )}

                                    {/* Meeting Type Radio Tabs */}
                                    <div>
                                        <label className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 block mb-3 font-bold">
                                            1. Select Consultation Format (1 Hour Duration)
                                        </label>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                            {[
                                                { type: "Showroom Consultation", icon: "🏛️", sub: "Material & slab preview" },
                                                { type: "Virtual Video (Zoom)", icon: "💻", sub: "Architectural screen review" },
                                                { type: "Phone Call", icon: "📞", sub: "Direct phone meeting" },
                                            ].map((item) => (
                                                <button
                                                    key={item.type}
                                                    type="button"
                                                    onClick={() => setMeetingType(item.type)}
                                                    className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                                                        meetingType === item.type
                                                            ? "bg-[#C5A880]/10 border-[#C5A880] text-white shadow-sm"
                                                            : "bg-white/5 border-white/10 text-zinc-400 hover:border-white/20"
                                                    }`}
                                                >
                                                    <span className="text-xl mb-1">{item.icon}</span>
                                                    <span className="text-xs font-bold text-white block">{item.type}</span>
                                                    <span className="text-[10px] text-zinc-400">{item.sub}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Date & Time Slot Grid */}
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 pt-4 border-t border-white/10">
                                        
                                        {/* Date Selector */}
                                        <div>
                                            <label className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 block mb-2 font-bold">
                                                2. Select Date (Monday – Friday Only) *
                                            </label>
                                            <input
                                                type="date"
                                                required
                                                min={getMinDate()}
                                                value={selectedDate}
                                                onChange={(e) => {
                                                    setSelectedDate(e.target.value);
                                                    setSelectedSlot("");
                                                }}
                                                className="w-full bg-white/5 border border-white/15 rounded-xl p-3.5 text-sm text-white focus:outline-none focus:border-[#C5A880] font-mono"
                                            />
                                            {selectedDate && isWeekend(selectedDate) && (
                                                <p className="text-xs text-rose-400 mt-2">
                                                    ⚠️ Please select a weekday (Monday to Friday). Showroom is closed on weekends.
                                                </p>
                                            )}
                                            <p className="text-[11px] text-zinc-500 mt-2">
                                                Consultation slots run from 9:00 AM to 4:00 PM EST.
                                            </p>
                                        </div>

                                        {/* 1-Hour Time Slots Grid */}
                                        <div>
                                            <label className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 block mb-2 font-bold">
                                                3. Select 1-Hour Time Slot *
                                            </label>

                                            {!selectedDate ? (
                                                <div className="p-8 border border-dashed border-white/10 rounded-xl text-center text-xs text-zinc-500">
                                                    Please select a date first to view available 1-hour slots.
                                                </div>
                                            ) : isWeekend(selectedDate) ? (
                                                <div className="p-8 border border-dashed border-rose-500/20 rounded-xl text-center text-xs text-rose-400">
                                                    No slots available on weekends.
                                                </div>
                                            ) : loadingSlots ? (
                                                <div className="p-8 border border-dashed border-white/10 rounded-xl text-center text-xs text-[#C5A880] animate-pulse">
                                                    Checking real-time calendar availability...
                                                </div>
                                            ) : (
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    {TIME_SLOTS.map((t) => {
                                                        const isBooked = bookedSlots.includes(t.slot);
                                                        const isSelected = selectedSlot === t.slot;

                                                        return (
                                                            <button
                                                                key={t.slot}
                                                                type="button"
                                                                disabled={isBooked}
                                                                onClick={() => setSelectedSlot(t.slot)}
                                                                className={`py-3 px-3 rounded-xl border text-xs font-mono transition-all text-center cursor-pointer ${
                                                                    isBooked
                                                                        ? "bg-white/2 border-white/5 text-zinc-600 line-through cursor-not-allowed"
                                                                        : isSelected
                                                                        ? "bg-[#C5A880] text-zinc-950 border-[#C5A880] font-bold shadow-md"
                                                                        : "bg-white/5 border-white/10 text-zinc-200 hover:border-[#C5A880]/50 hover:bg-white/10"
                                                                }`}
                                                            >
                                                                <span className="block font-bold">{t.label}</span>
                                                                <span className={`text-[9px] ${isSelected ? "text-zinc-950" : isBooked ? "text-zinc-600" : "text-[#C5A880]/80"}`}>
                                                                    {isBooked ? "Booked" : "1 Hour Available"}
                                                                </span>
                                                            </button>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>

                                    </div>

                                    {/* Client Information Fields */}
                                    <div className="pt-6 border-t border-white/10 space-y-4">
                                        <label className="text-[10px] uppercase tracking-widest font-mono text-zinc-400 block font-bold">
                                            4. Your Information & Project Context
                                        </label>

                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                            <div>
                                                <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Full Name *</label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={bookingForm.name}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, name: e.target.value })}
                                                    placeholder="Architect, Designer, or Client Name"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Email Address *</label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={bookingForm.email}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, email: e.target.value })}
                                                    placeholder="name@domain.com"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                            <div>
                                                <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Phone Number *</label>
                                                <input
                                                    type="tel"
                                                    required
                                                    value={bookingForm.phone}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, phone: e.target.value })}
                                                    placeholder="(555) 000-0000"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Company / Studio (Optional)</label>
                                                <input
                                                    type="text"
                                                    value={bookingForm.company}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, company: e.target.value })}
                                                    placeholder="Architecture / Design Firm"
                                                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                                />
                                            </div>

                                            <div>
                                                <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Project Type</label>
                                                <select
                                                    value={bookingForm.projectType}
                                                    onChange={(e) => setBookingForm({ ...bookingForm, projectType: e.target.value })}
                                                    className="w-full bg-[#161616] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880] cursor-pointer"
                                                >
                                                    <option value="Residential">Residential Luxury Project</option>
                                                    <option value="Commercial">Commercial / Hospitality</option>
                                                    <option value="Architectural Spec">Architectural Specification</option>
                                                    <option value="Wholesale / Trade">Trade & Wholesale Supply</option>
                                                </select>
                                            </div>
                                        </div>

                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Project Details / Collections of Interest</label>
                                            <textarea
                                                rows={3}
                                                value={bookingForm.notes}
                                                onChange={(e) => setBookingForm({ ...bookingForm, notes: e.target.value })}
                                                placeholder="Tell us about the project square footage, timeline, or collections you'd like to inspect (e.g. Alaska, Avalon, Dune Accents)..."
                                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                            />
                                        </div>
                                    </div>

                                    {/* Action Button */}
                                    <div className="pt-4">
                                        <button
                                            type="submit"
                                            disabled={bookingSubmitting || !selectedDate || !selectedSlot}
                                            className="w-full py-4 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-xl active:scale-98 disabled:opacity-50 cursor-pointer flex items-center justify-center gap-2"
                                        >
                                            {bookingSubmitting ? (
                                                <>
                                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-zinc-950" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                                    <span>Scheduling Appointment...</span>
                                                </>
                                            ) : (
                                                <span>Confirm 1-Hour Appointment Request</span>
                                            )}
                                        </button>
                                        <p className="text-[10px] text-center text-zinc-500 mt-2 font-mono">
                                            Confirmation will be sent to your email and Adrian@castileusa.com.
                                        </p>
                                    </div>

                                </form>
                            )}
                        </div>
                    )}

                    {/* TAB 2: DIRECT INQUIRY MESSAGE */}
                    {activeTab === "message" && (
                        <div>
                            {messageSuccess ? (
                                <div className="text-center py-16 space-y-5 animate-[fadeIn_0.3s_ease-out]">
                                    <div className="w-16 h-16 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 mx-auto flex items-center justify-center">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
                                    </div>
                                    <span className="text-xs font-mono uppercase tracking-[0.25em] text-emerald-400 font-bold block">
                                        Message Dispatched
                                    </span>
                                    <h3 className="text-3xl font-playfair font-bold text-white">
                                        Thank You, {messageForm.name}!
                                    </h3>
                                    <p className="text-xs text-zinc-400 max-w-md mx-auto font-light leading-relaxed">
                                        Your message has been directly delivered to <strong>Adrian@castileusa.com</strong>. We will review your project requirements and follow up promptly.
                                    </p>
                                    <button
                                        onClick={() => {
                                            setMessageSuccess(null);
                                            setMessageForm({ name: "", email: "", phone: "", company: "", projectType: "General Inquiry", message: "" });
                                        }}
                                        className="px-8 py-3 bg-white/10 hover:bg-white/20 text-white rounded-full text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer"
                                    >
                                        Send Another Message
                                    </button>
                                </div>
                            ) : (
                                <form onSubmit={handleMessageSubmit} className="space-y-6">
                                    {messageError && (
                                        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs font-medium">
                                            {messageError}
                                        </div>
                                    )}

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Full Name *</label>
                                            <input
                                                type="text"
                                                required
                                                value={messageForm.name}
                                                onChange={(e) => setMessageForm({ ...messageForm, name: e.target.value })}
                                                placeholder="Your Name"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Email Address *</label>
                                            <input
                                                type="email"
                                                required
                                                value={messageForm.email}
                                                onChange={(e) => setMessageForm({ ...messageForm, email: e.target.value })}
                                                placeholder="name@domain.com"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                            />
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Phone Number</label>
                                            <input
                                                type="tel"
                                                value={messageForm.phone}
                                                onChange={(e) => setMessageForm({ ...messageForm, phone: e.target.value })}
                                                placeholder="(555) 000-0000"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                            />
                                        </div>
                                        <div>
                                            <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Company / Firm</label>
                                            <input
                                                type="text"
                                                value={messageForm.company}
                                                onChange={(e) => setMessageForm({ ...messageForm, company: e.target.value })}
                                                placeholder="Studio / Architectural Firm"
                                                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880]"
                                            />
                                        </div>
                                    </div>

                                    <div>
                                        <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Inquiry Category</label>
                                        <select
                                            value={messageForm.projectType}
                                            onChange={(e) => setMessageForm({ ...messageForm, projectType: e.target.value })}
                                            className="w-full bg-[#161616] border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880] cursor-pointer"
                                        >
                                            <option value="General Inquiry">General Inquiry</option>
                                            <option value="Architectural Specification">Architectural Specification</option>
                                            <option value="Trade & Wholesale">Trade & Wholesale Supply</option>
                                            <option value="Sample Request">Custom Sample Request</option>
                                            <option value="Freight & Logistics">Freight & Logistics Consultation</option>
                                        </select>
                                    </div>

                                    <div>
                                        <label className="text-[9px] uppercase tracking-wider font-mono text-zinc-400 block mb-1">Message *</label>
                                        <textarea
                                            rows={5}
                                            required
                                            value={messageForm.message}
                                            onChange={(e) => setMessageForm({ ...messageForm, message: e.target.value })}
                                            placeholder="Write your project details, specific questions, or required tile formats..."
                                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-[#C5A880] leading-relaxed"
                                        />
                                    </div>

                                    <button
                                        type="submit"
                                        disabled={messageSubmitting}
                                        className="w-full py-4 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 rounded-xl text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-lg active:scale-98 disabled:opacity-50 cursor-pointer"
                                    >
                                        {messageSubmitting ? "Sending Message..." : "Dispatch Message to Adrian@castileusa.com"}
                                    </button>
                                </form>
                            )}
                        </div>
                    )}

                </div>

            </div>
        </div>
    );
}
