"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import SearchOverlay from "./SearchOverlay";
import { useCart } from "../../context/CartContext";

export default function Navbar() {
    const [searchOpen, setSearchOpen] = useState(false);
    const [isMenuOpen, setIsMenuOpen] = useState(false);
    const [isScrolled, setIsScrolled] = useState(false);
    const [currentBrand, setCurrentBrand] = useState<string | null>(null);
    const pathname = usePathname();
    const { totalPieces, setIsCartOpen } = useCart();

    // Track current URL search params on client side
    useEffect(() => {
        if (typeof window !== "undefined") {
            const params = new URLSearchParams(window.location.search);
            setCurrentBrand(params.get("brand"));
        }
    }, [pathname]);

    // Track scroll position for navbar transparency & shadow
    useEffect(() => {
        const handleScroll = () => {
            setIsScrolled(window.scrollY > 20);
        };
        window.addEventListener("scroll", handleScroll);
        return () => window.removeEventListener("scroll", handleScroll);
    }, []);

    // Ctrl+K / Cmd+K shortcut to toggle search
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === "k") {
                e.preventDefault();
                setSearchOpen((prev) => !prev);
            }
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, []);

    const navLinks = [
        {
            href: "/products?brand=roca-tiles",
            label: "Collections",
            subtitle: "Roca Architectural",
            isActive: pathname === "/products" && currentBrand === "roca-tiles"
        },
        {
            href: "/products?brand=dune",
            label: "Luxury Accents",
            subtitle: "Dune Ceramics",
            isActive: pathname === "/products" && currentBrand === "dune"
        },
        {
            href: "/catalogs",
            label: "Catalogs",
            subtitle: null,
            isActive: pathname.startsWith("/catalogs")
        },
        {
            href: "/products",
            label: "Shop",
            subtitle: null,
            isActive: pathname === "/products" && !currentBrand
        },
        {
            href: "/contact",
            label: "Contact Us",
            subtitle: null,
            isActive: pathname.startsWith("/contact")
        },
    ];

    return (
        <>
            <nav className={`fixed w-full z-50 transition-all duration-500 ${
                isScrolled
                    ? "bg-[#111111]/95 backdrop-blur-xl border-b border-white/10 shadow-[0_10px_30px_rgba(0,0,0,0.6)] py-0"
                    : "bg-[#161616]/90 backdrop-blur-lg border-b border-white/10 py-1.5"
            }`}>
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-22 sm:h-26 flex items-center justify-between">
                    
                    {/* Left: Mobile Toggle & Brand Logo */}
                    <div className="flex items-center gap-3 sm:gap-8">
                        {/* Mobile Hamburger */}
                        <button
                            onClick={() => setIsMenuOpen(true)}
                            className="md:hidden text-white/80 hover:text-white p-2.5 rounded-lg bg-white/5 border border-white/10 transition-colors cursor-pointer"
                            aria-label="Open Navigation Menu"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                        </button>

                        {/* Castile Grand Brand Logo */}
                        <Link href="/" className="flex items-center gap-4 sm:gap-5 group">
                            <div className="relative w-16 h-16 sm:w-20 sm:h-20 lg:w-24 lg:h-24 transition-transform duration-500 group-hover:scale-105 shrink-0 flex items-center justify-center">
                                <Image src="/logo_new.png" alt="Castile Surfaces" fill className="object-contain scale-110" priority />
                            </div>
                            <div className="flex flex-col justify-center">
                                <span className="text-xl sm:text-2xl lg:text-[26px] font-extrabold tracking-[0.22em] text-white transition-colors group-hover:text-[#C5A880] leading-tight" style={{ fontFamily: '"Times New Roman", Times, serif' }}>
                                    CASTILE
                                </span>
                                <span className="text-[8px] sm:text-[9.5px] uppercase tracking-[0.32em] text-[#C5A880]/90 font-semibold mt-1 hidden sm:block leading-tight">
                                    Architectural Surfaces
                                </span>
                            </div>
                        </Link>
                    </div>

                    {/* Center: Desktop Navigation Tabs */}
                    <div className="hidden md:flex items-center gap-1 sm:gap-1.5">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`group relative px-3.5 py-2 rounded-full transition-all duration-300 flex flex-col items-center justify-center ${
                                    link.isActive
                                        ? "bg-white/10 text-white shadow-inner border border-white/20"
                                        : "text-zinc-300 hover:text-white hover:bg-white/5"
                                }`}
                            >
                                <span className={`text-[11px] font-bold uppercase tracking-[0.18em] transition-colors ${
                                    link.isActive ? "text-[#C5A880] font-extrabold" : "group-hover:text-white"
                                }`}>
                                    {link.label}
                                </span>
                                {link.subtitle ? (
                                    <span className="text-[7.5px] uppercase tracking-[0.22em] text-zinc-400 group-hover:text-[#C5A880]/90 transition-colors opacity-80">
                                        {link.subtitle}
                                    </span>
                                ) : (
                                    <span className="h-[11px]" />
                                )}
                                {link.isActive && (
                                    <span className="absolute -bottom-1 w-6 h-[2px] bg-gradient-to-r from-[#C5A880] to-[#E2CEB5] rounded-full" />
                                )}
                            </Link>
                        ))}
                    </div>

                    {/* Right: Quick Search Button & Shopping Bag */}
                    <div className="flex items-center gap-2.5 sm:gap-3">
                        <button
                            onClick={() => setSearchOpen(true)}
                            className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/80 hover:text-white transition-all text-xs group shadow-sm cursor-pointer"
                            aria-label="Search collections and products"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="group-hover:text-[#C5A880] transition-colors"><circle cx="11" cy="11" r="8" /><path d="m21 21-4.3-4.3" /></svg>
                            <span className="hidden sm:inline font-medium text-[10px] tracking-wider text-zinc-300">Search</span>
                            <kbd className="hidden lg:inline-flex items-center text-[9px] font-mono text-zinc-400 bg-black/40 border border-white/15 px-1.5 py-0.5 rounded">
                                ⌘K
                            </kbd>
                        </button>

                        {/* Shopping Bag Button with Live Item Counter Badge */}
                        <button
                            onClick={() => setIsCartOpen(true)}
                            className="relative flex items-center gap-2 px-3.5 py-2 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white/90 hover:text-white transition-all text-xs group shadow-sm cursor-pointer"
                            aria-label="Open Shopping Bag"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="group-hover:text-[#C5A880] transition-colors">
                                <path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/>
                            </svg>
                            <span className="hidden sm:inline font-medium text-[10px] tracking-wider text-zinc-300">Bag</span>
                            {totalPieces > 0 && (
                                <span className="bg-[#C5A880] text-zinc-950 text-[9px] font-extrabold px-1.5 py-0.2 rounded-full shadow-sm font-mono">
                                    {totalPieces}
                                </span>
                            )}
                        </button>
                    </div>

                </div>
            </nav>

            {/* Mobile Navigation Drawer */}
            {isMenuOpen && (
                <div className="fixed inset-0 z-[100] md:hidden animate-[fadeIn_0.2s_ease-out]">
                    <div className="absolute inset-0 bg-black/85 backdrop-blur-md" onClick={() => setIsMenuOpen(false)} />
                    <div className="absolute inset-y-0 left-0 w-[85%] max-w-[340px] bg-[#121212] shadow-2xl border-r border-white/10 p-6 sm:p-8 flex flex-col justify-between animate-[slideInRight_0.3s_ease-out]">
                        
                        {/* Drawer Header */}
                        <div>
                            <div className="flex justify-between items-center pb-6 border-b border-white/10 mb-8">
                                <div className="flex items-center gap-3.5">
                                    <div className="relative w-11 h-11">
                                        <Image src="/logo_new.png" alt="Castile" fill className="object-contain" />
                                    </div>
                                    <div className="flex flex-col">
                                        <span className="text-white font-extrabold tracking-[0.2em] text-xl font-serif leading-none">CASTILE</span>
                                        <span className="text-[7.5px] uppercase tracking-[0.25em] text-[#C5A880] font-semibold mt-1">Architectural Surfaces</span>
                                    </div>
                                </div>
                                <button
                                    onClick={() => setIsMenuOpen(false)}
                                    className="text-zinc-400 hover:text-white p-2.5 rounded-full bg-white/5 border border-white/10 cursor-pointer"
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                                </button>
                            </div>

                            {/* Mobile Links */}
                            <div className="flex flex-col gap-3">
                                {navLinks.map((link) => (
                                    <Link
                                        key={link.href}
                                        href={link.href}
                                        onClick={() => setIsMenuOpen(false)}
                                        className={`p-4 rounded-xl border transition-all flex items-center justify-between ${
                                            link.isActive
                                                ? "bg-[#C5A880]/15 border-[#C5A880]/40 text-[#C5A880]"
                                                : "bg-white/5 border-white/5 text-white/90 hover:border-white/20"
                                        }`}
                                    >
                                        <div>
                                            <p className="text-base font-bold uppercase tracking-widest">{link.label}</p>
                                            <p className="text-[10px] text-zinc-400 uppercase tracking-wider mt-0.5">{link.subtitle}</p>
                                        </div>
                                        <svg className="w-4 h-4 text-zinc-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7"/></svg>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        {/* Drawer Footer */}
                        <div className="pt-6 border-t border-white/10">
                            <div className="bg-white/5 p-3.5 rounded-lg border border-white/5 mb-4">
                                <p className="text-[10px] text-[#C5A880] font-bold uppercase tracking-widest">Castile Specifier Archive</p>
                                <p className="text-[9px] text-zinc-400 leading-relaxed mt-1">Official US Architectural Partner for Roca Tile & Dune Ceramics.</p>
                            </div>
                            <p className="text-[9px] text-zinc-500 uppercase tracking-[0.2em]">Crafted in Spain & Italy • © 2026 Castile</p>
                        </div>

                    </div>
                </div>
            )}

            <SearchOverlay isOpen={searchOpen} onClose={() => setSearchOpen(false)} />
        </>
    );
}
