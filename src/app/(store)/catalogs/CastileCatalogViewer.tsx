"use client";

import { useState, useEffect, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { CATALOG_COLLECTIONS, CATALOG_CATEGORIES, CatalogCollectionPage, CatalogColor, CatalogFormat } from "./catalogData";

export default function CastileCatalogViewer() {
    const [viewMode, setViewMode] = useState<"booklet" | "lookbook">("booklet");
    const [selectedCategory, setSelectedCategory] = useState<string>("ALL");
    const [searchQuery, setSearchQuery] = useState<string>("");
    const [currentPageIndex, setCurrentPageIndex] = useState<number>(0);
    const [isTocOpen, setIsTocOpen] = useState<boolean>(false);
    const [activeColorMap, setActiveColorMap] = useState<Record<string, CatalogColor>>({});
    const [activeHeroMap, setActiveHeroMap] = useState<Record<string, string>>({});
    const [activeFormatMap, setActiveFormatMap] = useState<Record<string, CatalogFormat>>({});
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const bookContainerRef = useRef<HTMLDivElement>(null);

    // Filter collections based on category & search
    const filteredCollections = CATALOG_COLLECTIONS.filter((col) => {
        const matchesCat = selectedCategory === "ALL" || col.categoryGroup === selectedCategory;
        const matchesSearch = searchQuery === "" || 
            col.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            col.salesMessage.toLowerCase().includes(searchQuery.toLowerCase()) ||
            col.categoryGroup.toLowerCase().includes(searchQuery.toLowerCase()) ||
            col.colors.some(c => c.name.toLowerCase().includes(searchQuery.toLowerCase()));
        return matchesCat && matchesSearch;
    });

    const totalPages = filteredCollections.length;
    const activeCollection = filteredCollections[currentPageIndex] || filteredCollections[0];

    const handlePrevPage = () => {
        setCurrentPageIndex((prev) => (prev > 0 ? prev - 1 : totalPages - 1));
        if (bookContainerRef.current && viewMode === "booklet") {
            bookContainerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    const handleNextPage = () => {
        setCurrentPageIndex((prev) => (prev < totalPages - 1 ? prev + 1 : 0));
        if (bookContainerRef.current && viewMode === "booklet") {
            bookContainerRef.current.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    // Keyboard page turn
    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
            if (viewMode === "booklet") {
                if (e.key === "ArrowLeft") handlePrevPage();
                if (e.key === "ArrowRight") handleNextPage();
            }
            if (e.key === "Escape") {
                setIsTocOpen(false);
                setZoomedImage(null);
            }
        };
        window.addEventListener("keydown", handleKeyDown);
        return () => window.removeEventListener("keydown", handleKeyDown);
    }, [viewMode, totalPages]);

    const handleSelectColor = (collectionId: string, color: CatalogColor) => {
        setActiveColorMap(prev => ({ ...prev, [collectionId]: color }));
        if (color.image) {
            setActiveHeroMap(prev => ({ ...prev, [collectionId]: color.image! }));
        }
    };

    return (
        <div className="w-full text-zinc-900 dark:text-zinc-100 font-sans print:bg-white print:text-black">
            
            {/* 1. TOP EDITORIAL TOOLBAR */}
            <div className="sticky top-16 sm:top-20 z-40 bg-white/95 dark:bg-[#0a0a0a]/95 backdrop-blur-md border-b border-zinc-200 dark:border-white/10 py-3 px-4 sm:px-8 transition-all print:hidden shadow-xs">
                <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-4">
                    
                    {/* Catalog Masthead & Index Button */}
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => setIsTocOpen(true)}
                            className="flex items-center gap-2 px-3.5 py-2 bg-zinc-100 dark:bg-zinc-900 hover:bg-[#C5A880] hover:text-zinc-950 dark:hover:bg-[#C5A880] dark:hover:text-zinc-950 text-[10px] font-bold uppercase tracking-[0.2em] rounded-lg transition-colors border border-zinc-200 dark:border-white/10 shadow-xs"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></svg>
                            <span>Collection Index ({filteredCollections.length})</span>
                        </button>
                        <span className="text-[10px] font-bold tracking-[0.25em] uppercase text-[#C5A880] hidden sm:inline">
                            Castile Book Collection • Edition 2026
                        </span>
                    </div>

                    {/* View Controls & Direct Download PDF */}
                    <div className="flex items-center gap-3 self-start md:self-auto flex-wrap">
                        <div className="flex bg-zinc-100 dark:bg-zinc-900 p-1 rounded-lg border border-zinc-200 dark:border-white/10">
                            <button
                                onClick={() => setViewMode("booklet")}
                                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${
                                    viewMode === "booklet"
                                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                                }`}
                            >
                                📖 Book Pages
                            </button>
                            <button
                                onClick={() => setViewMode("lookbook")}
                                className={`px-3 py-1.5 rounded-md text-[10px] font-bold uppercase tracking-widest transition-all ${
                                    viewMode === "lookbook"
                                        ? "bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-xs"
                                        : "text-zinc-500 hover:text-zinc-900 dark:hover:text-white"
                                }`}
                            >
                                📜 Continuous View
                            </button>
                        </div>

                        {/* DIRECT DOWNLOAD PDF BUTTON */}
                        <a
                            href="/catalogs/Castile_Architectural_Catalog_2026.pdf"
                            download="Castile_Architectural_Catalog_2026.pdf"
                            className="px-4 py-2 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all flex items-center gap-2 shadow-md active:scale-95"
                            title="Download official Castile 2026 PDF Catalog"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            <span>Download PDF (12 MB)</span>
                        </a>
                    </div>
                </div>

                {/* Categories & Search */}
                <div className="max-w-7xl mx-auto mt-3 pt-3 border-t border-zinc-100 dark:border-white/5 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
                        {CATALOG_CATEGORIES.map((cat) => (
                            <button
                                key={cat.group}
                                onClick={() => {
                                    setSelectedCategory(cat.group);
                                    setCurrentPageIndex(0);
                                }}
                                className={`px-3 py-1.5 rounded-full text-[9px] sm:text-[10px] font-bold uppercase tracking-widest whitespace-nowrap transition-all ${
                                    selectedCategory === cat.group
                                        ? "bg-[#C5A880] text-zinc-950 shadow-xs"
                                        : "bg-zinc-100 dark:bg-zinc-900/60 text-zinc-500 hover:text-zinc-900 dark:hover:text-white border border-transparent hover:border-zinc-200"
                                }`}
                            >
                                {cat.name}
                            </button>
                        ))}
                    </div>

                    <div className="relative w-full lg:w-64">
                        <input
                            type="text"
                            placeholder="Search collection, tone..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                setCurrentPageIndex(0);
                            }}
                            className="w-full bg-zinc-100 dark:bg-zinc-900 text-[11px] py-1.5 pl-8 pr-3 rounded-full border border-zinc-200 dark:border-white/10 focus:outline-none focus:border-[#C5A880] transition-colors"
                        />
                        <svg className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
                    </div>
                </div>
            </div>

            {/* 2. GRAND ARCHITECTURAL BOOK SPREAD CONTAINER */}
            <div ref={bookContainerRef} className="max-w-7xl mx-auto px-2 sm:px-6 lg:px-8 py-8 sm:py-12">

                {filteredCollections.length === 0 && (
                    <div className="py-24 text-center">
                        <p className="text-xl font-playfair mb-2">No collections match your filter.</p>
                        <button
                            onClick={() => { setSelectedCategory("ALL"); setSearchQuery(""); }}
                            className="mt-4 px-6 py-2 bg-[#C5A880] text-zinc-950 text-xs font-bold uppercase tracking-widest rounded-lg"
                        >
                            Reset Filters
                        </button>
                    </div>
                )}

                {/* MODE 1: BOOKLET SPREAD VIEW */}
                {viewMode === "booklet" && activeCollection && (
                    <div className="space-y-6">
                        
                        {/* Book Navigation Bar */}
                        <div className="flex items-center justify-between px-2">
                            <div className="flex items-center gap-3">
                                <span className="text-[11px] font-bold tracking-[0.2em] uppercase text-zinc-400 font-mono">
                                    PAGE {String(currentPageIndex + 1).padStart(2, "0")} / {String(totalPages).padStart(2, "0")}
                                </span>
                                <span className="text-zinc-300 dark:text-zinc-700 hidden sm:inline">•</span>
                                <span className="text-xs text-[#C5A880] font-medium uppercase tracking-wider hidden sm:inline">
                                    {activeCollection.categoryGroup}
                                </span>
                            </div>

                            {/* Page Turning Controls */}
                            <div className="flex items-center gap-2">
                                <button
                                    onClick={handlePrevPage}
                                    className="px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-[#C5A880] hover:text-zinc-950 transition-all border border-zinc-200 dark:border-white/10 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest group active:scale-95"
                                    aria-label="Previous Page"
                                >
                                    <svg className="w-3.5 h-3.5 transition-transform group-hover:-translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6"/></svg>
                                    <span className="hidden sm:inline">Previous</span>
                                </button>
                                <button
                                    onClick={handleNextPage}
                                    className="px-4 py-2 rounded-lg bg-zinc-100 dark:bg-zinc-900 hover:bg-[#C5A880] hover:text-zinc-950 transition-all border border-zinc-200 dark:border-white/10 flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest group active:scale-95"
                                    aria-label="Next Page"
                                >
                                    <span className="hidden sm:inline">Next Page</span>
                                    <svg className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><polyline points="9 18 15 12 9 6"/></svg>
                                </button>
                            </div>
                        </div>

                        {/* HARDCOVER BOOK SPREAD WRAPPER */}
                        <div className="relative rounded-2xl bg-[#fcfbf9] dark:bg-[#121212] border border-zinc-300 dark:border-zinc-800 shadow-[0_20px_50px_rgba(0,0,0,0.15)] dark:shadow-[0_25px_60px_rgba(0,0,0,0.6)] overflow-hidden">
                            
                            {/* Central Book Spine / Gutter Gradient Shadow */}
                            <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-30 pointer-events-none bg-gradient-to-r from-black/10 via-black/25 to-black/10 dark:from-black/40 dark:via-black/70 dark:to-black/40" />
                            
                            {/* Grand Double-Page Spread */}
                            <GrandBookPageSpread
                                collection={activeCollection}
                                activeColor={activeColorMap[activeCollection.id] || activeCollection.colors[0]}
                                activeHero={activeHeroMap[activeCollection.id] || activeCollection.heroImage}
                                activeFormat={activeFormatMap[activeCollection.id] || activeCollection.formats[0]}
                                onSelectColor={(c) => handleSelectColor(activeCollection.id, c)}
                                onSelectFormat={(f) => setActiveFormatMap(prev => ({ ...prev, [activeCollection.id]: f }))}
                                onZoomImage={(url) => setZoomedImage(url)}
                                pageNum={currentPageIndex + 1}
                            />
                        </div>

                        {/* Bottom Thumbnail Strip Carousel */}
                        <div className="pt-6 border-t border-zinc-200 dark:border-white/10">
                            <div className="flex items-center justify-between mb-3 px-1">
                                <span className="text-[10px] font-bold uppercase tracking-[0.25em] text-zinc-400">Quick Page Browser</span>
                                <span className="text-[10px] text-zinc-400 font-medium">Use ← and → arrow keys to flip pages</span>
                            </div>
                            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                                {filteredCollections.map((col, idx) => (
                                    <button
                                        key={col.id}
                                        onClick={() => setCurrentPageIndex(idx)}
                                        className={`flex-shrink-0 group text-left rounded-xl p-2 transition-all border ${
                                            currentPageIndex === idx
                                                ? "bg-[#C5A880]/10 border-[#C5A880] ring-2 ring-[#C5A880]/20"
                                                : "bg-zinc-50 dark:bg-zinc-900/50 border-zinc-200 dark:border-white/5 hover:border-zinc-400"
                                        }`}
                                    >
                                        <div className="relative w-24 h-16 rounded-md overflow-hidden bg-zinc-200 dark:bg-zinc-800 mb-1.5">
                                            <Image src={col.heroImage} alt={col.name} fill className="object-cover group-hover:scale-105 transition-transform" />
                                        </div>
                                        <p className="text-[10px] font-bold text-zinc-900 dark:text-white truncate max-w-[96px]">{col.name}</p>
                                        <p className="text-[8px] text-zinc-400 uppercase font-mono font-semibold">P. {String(idx + 1).padStart(2, "0")}</p>
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>
                )}

                {/* MODE 2: CONTINUOUS SCROLL VIEW */}
                {viewMode === "lookbook" && (
                    <div className="space-y-16 print:space-y-0">
                        {filteredCollections.map((col, idx) => (
                            <div key={col.id} className="print:break-after-page print:pt-4">
                                <div className="relative rounded-2xl bg-[#fcfbf9] dark:bg-[#121212] border border-zinc-300 dark:border-zinc-800 shadow-xl overflow-hidden print:shadow-none print:border-none print:rounded-none">
                                    <div className="hidden lg:block absolute inset-y-0 left-1/2 -translate-x-1/2 w-8 z-30 pointer-events-none bg-gradient-to-r from-black/10 via-black/20 to-black/10 dark:from-black/40 dark:via-black/70 dark:to-black/40" />
                                    <GrandBookPageSpread
                                        collection={col}
                                        activeColor={activeColorMap[col.id] || col.colors[0]}
                                        activeHero={activeHeroMap[col.id] || col.heroImage}
                                        activeFormat={activeFormatMap[col.id] || col.formats[0]}
                                        onSelectColor={(c) => handleSelectColor(col.id, c)}
                                        onSelectFormat={(f) => setActiveFormatMap(prev => ({ ...prev, [col.id]: f }))}
                                        onZoomImage={(url) => setZoomedImage(url)}
                                        pageNum={idx + 1}
                                    />
                                </div>
                            </div>
                        ))}
                    </div>
                )}

            </div>

            {/* TABLE OF CONTENTS MODAL */}
            {isTocOpen && (
                <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4 sm:p-8 animate-[fadeIn_0.2s_ease-out]">
                    <div className="bg-white dark:bg-zinc-950 w-full max-w-4xl max-h-[85vh] rounded-2xl border border-zinc-200 dark:border-white/10 overflow-hidden flex flex-col shadow-2xl">
                        
                        <div className="p-6 border-b border-zinc-200 dark:border-white/10 flex items-center justify-between bg-zinc-50 dark:bg-zinc-900/50">
                            <div>
                                <span className="text-[10px] font-bold uppercase tracking-[0.3em] text-[#C5A880] block mb-1">Catalog Index</span>
                                <h3 className="text-2xl font-playfair font-bold text-zinc-900 dark:text-white">Table of Contents</h3>
                            </div>
                            <button
                                onClick={() => setIsTocOpen(false)}
                                className="p-2 rounded-full hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-500 transition-colors"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                            </button>
                        </div>

                        <div className="p-6 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                            {filteredCollections.map((col, idx) => (
                                <button
                                    key={col.id}
                                    onClick={() => {
                                        setCurrentPageIndex(idx);
                                        setIsTocOpen(false);
                                        if (viewMode !== "booklet") setViewMode("booklet");
                                    }}
                                    className="flex items-center gap-3.5 p-3 rounded-xl hover:bg-zinc-100 dark:hover:bg-zinc-900 text-left transition-all border border-transparent hover:border-zinc-200 dark:hover:border-white/10 group"
                                >
                                    <div className="relative w-16 h-16 rounded-lg overflow-hidden flex-shrink-0 bg-zinc-200 dark:bg-zinc-800">
                                        <Image src={col.heroImage} alt={col.name} fill className="object-cover group-hover:scale-110 transition-transform" />
                                        <span className="absolute bottom-1 left-1 bg-black/70 text-white text-[8px] font-mono font-bold px-1 rounded">
                                            P. {String(idx + 1).padStart(2, "0")}
                                        </span>
                                    </div>
                                    <div className="min-w-0">
                                        <h4 className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white truncate group-hover:text-[#C5A880] transition-colors">{col.name}</h4>
                                        <p className="text-[10px] text-zinc-400 truncate">{col.subtitle}</p>
                                        <span className="text-[8px] font-bold uppercase tracking-widest text-[#C5A880] mt-1 block">{col.categoryGroup}</span>
                                    </div>
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            )}

            {/* FULLSCREEN IMAGE ZOOM MODAL */}
            {zoomedImage && (
                <div
                    className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4 cursor-zoom-out animate-[fadeIn_0.2s_ease-out]"
                    onClick={() => setZoomedImage(null)}
                >
                    <div className="relative w-full max-w-6xl max-h-[90vh] aspect-[4/3]">
                        <Image src={zoomedImage} alt="Enlarged Architectural Visual" fill className="object-contain" priority />
                        <button
                            onClick={() => setZoomedImage(null)}
                            className="absolute top-4 right-4 bg-black/60 hover:bg-black text-white p-2.5 rounded-full border border-white/20"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

// -------------------------------------------------------------
// GRAND ARCHITECTURAL BOOK SPREAD COMPONENT
// Left Page: Big Full-Bleed Ambient Room Photography
// Right Page: Curated Selling Pitch, Architectural Format Blueprints (Inches Only), Swatches & Specs
// -------------------------------------------------------------
function GrandBookPageSpread({
    collection,
    activeColor,
    activeHero,
    activeFormat,
    onSelectColor,
    onSelectFormat,
    onZoomImage,
    pageNum
}: {
    collection: CatalogCollectionPage;
    activeColor: CatalogColor;
    activeHero: string;
    activeFormat: CatalogFormat;
    onSelectColor: (color: CatalogColor) => void;
    onSelectFormat: (format: CatalogFormat) => void;
    onZoomImage: (url: string) => void;
    pageNum: number;
}) {
    return (
        <div className="grid grid-cols-1 lg:grid-cols-12 min-h-[720px]">
            
            {/* ================= LEFT PAGE: BIG CINEMATIC AMBIENT PHOTOGRAPHY ================= */}
            <div className="lg:col-span-6 xl:col-span-6 relative bg-zinc-950 flex flex-col justify-between overflow-hidden min-h-[480px] lg:min-h-full border-b lg:border-b-0 lg:border-r border-zinc-200 dark:border-zinc-800">
                
                {/* Full-Bleed High-Definition Ambient Photo */}
                <div className="absolute inset-0 z-0">
                    <Image
                        src={activeHero}
                        alt={collection.name}
                        fill
                        className="object-cover transition-transform duration-1000 hover:scale-105 cursor-zoom-in"
                        onClick={() => onZoomImage(activeHero)}
                        priority
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/20 to-black/50" />
                </div>

                {/* Top Architectural Branding Folio */}
                <div className="relative z-10 p-6 sm:p-8 flex items-start justify-between">
                    <div className="flex flex-col gap-1.5">
                        <span className="bg-black/70 backdrop-blur-md text-white text-[9px] font-bold tracking-[0.3em] uppercase px-3 py-1.5 rounded-full border border-white/20 shadow-md">
                            CASTILE SPECIFIER BOOK // {collection.categoryGroup}
                        </span>
                        {collection.isNovelty && (
                            <span className="bg-[#C5A880] text-zinc-950 text-[9px] font-extrabold tracking-widest uppercase px-2.5 py-1 rounded-md self-start shadow-md">
                                2026 ARCHITECTURAL RELEASE
                            </span>
                        )}
                    </div>

                    <button
                        onClick={() => onZoomImage(activeHero)}
                        className="p-2.5 rounded-full bg-black/60 hover:bg-black/90 text-white backdrop-blur-md transition-colors border border-white/25 shadow-lg"
                        title="Click to view full uncompressed photograph"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M15 3h6v6"/><path d="M9 21H3v-6"/><path d="M21 3l-7 7"/><path d="M3 21l7-7"/></svg>
                    </button>
                </div>

                {/* Bottom Setting & Left Folio */}
                <div className="relative z-10 p-6 sm:p-8 bg-gradient-to-t from-black/95 via-black/80 to-transparent">
                    <span className="text-[9px] uppercase font-bold tracking-[0.25em] text-[#C5A880] block mb-1">
                        Spatial Atmosphere
                    </span>
                    <h4 className="text-xl sm:text-2xl font-playfair font-medium text-white drop-shadow-md leading-snug">
                        {collection.ambientSetting}
                    </h4>

                    <div className="mt-6 pt-4 border-t border-white/15 flex items-center justify-between text-zinc-400 text-[10px] font-mono">
                        <span>CASTILE ARCHITECTURAL // VOL. 2026</span>
                        <span className="text-white font-bold">PAGE {String((pageNum * 2) - 1).padStart(2, "0")}</span>
                    </div>
                </div>
            </div>

            {/* ================= RIGHT PAGE: EDITORIAL PITCH, BLUEPRINT FORMATS, PALETTE, SPECS ================= */}
            <div className="lg:col-span-6 xl:col-span-6 p-6 sm:p-10 lg:pl-12 flex flex-col justify-between space-y-6 bg-[#fcfbf9] dark:bg-[#121212]">
                
                {/* Top Book Folio */}
                <div className="flex items-center justify-between border-b border-zinc-200 dark:border-white/10 pb-3">
                    <span className="text-[9px] font-bold uppercase tracking-[0.25em] text-zinc-400">
                        {collection.materials.join(" • ")}
                    </span>
                    <span className="text-[10px] font-mono font-bold text-zinc-400">
                        PAGE {String(pageNum * 2).padStart(2, "0")}
                    </span>
                </div>

                {/* 1. COLLECTION TITLE & CURATED SALES PITCH */}
                <div>
                    <h2 className="text-3xl sm:text-4xl lg:text-5xl font-playfair font-bold text-zinc-900 dark:text-white tracking-tight leading-tight mb-2">
                        {collection.name}
                    </h2>
                    <p className="text-xs uppercase tracking-[0.25em] text-[#C5A880] font-bold mb-3">
                        {collection.subtitle}
                    </p>
                    
                    {/* Persuasive Architectural Sales Message */}
                    <div className="bg-[#C5A880]/10 border-l-3 border-[#C5A880] p-4 rounded-r-xl">
                        <p className="text-xs sm:text-sm font-light text-zinc-800 dark:text-zinc-200 leading-relaxed italic">
                            "{collection.salesMessage}"
                        </p>
                    </div>
                </div>

                {/* 2. COLOR PALETTE SWATCHES */}
                <div className="pt-2 border-t border-zinc-200 dark:border-white/10">
                    <div className="flex items-center justify-between mb-2.5">
                        <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-900 dark:text-white">
                            Color Palette ({collection.colors.length})
                        </span>
                        <span className="text-[10px] text-[#C5A880] font-semibold font-mono">
                            Selected: {activeColor.name}
                        </span>
                    </div>

                    <div className="flex flex-wrap gap-2.5">
                        {collection.colors.map((color) => {
                            const isSelected = activeColor.name === color.name;
                            return (
                                <button
                                    key={color.name}
                                    onClick={() => onSelectColor(color)}
                                    className={`group relative flex items-center gap-2.5 pl-1.5 pr-3.5 py-1.5 rounded-full border transition-all ${
                                        isSelected
                                            ? "bg-white dark:bg-zinc-900 border-[#C5A880] ring-2 ring-[#C5A880]/25 shadow-sm"
                                            : "bg-zinc-100 dark:bg-zinc-900/60 border-zinc-200 dark:border-white/5 hover:border-zinc-400"
                                    }`}
                                >
                                    <div
                                        className="w-5 h-5 rounded-full border border-black/10 overflow-hidden shadow-inner flex-shrink-0"
                                        style={{ backgroundColor: color.hex }}
                                    >
                                        {color.image && (
                                            <Image src={color.image} alt={color.name} width={20} height={20} className="object-cover w-full h-full" />
                                        )}
                                    </div>
                                    <span className={`text-[10px] font-semibold tracking-wider uppercase ${isSelected ? "text-zinc-900 dark:text-white font-bold" : "text-zinc-500"}`}>
                                        {color.name}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 3. INNOVATIVE ARCHITECTURAL FORMAT BLUEPRINT & SILHOUETTES (INCHES ONLY) */}
                <div className="pt-2 border-t border-zinc-200 dark:border-white/10">
                    <div className="flex items-center justify-between mb-3">
                        <div className="flex items-center gap-2">
                            <svg className="w-3.5 h-3.5 text-[#C5A880]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 8V4m0 0h4M4 4l5 5m11-1V4m0 0h-4m4 0l-5 5M4 16v4m0 0h4m-4 0l5-5m11 5l-5-5m5 5v-4m0 4h-4"/></svg>
                            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-zinc-900 dark:text-white">
                                Architectural Formats (Inches)
                            </span>
                        </div>
                        <span className="text-[9px] text-zinc-400 uppercase font-mono">
                            {collection.formats.length} Module Sizes Available
                        </span>
                    </div>

                    {/* Blueprint Format Cards Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-2 xl:grid-cols-4 gap-2.5">
                        {collection.formats.map((fmt) => {
                            const isSelected = activeFormat.size === fmt.size;
                            return (
                                <button
                                    key={fmt.size}
                                    onClick={() => onSelectFormat(fmt)}
                                    className={`p-3 rounded-xl text-left transition-all relative overflow-hidden border ${
                                        isSelected
                                            ? "bg-[#C5A880]/10 dark:bg-[#C5A880]/15 border-[#C5A880] ring-1 ring-[#C5A880]/30 shadow-xs"
                                            : "bg-white dark:bg-zinc-900/80 border-zinc-200 dark:border-white/5 hover:border-zinc-400 dark:hover:border-white/20"
                                    }`}
                                >
                                    {/* Architectural Proportional Wireframe Box */}
                                    <div className="h-10 w-full flex items-center justify-center p-1 bg-zinc-50 dark:bg-zinc-950/80 rounded-lg mb-2 border border-zinc-100 dark:border-white/5">
                                        <div
                                            className={`transition-all duration-300 rounded-2xs flex items-center justify-center ${
                                                isSelected 
                                                    ? "border-2 border-[#C5A880] bg-[#C5A880]/25 shadow-xs" 
                                                    : "border border-zinc-400 dark:border-zinc-600 bg-zinc-200/40 dark:bg-zinc-800/40"
                                            } ${
                                                fmt.aspectClass.includes("aspect-[2/1]") ? "w-14 h-7" :
                                                fmt.aspectClass.includes("aspect-square") ? "w-8 h-8" :
                                                fmt.aspectClass.includes("aspect-[4/1]") ? "w-16 h-4" :
                                                fmt.aspectClass.includes("aspect-[6/1]") ? "w-16 h-3" :
                                                fmt.aspectClass.includes("aspect-[8/1]") ? "w-16 h-2" :
                                                fmt.aspectClass.includes("aspect-[3/1]") ? "w-12 h-4" : "w-8 h-8"
                                            }`}
                                        >
                                            <span className="text-[7px] font-mono font-bold text-zinc-500 dark:text-zinc-400 opacity-60">
                                                {fmt.type.includes("Slab") ? "SLAB" : fmt.type.includes("Plank") ? "PLANK" : "TILE"}
                                            </span>
                                        </div>
                                    </div>

                                    {/* Format Metric Details */}
                                    <div>
                                        <p className="text-xs font-extrabold text-zinc-900 dark:text-white tracking-tight font-mono">
                                            {fmt.size}
                                        </p>
                                        <div className="flex items-center justify-between mt-1">
                                            <span className="text-[9px] font-semibold uppercase tracking-wider text-[#C5A880]">
                                                {fmt.type}
                                            </span>
                                            {fmt.sqftPerBox && (
                                                <span className="text-[8px] text-zinc-400 font-mono">
                                                    {fmt.sqftPerBox}
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </button>
                            );
                        })}
                    </div>
                </div>

                {/* 4. TECHNICAL PERFORMANCE MATRIX */}
                <div className="pt-2 border-t border-zinc-200 dark:border-white/10 bg-zinc-100/60 dark:bg-zinc-900/50 p-4 rounded-xl">
                    <div className="grid grid-cols-3 gap-2 text-center">
                        <div>
                            <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-400 block">DCOF SLIP</span>
                            <span className="text-[11px] font-mono font-bold text-zinc-900 dark:text-white">{collection.techSpecs.dcof}</span>
                        </div>
                        <div>
                            <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-400 block">THICKNESS</span>
                            <span className="text-[11px] font-mono font-bold text-zinc-900 dark:text-white">{collection.techSpecs.thickness}</span>
                        </div>
                        <div>
                            <span className="text-[8px] font-bold uppercase tracking-widest text-zinc-400 block">ABSORPTION</span>
                            <span className="text-[11px] font-mono font-bold text-zinc-900 dark:text-white">{collection.techSpecs.waterAbsorption}</span>
                        </div>
                    </div>

                    {/* Applications */}
                    <div className="mt-3 pt-3 border-t border-zinc-200/60 dark:border-white/5 flex flex-wrap gap-1.5 justify-center">
                        {collection.techSpecs.applications.map(app => (
                            <span key={app} className="text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-md bg-white dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-white/5">
                                {app}
                            </span>
                        ))}
                    </div>
                </div>

                {/* 5. DIRECT PROCUREMENT ACTIONS (NO PRICING) */}
                <div className="pt-2 flex items-center justify-between gap-4">
                    <div className="text-zinc-400 text-[9px] uppercase tracking-widest font-mono">
                        ARCHITECTURAL SPECIFICATION
                    </div>

                    <div className="flex items-center gap-3">
                        <Link
                            href={`/products/${collection.productId}`}
                            className="px-6 py-3 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-200 text-white dark:text-zinc-950 text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl transition-all shadow-md active:scale-95 text-center"
                        >
                            Explore Collection in Store →
                        </Link>
                    </div>
                </div>

            </div>

        </div>
    );
}
