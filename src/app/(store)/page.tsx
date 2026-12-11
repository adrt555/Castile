import Image from "next/image";
import Link from "next/link";
import { allProducts, categories } from "../data/products";

export default function Home() {
  // Highlighted collections for the homepage curated grid
  const featuredRoca = categories.filter(c => c.brand === "roca-tiles" && ["calacata-gold", "abaco", "artesano", "baltic", "zellige", "abbey"].includes(c.slug));
  const featuredDune = categories.filter(c => c.brand === "dune" && ["agadir", "selene", "tabarca", "kit-kat", "riad", "terraluz"].includes(c.slug));
  const newArrivals = allProducts.filter(p => p.isNew).slice(0, 8);

  return (
    <div className="flex flex-col w-full min-h-screen bg-[#faf9f6] dark:bg-[#0c0c0c] text-zinc-900 dark:text-zinc-100 transition-colors">

      {/* =========================================================================
          1. GRAND CINEMATIC HERO SECTION
      ========================================================================= */}
      <section className="relative w-full min-h-[92vh] sm:min-h-screen flex items-end justify-start overflow-hidden pt-24 pb-16 sm:pb-24">
        
        {/* Ambient Room Visual Background */}
        <div className="absolute inset-0 z-0 bg-black">
          <Image
            src="https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg"
            alt="Castile Luxury Surfaces"
            fill
            className="object-cover opacity-65 animate-[kenburns_40s_ease-out_forwards] brightness-90 contrast-105"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0c0c0c] via-black/40 to-black/60" />
          <div className="absolute inset-0 bg-radial-at-c from-transparent via-black/20 to-black/80" />
        </div>

        {/* Hero Content Container */}
        <div className="relative z-10 px-6 sm:px-12 lg:px-16 max-w-7xl mx-auto w-full flex flex-col items-start">
          
          {/* Partnership Folio Badge */}
          <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-black/60 backdrop-blur-md border border-white/20 mb-6 shadow-xl animate-[fadeIn_0.6s_ease-out]">
            <span className="w-2 h-2 rounded-full bg-[#C5A880] animate-pulse" />
            <span className="text-white text-[9px] sm:text-[10px] font-bold uppercase tracking-[0.25em]">
              OFFICIAL ARCHITECTURAL PARTNER // ROCA & DUNE
            </span>
          </div>

          {/* Grand Architectural Headline */}
          <h1 className="text-4xl sm:text-7xl lg:text-8xl font-playfair text-white mb-6 sm:mb-8 tracking-tight leading-[1.05] max-w-5xl drop-shadow-2xl font-medium">
            Architectural Surfaces <br className="hidden sm:inline" />
            <span className="italic font-normal text-[#C5A880]">& Luxury Accents</span>
          </h1>

          {/* Subtitle Description */}
          <p className="text-sm sm:text-lg lg:text-xl text-zinc-300 font-light max-w-2xl leading-relaxed mb-8 sm:mb-10 drop-shadow-md">
            Engineered porcelain slabs, fluted architectural wall tiles, handcrafted Moroccan zelliges, and bespoke decorative mosaics curated for high-end residential and commercial architecture.
          </p>

          {/* Dual Action Buttons */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 sm:gap-5 w-full sm:w-auto">
            
            {/* Primary CTA: Collections (Roca) */}
            <Link
              href="/products?brand=roca-tiles"
              className="px-8 sm:px-10 py-4 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 text-xs font-extrabold uppercase tracking-[0.2em] rounded-full transition-all duration-300 shadow-xl text-center active:scale-95 flex items-center justify-center gap-2"
            >
              <span>Explore Collections</span>
              <span className="text-[10px] text-zinc-800 font-mono font-bold">(Roca)</span>
            </Link>

            {/* Secondary CTA: Luxury Accents (Dune) */}
            <Link
              href="/products?brand=dune"
              className="px-8 sm:px-10 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/25 backdrop-blur-md text-xs font-bold uppercase tracking-[0.2em] rounded-full transition-all duration-300 text-center active:scale-95 flex items-center justify-center gap-2 hover:border-[#C5A880]/50"
            >
              <span>Luxury Accents</span>
              <span className="text-[10px] text-[#C5A880] font-mono font-bold">(Dune)</span>
            </Link>

            {/* Catalog Link */}
            <Link
              href="/catalogs"
              className="px-6 py-4 text-zinc-300 hover:text-white text-xs font-semibold uppercase tracking-[0.2em] text-center transition-colors flex items-center justify-center gap-2 group"
            >
              <span>2026 Tile Books</span>
              <svg className="w-4 h-4 text-[#C5A880] group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
            </Link>

          </div>

        </div>

      </section>


      {/* =========================================================================
          2. ARCHITECTURAL VALUE TICKER BAR
      ========================================================================= */}
      <section className="bg-zinc-950 text-white border-y border-white/10 py-4 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4 text-[9px] sm:text-[10px] font-mono uppercase tracking-[0.25em] text-zinc-400">
          <div className="flex items-center gap-2">
            <span className="text-[#C5A880]">✦</span>
            <span>European Master Porcelain</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#C5A880]">✦</span>
            <span>Grand Slabs up to 63"x126"</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#C5A880]">✦</span>
            <span>Handcrafted Zelliges & Mosaics</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-[#C5A880]">✦</span>
            <span>ANSI A137.1 / A326.3 Spec Certified</span>
          </div>
        </div>
      </section>


      {/* =========================================================================
          3. DUAL BRAND PILLAR SECTION (COLLECTIONS vs LUXURY ACCENTS)
      ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-8 max-w-7xl mx-auto w-full">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16 sm:mb-20">
          <span className="text-[#C5A880] tracking-[0.3em] text-[10px] sm:text-xs font-bold uppercase block mb-3">
            Two Distinct Pillars of Design
          </span>
          <h2 className="text-3xl sm:text-5xl font-playfair font-bold text-zinc-900 dark:text-white tracking-tight">
            Curated Architectural Portfolios
          </h2>
          <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base mt-4 leading-relaxed font-light">
            Select between monumental architectural field surfaces or expressive decorative accents and handcrafted jewel mosaics.
          </p>
        </div>

        {/* Dual Pillar Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 sm:gap-10">
          
          {/* PILLAR 1: COLLECTIONS // ROCA TILES */}
          <Link
            href="/products?brand=roca-tiles"
            className="group relative flex flex-col rounded-2xl overflow-hidden bg-zinc-900 text-white shadow-xl hover:shadow-2xl transition-all duration-700 hover:-translate-y-1.5 border border-zinc-200 dark:border-white/10 hover:border-[#C5A880]/40"
          >
            {/* Card Background Image */}
            <div className="relative w-full aspect-[16/11] sm:aspect-[4/3] overflow-hidden bg-zinc-950">
              <Image
                src="https://rocatileusa.com/uploads/2021/07/AMBIENTE_AbacoOxidoModular-1.jpeg.webp"
                alt="Roca Collections"
                fill
                className="object-cover transition-transform duration-1000 group-hover:scale-108 brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
              
              {/* Top Pill */}
              <div className="absolute top-5 left-5 z-10">
                <span className="bg-black/75 backdrop-blur-md text-[#C5A880] text-[9px] font-extrabold tracking-[0.25em] uppercase px-3.5 py-1.5 rounded-full border border-[#C5A880]/30">
                  ARCHITECTURAL FIELD SURFACES
                </span>
              </div>

              {/* Bottom Inset Content */}
              <div className="absolute bottom-5 left-5 right-5 z-10">
                <span className="text-[10px] text-zinc-400 uppercase tracking-[0.2em] font-mono block mb-1">
                  ROCA TILES // 50+ SERIES
                </span>
                <h3 className="text-2xl sm:text-3xl font-playfair font-bold text-white mb-2">
                  Collections
                </h3>
                <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed font-light mb-4">
                  Full-body porcelain, Carrara marble interpretations, 20mm outdoor pavers, architectural concrete, and extra-long timber planks.
                </p>

                <div className="flex items-center gap-2 text-xs font-bold text-[#C5A880] uppercase tracking-widest group-hover:translate-x-1.5 transition-transform">
                  <span>Explore Roca Collections</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </div>
              </div>
            </div>
          </Link>

          {/* PILLAR 2: LUXURY ACCENTS // DUNE CERAMICS */}
          <Link
            href="/products?brand=dune"
            className="group relative flex flex-col rounded-2xl overflow-hidden bg-zinc-900 text-white shadow-xl hover:shadow-2xl transition-all duration-700 hover:-translate-y-1.5 border border-zinc-200 dark:border-white/10 hover:border-[#C5A880]/40"
          >
            {/* Card Background Image */}
            <div className="relative w-full aspect-[16/11] sm:aspect-[4/3] overflow-hidden bg-zinc-950">
              <Image
                src="https://website-duneceramics.s3.eu-central-1.amazonaws.com/Dune/public/azulejos-rosas-para-banos-1777290132PY6P3.jpg"
                alt="Dune Luxury Accents"
                fill
                className="object-cover transition-transform duration-1000 group-hover:scale-108 brightness-95"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/95 via-black/30 to-transparent" />
              
              {/* Top Pill */}
              <div className="absolute top-5 left-5 z-10">
                <span className="bg-black/75 backdrop-blur-md text-[#C5A880] text-[9px] font-extrabold tracking-[0.25em] uppercase px-3.5 py-1.5 rounded-full border border-[#C5A880]/30">
                  DECORATIVE MOSAICS & RELIEFS
                </span>
              </div>

              {/* Bottom Inset Content */}
              <div className="absolute bottom-5 left-5 right-5 z-10">
                <span className="text-[10px] text-zinc-400 uppercase tracking-[0.2em] font-mono block mb-1">
                  DUNE CERAMICS // 25+ SERIES
                </span>
                <h3 className="text-2xl sm:text-3xl font-playfair font-bold text-white mb-2">
                  Luxury Accents
                </h3>
                <p className="text-xs text-zinc-300 line-clamp-2 leading-relaxed font-light mb-4">
                  Handcrafted Moroccan zelliges, fluted Kit-Kat finger mosaics, glossy jewel tiles, and sculpted 3D relief walls.
                </p>

                <div className="flex items-center gap-2 text-xs font-bold text-[#C5A880] uppercase tracking-widest group-hover:translate-x-1.5 transition-transform">
                  <span>Explore Luxury Accents</span>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                </div>
              </div>
            </div>
          </Link>

        </div>

      </section>


      {/* =========================================================================
          4. CURATED COLLECTIONS GALLERY (ROCA & DUNE HIGHLIGHTS)
      ========================================================================= */}
      <section className="py-20 sm:py-28 px-4 sm:px-8 bg-white dark:bg-[#111111] border-y border-zinc-200 dark:border-white/10">
        <div className="max-w-7xl mx-auto">
          
          {/* Header & View All */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end mb-14 gap-6">
            <div>
              <span className="text-[#C5A880] tracking-[0.25em] text-[10px] sm:text-xs font-bold uppercase block mb-2">
                Curated Series
              </span>
              <h2 className="text-3xl sm:text-5xl font-playfair font-bold text-zinc-900 dark:text-white">
                Featured Architectural Series
              </h2>
            </div>
            
            <div className="flex items-center gap-4">
              <Link
                href="/products?brand=roca-tiles"
                className="text-xs font-bold tracking-[0.2em] uppercase text-zinc-600 dark:text-zinc-300 hover:text-[#C5A880] transition-colors border-b border-zinc-300 dark:border-white/20 pb-1"
              >
                All Collections
              </Link>
              <span className="text-zinc-300 dark:text-white/20">•</span>
              <Link
                href="/products?brand=dune"
                className="text-xs font-bold tracking-[0.2em] uppercase text-zinc-600 dark:text-zinc-300 hover:text-[#C5A880] transition-colors border-b border-zinc-300 dark:border-white/20 pb-1"
              >
                All Accents
              </Link>
            </div>
          </div>

          {/* Collections Grid (Combined Roca & Dune) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {[...featuredRoca.slice(0, 3), ...featuredDune.slice(0, 3)].map((col) => (
              <Link
                key={col.slug}
                href={`/products?category=${col.slug}`}
                className="group flex flex-col bg-zinc-50 dark:bg-zinc-900/60 rounded-xl overflow-hidden border border-zinc-200 dark:border-white/5 hover:border-[#C5A880]/50 transition-all duration-500 hover:shadow-xl"
              >
                {/* Photo */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-zinc-200 dark:bg-zinc-800">
                  <Image
                    src={col.image}
                    alt={col.name}
                    fill
                    className="object-cover transition-transform duration-1000 group-hover:scale-106"
                  />
                  <div className="absolute top-3 left-3 z-10">
                    <span className={`text-[8.5px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-md ${
                      col.brand === "dune"
                        ? "bg-[#C5A880] text-zinc-950"
                        : "bg-black/80 text-white border border-white/20"
                    }`}>
                      {col.brand === "dune" ? "Dune Accent" : "Roca Collection"}
                    </span>
                  </div>
                </div>

                {/* Details */}
                <div className="p-6 flex flex-col justify-between flex-grow">
                  <div>
                    <h3 className="text-xl font-playfair font-bold text-zinc-900 dark:text-white mb-1 group-hover:text-[#C5A880] transition-colors">
                      {col.name}
                    </h3>
                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light line-clamp-2 leading-relaxed">
                      {col.description}
                    </p>
                  </div>

                  <div className="mt-4 pt-4 border-t border-zinc-200 dark:border-white/5 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                    <span>{col.materials?.[0] || "Porcelain Surface"}</span>
                    <span className="text-[#C5A880] font-bold group-hover:translate-x-1 transition-transform">
                      View Series →
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>

        </div>
      </section>


      {/* =========================================================================
          5. 2026 TILE BOOK MONOGRAPH PROMOTION
      ========================================================================= */}
      <section className="relative py-24 sm:py-32 px-6 sm:px-12 bg-zinc-950 text-white overflow-hidden">
        
        {/* Background Atmosphere */}
        <div className="absolute inset-0 z-0">
          <Image
            src="https://rocatileusa.com/uploads/2021/07/ROCA_Downtown-living-min.jpg"
            alt="Tile Book Atmosphere"
            fill
            className="object-cover opacity-25"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-zinc-950 via-zinc-950/90 to-transparent" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-7">
            <span className="text-[#C5A880] tracking-[0.3em] text-[10px] sm:text-xs font-bold uppercase block mb-3 font-mono">
              SPECIFIER PUBLICATION // 2026 EDITION
            </span>
            <h2 className="text-3xl sm:text-6xl font-playfair font-bold text-white mb-6 leading-tight">
              Castile Tile Book 2026
            </h2>
            <p className="text-base sm:text-lg text-zinc-300 font-light mb-8 leading-relaxed max-w-xl">
              Explore our complete architectural publication. 21 full collections organized alphabetically from A to Z with high-resolution ambient room photography, ANSI performance ratings, and full packaging logistics.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <Link
                href="/catalogs"
                className="px-8 py-4 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 text-xs font-bold uppercase tracking-[0.2em] rounded-full transition-all shadow-xl active:scale-95"
              >
                Interactive Book Viewer
              </Link>
              <a
                href="/catalogs/Castile_Architectural_Catalog_2026.pdf"
                download="Castile_Architectural_Catalog_2026.pdf"
                className="px-8 py-4 bg-white/10 hover:bg-white/20 text-white border border-white/20 text-xs font-bold uppercase tracking-[0.2em] rounded-full transition-all backdrop-blur-md flex items-center gap-2 hover:border-[#C5A880]/50"
              >
                <svg className="w-4 h-4 text-[#C5A880]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/></svg>
                <span>Download PDF (27 MB)</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 flex justify-center">
            <div className="relative w-full max-w-[420px] aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl border border-white/15 bg-zinc-900 group hover:border-[#C5A880]/40 transition-colors">
              <Image
                src="https://rocatileusa.com/uploads/2021/09/amb-01-CALACATTA-GOLD-1.jpg"
                alt="Castile Tile Book Cover"
                fill
                className="object-cover group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-transparent flex flex-col justify-end p-6">
                <span className="text-[9px] font-mono text-[#C5A880] uppercase tracking-widest font-bold">OFFICIAL SPECIFIER GUIDE</span>
                <h4 className="text-xl font-playfair font-bold text-white">Castile Tile Book 2026</h4>
                <p className="text-xs text-zinc-300 mt-1">21 Collections • A–Z Index • Inches Only Specs</p>
              </div>
            </div>
          </div>

        </div>

      </section>

    </div>
  );
}
