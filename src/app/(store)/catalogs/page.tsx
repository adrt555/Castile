import Image from "next/image";
import Link from "next/link";
import CastileCatalogViewer from "./CastileCatalogViewer";

export const metadata = {
    title: "Official 2026 Architectural Surfaces Catalog | Castile",
    description: "Explore the comprehensive Castile 2026 Architectural Catalog. High-definition ambient room scenes, color palettes, technical format diagrams, and physical specifications for premium porcelain, XL slabs, and artisan tiles.",
};

const manufacturerPdfs = [
    {
        title: "Castile Architectural Catalog 2026",
        brand: "Castile Official Lookbook",
        badge: "Official 2026 Collection Book",
        description: "The complete 2026 curated collection of Spanish and Italian porcelain, modular formats, color palettes, and technical specifications.",
        image: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg",
        url: "/catalogs/Castile_Architectural_Catalog_2026.pdf",
        pages: "Castile Lookbook • High-Res PDF",
        isCastileOriginal: true
    },
    {
        title: "Roca Tile Book 2026",
        brand: "Roca Tiles Spain & USA",
        badge: "Full Manufacturer Spec Book",
        description: "The complete 2026 international archive of porcelain, ceramic wall, technical paving, and natural stone collections.",
        image: "https://rocatileusa.com/uploads/2023/09/header_collections_list.png.webp",
        url: "https://rocatileusa.com/uploads/catalogs/18/ROCA%20Tile_Book_2026%20-%20WEB.pdf",
        pages: "420 Pages • PDF"
    },
    {
        title: "Dune General Catalog 2026",
        brand: "Dune Ceramics (Spain)",
        badge: "Artisan & Decorative Mosaics",
        description: "Artistic decorative ceramics, metalized listels, bespoke mosaics, and avant-garde architectural surfaces.",
        image: "https://website-duneceramics.s3.eu-central-1.amazonaws.com/Dune/public/azulejos-rosas-para-banos-1777290132PY6P3.jpg",
        url: "https://website-duneceramics.s3.eu-central-1.amazonaws.com/Dune/public/catalogo-general-dune-2026-1768480392gLl8K.pdf",
        pages: "310 Pages • PDF"
    },
    {
        title: "2026 DUNE Program (US Inventory)",
        brand: "Dune / Castile USA",
        badge: "Immediate US Stock Availability",
        description: "Detailed stock inventory program with immediate architectural fulfillment from US regional hubs.",
        image: "https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg",
        url: "https://rocatileusa.com/uploads/catalogs/19/2026%20DUNE%20program%20JAN.pdf",
        pages: "84 Pages • PDF"
    }
];

