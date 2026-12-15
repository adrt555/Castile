"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import SearchOverlay from "./SearchOverlay";
import { useCart } from "../../context/CartContext";

const NAV = [
    { href: "/products", label: "Collections", match: (p: string) => p.startsWith("/products") },
    { href: "/products?usage=Outdoor", label: "Outdoor", match: () => false },
    { href: "/#keystone", label: "Keystone and coral", match: () => false },
    { href: "/catalogs", label: "Catalogs", match: (p: string) => p.startsWith("/catalogs") },
    { href: "/contact", label: "Contact", match: (p: string) => p.startsWith("/contact") },
];

export default function Navbar() {
    const [searchOpen, setSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const pathname = usePathname();
    const { items, setIsCartOpen } = useCart();
    const count = items.length;

    useEffect(() => { setIsMenuOpen(false); }, [pathname]);

    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen(prev => !prev);
            }
            if (e.key === "Escape") setIsMenuOpen(false);
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, []);

    return (
        <>
            <header className="fixed inset-x-0 top-0 z-50 bg-white border-b border-line">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8 h-[76px] sm:h-[88px] flex items-center justify-between gap-6">
                    <Link href="/" className="flex items-center gap-3 shrink-0 text-ink" aria-label="Castile home">
                        <span className="relative block h-11 w-[55px] sm:h-[58px] sm:w-[72px]">
                            <Image src="/brand/castile-mark-original.webp" alt="" fill sizes="72px" className="object-contain" priority />
                        </span>
                        <span className="font-caps text-[21px] sm:text-[26px] leading-none tracking-[0.08em] font-semibold">CASTILE</span>
                    </Link>

                    <nav className="hidden lg:flex items-center gap-8 text-ink" aria-label="Main">
                        {NAV.map(l => {
                            const on = l.match(pathname);
                            return (
                                <Link key={l.label} href={l.href} aria-current={on ? "page" : undefined}
                                    className={`text-[16px] py-2 border-b-2 transition-colors ${on ? "border-ink" : "border-transparent hover:border-line"}`}>
                                    {l.label}
                                </Link>
                            );
                        })}
                    </nav>

                    <div className="flex items-center gap-1 text-ink">
                        <a href="tel:+17867814383" className="hidden xl:block mr-3 text-[16px] font-semibold hover:underline underline-offset-4">(786) 781-4383</a>
                        <button onClick={() => setSearchOpen(true)} className="p-3 hover:bg-paper transition-colors cursor-pointer" aria-label="Search collections">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
                        </button>
                        <button onClick={() => setIsCartOpen(true)} className="relative p-3 hover:bg-paper transition-colors cursor-pointer" aria-label={count ? `Open bag, ${count} ${count === 1 ? "item" : "items"}` : "Open bag"}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"><path d="M5 8h14l-1.2 12.2a1 1 0 0 1-1 .8H7.2a1 1 0 0 1-1-.8Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>
                            {count > 0 && (
                                <span className="absolute top-1 right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-ink text-white text-[11px] font-semibold flex items-center justify-center">{count > 99 ? "99+" : count}</span>
                            )}
                        </button>
                        <Link href="/book" className="hidden sm:inline-flex ml-2 btn-ink !py-3 !px-5">Book a visit</Link>
                        <button onClick={() => setIsMenuOpen(v => !v)} className="lg:hidden p-3 -mr-3 cursor-pointer" aria-label={isMenuOpen ? "Close menu" : "Open menu"} aria-expanded={isMenuOpen}>
                            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d={isMenuOpen ? "M6 6l12 12M18 6 6 18" : "M4 7h16M4 12h16M4 17h16"} /></svg>
                        </button>
                    </div>
                </div>

                {isMenuOpen && (
                    <nav className="lg:hidden border-t border-line bg-white px-5 sm:px-8 pt-3 pb-7 flex flex-col max-h-[calc(100dvh-76px)] overflow-y-auto" aria-label="Mobile">
                        {NAV.map(l => (
                            <Link key={l.label} href={l.href} onClick={() => setIsMenuOpen(false)} className="font-display text-[25px] text-ink py-3">{l.label}</Link>
                        ))}
                        <Link href="/book" className="btn-ink mt-4">Book a visit</Link>
                        <a href="tel:+17867814383" className="btn-outline mt-3">Call (786) 781-4383</a>
                    </nav>
                )}
            </header>

            <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}
