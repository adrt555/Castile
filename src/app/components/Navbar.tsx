"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import SearchOverlay from "./SearchOverlay";
import { useCart } from "../../context/CartContext";

const NAV = [
    { href: "/products", label: "Collections", match: (p: string) => p.startsWith("/products") },
    { href: "/products?look=Marble", label: "Marble", match: () => false },
    { href: "/products?usage=Outdoor", label: "Outdoor", match: () => false },
    { href: "/catalogs", label: "Tile Books", match: (p: string) => p.startsWith("/catalogs") },
    { href: "/contact", label: "Contact", match: (p: string) => p.startsWith("/contact") },
];

export default function Navbar() {
    const [searchOpen, setSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const pathname = usePathname();
    const { items, setIsCartOpen } = useCart();
    const totalPieces = items.length;

    // Over the home hero the bar starts transparent; everywhere else it is solid ivory.
    const overHero = pathname === "/" && !isScrolled && !isMenuOpen;

    useEffect(() => {
        const onScroll = () => setIsScrolled(window.scrollY > 40);
        onScroll();
        window.addEventListener("scroll", onScroll, { passive: true });
        return () => window.removeEventListener("scroll", onScroll);
    }, []);

    useEffect(() => { setIsMenuOpen(false); }, [pathname]);

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen(prev => !prev);
            }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, []);

    const tone = overHero ? "text-white" : "text-ink";

    return (
        <>
            <header
                className={`fixed inset-x-0 top-0 z-50 transition-all duration-500 ${overHero
                    ? "bg-gradient-to-b from-black/70 via-black/30 to-transparent"
                    : "bg-ivory/95 backdrop-blur-md border-b border-line shadow-[0_1px_0_rgba(0,0,0,0.02)]"}`}
            >
                <div className="mx-auto max-w-[1400px] px-5 sm:px-8 h-[76px] sm:h-[88px] flex items-center justify-between gap-6">
                    {/* Brand */}
                    <Link href="/" className={`flex items-center gap-3 shrink-0 ${tone}`} aria-label="Castile home">
                        <span className="relative block h-10 w-[54px] sm:h-[52px] sm:w-[70px]">
                            <Image src={overHero ? "/brand/castile-mark-light.webp" : "/brand/castile-mark-dark.webp"} alt="" fill sizes="70px" className="object-contain" priority />
                        </span>
                        <span className="flex flex-col leading-none">
                            <span className="font-caps text-[20px] sm:text-[26px] tracking-[0.16em] sm:tracking-[0.18em] font-semibold">CASTILE</span>
                            <span className={`hidden min-[420px]:block font-caps text-[8.5px] sm:text-[9px] tracking-[0.42em] mt-1.5 ${overHero ? "text-white/80" : "text-gold"}`}>ARCHITECTURAL SURFACES</span>
                        </span>
                    </Link>

                    {/* Desktop nav */}
                    <nav className={`hidden lg:flex items-center gap-9 ${tone}`} aria-label="Main">
                        {NAV.map(l => (
                            <Link key={l.label} href={l.href}
                                className={`font-caps text-[11.5px] tracking-[0.24em] uppercase link-line pb-1 transition-colors hover:text-gold ${l.match(pathname) ? "text-gold" : ""}`}>
                                {l.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className={`flex items-center gap-1 sm:gap-2 ${tone}`}>
                        <button onClick={() => setSearchOpen(true)} className="p-2.5 hover:text-gold transition-colors cursor-pointer" aria-label="Search collections">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
                        </button>
                        <button onClick={() => setIsCartOpen(true)} className="relative p-2.5 hover:text-gold transition-colors cursor-pointer" aria-label="Open shopping bag">
                            <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
                            {totalPieces > 0 && (
                                <span className="absolute top-1 right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-gold text-white text-[9px] font-semibold flex items-center justify-center">{totalPieces > 99 ? "99+" : totalPieces}</span>
                            )}
                        </button>
                        <Link href="/book" className={`hidden sm:inline-flex ml-3 ${overHero ? "btn-outline-light" : "btn-ink"} !py-3 !px-5`}>
                            Book a Visit
                        </Link>
                        <button onClick={() => setIsMenuOpen(v => !v)} className="lg:hidden p-2.5 cursor-pointer" aria-label={isMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMenuOpen}>
                            {isMenuOpen
                                ? <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                                : <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><path d="M4 7h16M4 12h16M4 17h10" /></svg>}
                        </button>
                    </div>
                </div>

                {/* Mobile menu */}
                {isMenuOpen && (
                    <div className="lg:hidden border-t border-line bg-ivory animate-fade-in">
                        <nav className="px-6 py-6 flex flex-col" aria-label="Mobile">
                            {NAV.map(l => (
                                <Link key={l.label} href={l.href} className="font-display text-[28px] text-ink py-2.5 border-b border-line/70">
                                    {l.label}
                                </Link>
                            ))}
                            <Link href="/book" className="btn-gold mt-6">Book a Visit · Agenda tu cita</Link>
                            <a href="tel:+17867814383" className="mt-4 text-center text-stone text-sm tracking-wide">(786) 781-4383</a>
                        </nav>
                    </div>
                )}
            </header>

            <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}