export default function CatalogsPage() {
    return (
        <div className="min-h-screen bg-white dark:bg-[#0a0a0a] pt-24 sm:pt-32 pb-20 sm:pb-24">
            
            {/* 1. EDITORIAL MASTHEAD */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8 sm:mb-12">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-10 border-b border-zinc-200 dark:border-white/10">
                    <div className="max-w-3xl">
                        <div className="flex items-center gap-3 mb-4">
                            <span className="px-3 py-1 bg-[#C5A880] text-zinc-950 text-[10px] font-extrabold uppercase tracking-[0.25em] rounded">
                                OFFICIAL SPECIFIER GUIDE
                            </span>
                            <span className="text-zinc-400 text-xs tracking-widest uppercase font-semibold">
                                EDITION 2026 / 2027
                            </span>
                        </div>
                        
                        <h1 className="text-4xl sm:text-6xl lg:text-7xl font-playfair font-bold text-zinc-900 dark:text-white tracking-tight leading-[1.05]">
                            Castile Architectural <br className="hidden sm:inline" />
                            <span className="italic font-normal text-[#C5A880]">Lookbook & Catalog</span>
                        </h1>

                        <p className="mt-6 text-zinc-600 dark:text-zinc-300 text-sm sm:text-lg font-light leading-relaxed max-w-2xl">
                            Curated surfaces from premier Spanish and Italian manufacturers. Each collection spread features ambient room photography, interactive color textures, modular format diagrams, and technical performance ratings.
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                        <a
                            href="/catalogs/Castile_Architectural_Catalog_2026.pdf"
                            download="Castile_Architectural_Catalog_2026.pdf"
                            className="px-6 py-3.5 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl transition-all shadow-lg text-center flex items-center justify-center gap-2 active:scale-95"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                            <span>Download PDF Catalog</span>
                        </a>
                        <a
                            href="#pdf-library"
                            className="px-6 py-3.5 bg-zinc-100 dark:bg-zinc-900 hover:bg-zinc-200 dark:hover:bg-zinc-800 text-zinc-900 dark:text-white text-[10px] font-bold uppercase tracking-[0.2em] rounded-xl transition-all border border-zinc-200 dark:border-white/10 text-center"
                        >
                            PDF Library ↓
                        </a>
                    </div>
                </div>
            </div>

            {/* 2. THE CASTILE INTERACTIVE ONE-PAGE-PER-COLLECTION CATALOG */}
            <CastileCatalogViewer />

            {/* 3. MANUFACTURER & CASTILE PDF DOWNLOAD SECTION */}
            <section id="pdf-library" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-24 sm:mt-36 print:hidden">
                <div className="mb-12 text-center lg:text-left">
                    <span className="text-[#C5A880] tracking-[0.3em] text-[10px] sm:text-xs font-bold uppercase block mb-3">
                        Digital Downloads & Spec Books
                    </span>
                    <h2 className="text-3xl sm:text-5xl font-playfair font-bold text-zinc-900 dark:text-white">
                        Digital PDF Archives
                    </h2>
                    <p className="text-zinc-500 dark:text-white/60 max-w-2xl text-sm sm:text-base font-light leading-relaxed mt-2">
                        Download high-resolution manufacturer catalogs and Castile architectural specifier books for your offline project files.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {manufacturerPdfs.map((catalog, i) => (
                        <div key={i} className={`group relative rounded-2xl overflow-hidden border transition-all duration-500 hover:shadow-2xl flex flex-col justify-between ${
                            catalog.isCastileOriginal 
                                ? "bg-[#C5A880]/10 border-[#C5A880] ring-2 ring-[#C5A880]/20" 
                                : "bg-zinc-50 dark:bg-white/5 border-zinc-200 dark:border-white/10 hover:border-[#C5A880]/50"
                        }`}>
                            <div>
                                {/* Thumbnail */}
                                <div className="relative w-full aspect-[16/10] overflow-hidden bg-zinc-200 dark:bg-zinc-900">
                                    <Image
                                        src={catalog.image}
                                        alt={catalog.title}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                                    />
                                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent" />
                                    <span className="absolute top-3 left-3 bg-black/70 backdrop-blur-md text-[#C5A880] text-[9px] font-bold uppercase tracking-widest px-2.5 py-1 rounded border border-white/10">
                                        {catalog.badge}
                                    </span>
                                    <span className="absolute bottom-3 right-3 text-white/80 text-[10px] font-mono font-medium">
                                        {catalog.pages}
                                    </span>
                                </div>

                                {/* Content */}
                                <div className="p-6">
                                    <span className="text-[#C5A880] text-[10px] font-bold uppercase tracking-[0.2em] mb-2 block">{catalog.brand}</span>
                                    <h3 className="text-lg font-playfair font-bold mb-2 text-zinc-900 dark:text-white group-hover:text-[#C5A880] transition-colors">{catalog.title}</h3>
                                    <p className="text-zinc-500 dark:text-white/50 text-xs font-light leading-relaxed">
                                        {catalog.description}
                                    </p>
                                </div>
                            </div>

                            <div className="p-6 pt-0">
                                <a 
                                    href={catalog.url} 
                                    download={catalog.url.split("/").pop()}
                                    target={catalog.isCastileOriginal ? undefined : "_blank"}
                                    className={`w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-[10px] font-bold uppercase tracking-[0.2em] transition-all shadow-md active:scale-98 ${
                                        catalog.isCastileOriginal
                                            ? "bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 font-extrabold"
                                            : "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 hover:bg-[#C5A880] hover:text-zinc-950 dark:hover:bg-[#C5A880] dark:hover:text-zinc-950"
                                    }`}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
                                    <span>Download PDF</span>
                                </a>
                            </div>
                        </div>
                    ))}
                </div>

                {/* 4. ARCHITECTURAL SAMPLE KIT CTA */}
                <div className="mt-20 sm:mt-32 p-8 sm:p-16 bg-gradient-to-br from-zinc-900 via-zinc-950 to-black rounded-3xl border border-white/10 text-center relative overflow-hidden shadow-2xl">
                    <div className="absolute inset-0 opacity-20 pointer-events-none">
                        <Image src="https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg" alt="Background" fill className="object-cover" />
                    </div>
                    <div className="relative z-10 max-w-3xl mx-auto">
                        <span className="text-[#C5A880] text-[10px] font-bold uppercase tracking-[0.3em] block mb-3">Architectural Specifier Program</span>
                        <h2 className="text-3xl sm:text-5xl font-playfair font-bold text-white mb-6 leading-tight">
                            Need Physical Material Samples for Your Project?
                        </h2>
                        <p className="text-zinc-400 max-w-xl mx-auto mb-8 text-sm sm:text-base font-light leading-relaxed">
                            Order curated sample folders with actual porcelain swatches, texture reliefs, and technical binder sheets delivered directly to your architecture firm or job site.
                        </p>
                        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                            <Link href="/products" className="w-full sm:w-auto px-10 py-4 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 text-[10px] font-bold uppercase tracking-[0.25em] rounded-xl transition-all shadow-xl active:scale-95">
                                Select Swatches in Shop
                            </Link>
                            <Link href="/contact" className="w-full sm:w-auto px-8 py-4 bg-white/10 hover:bg-white/20 text-white text-[10px] font-bold uppercase tracking-[0.25em] rounded-xl transition-all border border-white/20 hover:border-[#C5A880]/50">
                                Contact Design Concierge
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

        </div>
    );
}
