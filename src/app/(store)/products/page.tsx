import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { allProducts, categories } from "../../data/products";

interface FilterParams {
    category?: string;
    brand?: string;
    look?: string;
    finish?: string;
    usage?: string;
    search?: string;
}

export default async function ProductsPage({ searchParams }: { searchParams: Promise<FilterParams> }) {
    const params = await searchParams;
    const { category, brand, look, finish, usage, search } = params;

    let filteredProducts = allProducts;

    if (category) filteredProducts = filteredProducts.filter(p => p.collectionId === category);
    if (brand) filteredProducts = filteredProducts.filter(p => p.brand === brand);
    if (look) filteredProducts = filteredProducts.filter(p => p.look.toLowerCase() === look.toLowerCase());
    if (finish) filteredProducts = filteredProducts.filter(p => p.finish?.some(f => f.toLowerCase().includes(finish.toLowerCase())));
    if (usage) filteredProducts = filteredProducts.filter(p => p.usage?.some(u => u.toLowerCase().includes(usage.toLowerCase())));
    if (search) {
        const s = search.toLowerCase();
        filteredProducts = filteredProducts.filter(p => 
            p.name.toLowerCase().includes(s) || 
            p.description?.toLowerCase().includes(s) ||
            p.brand.toLowerCase().includes(s) ||
            p.category.toLowerCase().includes(s)
        );
    }

    const brands = [
        { id: "roca-tiles", name: "Collections (Roca)", desc: "Architectural Porcelain & Field Surfaces" },
        { id: "dune", name: "Luxury Accents (Dune)", desc: "Artisan Zelliges, Mosaics & 3D Wall Reliefs" }
    ];

    const looks = ["Marble", "Stone", "Concrete", "Wood", "Modern"];
    const finishes = ["Matte", "Polished", "Lappato", "Glossy Artisan", "Satin Relief"];
    const usages = ["Floor", "Wall", "Indoor", "Outdoor", "Shower Nook", "Feature Accent"];

    // Dynamic Header Info based on active brand filter
    const isRoca = brand === "roca-tiles";
    const isDune = brand === "dune";

    const headerTag = isRoca
        ? "ROCA ARCHITECTURAL SURFACES // SPAIN"
        : isDune
        ? "DUNE CERAMICS LUXURY ACCENTS // SPAIN"
        : "OFFICIAL ARCHITECTURAL PARTNER // ROCA & DUNE";

    const headerTitle = isRoca
        ? "Collections"
        : isDune
        ? "Luxury Accents"
        : "Architectural Marketplace";

    const headerSubtitle = isRoca
        ? "Complete architectural portfolio by Roca Tiles. Engineered porcelains, rectified Carrara marbles, flamed granites, 20mm pavers, and continuous grand slabs."
        : isDune
        ? "Expressive decorative collection by Dune Ceramics. Handcrafted Moroccan zelliges, fluted Kit-Kat mosaics, jewel onyx accents, and vitreous wall glazes."
        : "Curated European architectural surfaces and bespoke luxury accents from Roca Tiles and Dune Ceramics.";

    return (
        <div className="min-h-screen bg-[#faf9f6] dark:bg-[#0c0c0c] text-zinc-900 dark:text-zinc-100 pt-24 sm:pt-32 pb-24 transition-colors">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                
                {/* =========================================================================
                    1. EDITORIAL HEADER & BRAND TOGGLE PILLS
                ========================================================================= */}
                <div className="mb-12 sm:mb-16">
                    <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-8 border-b border-zinc-200 dark:border-white/10">
                        
                        <div className="max-w-3xl">
                            <span className="inline-block text-[#C5A880] tracking-[0.3em] text-[10px] sm:text-xs font-bold uppercase font-mono mb-3">
                                {headerTag}
                            </span>
                            <h1 className="text-4xl sm:text-7xl font-playfair font-bold text-zinc-900 dark:text-white tracking-tight leading-[1.05] mb-4">
                                {headerTitle}
                            </h1>
                            <p className="text-zinc-600 dark:text-zinc-400 text-sm sm:text-base font-light leading-relaxed max-w-2xl">
                                {headerSubtitle}
                            </p>
                        </div>

                        {/* Search Input Box */}
                        <div className="w-full lg:w-96">
                            <form action="/products" method="get" className="relative group">
                                <input 
                                    type="text" 
                                    name="search"
                                    placeholder="Search collection, brand, format..." 
                                    defaultValue={search}
                                    className="w-full bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-white/15 rounded-xl py-3.5 pl-4 pr-11 text-sm focus:outline-none focus:border-[#C5A880] transition-all shadow-sm placeholder:text-zinc-400"
                                />
                                {brand && <input type="hidden" name="brand" value={brand} />}
                                <button type="submit" className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#C5A880] transition-colors">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><path d="m21 21-4.3-4.3"/></svg>
                                </button>
                            </form>
                        </div>

                    </div>

                    {/* Quick Category & Brand Navigation Tabs */}
                    <div className="flex flex-wrap items-center justify-between gap-4 mt-6">
                        <div className="flex flex-wrap items-center gap-2">
                            
                            {/* All Tab */}
                            <Link
                                href="/products"
                                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border ${
                                    !brand && !category
                                        ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-md"
                                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-white/30"
                                }`}
                            >
                                All Products ({allProducts.length})
                            </Link>

                            {/* Collections (Roca) Tab */}
                            <Link
                                href="/products?brand=roca-tiles"
                                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center gap-2 ${
                                    isRoca
                                        ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-md"
                                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-white/30"
                                }`}
                            >
                                <span>Collections (Roca)</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isRoca ? 'bg-[#C5A880]/20 text-[#C5A880] dark:bg-zinc-800 dark:text-[#C5A880] font-bold' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                                    {allProducts.filter(p => p.brand === 'roca-tiles').length}
                                </span>
                            </Link>

                            {/* Luxury Accents (Dune) Tab */}
                            <Link
                                href="/products?brand=dune"
                                className={`px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all border flex items-center gap-2 ${
                                    isDune
                                        ? "bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 border-zinc-900 dark:border-white shadow-md"
                                        : "bg-white dark:bg-zinc-900 border-zinc-200 dark:border-white/10 text-zinc-600 dark:text-zinc-400 hover:border-zinc-400 dark:hover:border-white/30"
                                }`}
                            >
                                <span>Luxury Accents (Dune)</span>
                                <span className={`text-[10px] px-1.5 py-0.2 rounded-full ${isDune ? 'bg-[#C5A880]/20 text-[#C5A880] dark:bg-zinc-800 dark:text-[#C5A880] font-bold' : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-500'}`}>
                                    {allProducts.filter(p => p.brand === 'dune').length}
                                </span>
                            </Link>

                        </div>

                        {/* Active Filters Result Count */}
                        <div className="text-xs font-mono text-zinc-500 dark:text-zinc-400">
                            Showing <strong className="text-zinc-900 dark:text-white font-bold">{filteredProducts.length}</strong> Architectural Series
                        </div>
                    </div>
                </div>


                {/* =========================================================================
                    2. MAIN CONTENT: FILTER SIDEBAR & PRODUCT GRID
                ========================================================================= */}
                <div className="flex flex-col lg:flex-row gap-10 lg:gap-14">
                    
                    {/* Filter Sidebar */}
                    <aside className="w-full lg:w-64 shrink-0">
                        <div className="lg:sticky lg:top-28 space-y-8 bg-white dark:bg-zinc-900/60 p-6 rounded-2xl border border-zinc-200 dark:border-white/10 shadow-sm">
                            
                            {/* Brand Filter */}
                            <div>
                                <h3 className="text-[10px] font-mono font-bold mb-3 uppercase tracking-[0.25em] text-[#C5A880]">
                                    Brand Portfolio
                                </h3>
                                <div className="flex flex-col gap-2">
                                    {brands.map(b => (
                                        <Link 
                                            key={b.id}
                                            href={`/products?brand=${b.id}${category ? `&category=${category}` : ''}`}
                                            className={`p-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-between ${
                                                brand === b.id 
                                                    ? 'bg-[#C5A880]/15 text-[#C5A880] border border-[#C5A880]/40' 
                                                    : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-50 dark:hover:bg-white/5'
                                            }`}
                                        >
                                            <span>{b.name}</span>
                                            {brand === b.id && <span className="text-[#C5A880] font-bold">✓</span>}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Look / Aesthetic Filter */}
                            <div>
                                <h3 className="text-[10px] font-mono font-bold mb-3 uppercase tracking-[0.25em] text-zinc-400">
                                    Aesthetic Look
                                </h3>
                                <div className="flex flex-wrap lg:flex-col gap-1.5">
                                    {looks.map(l => (
                                        <Link 
                                            key={l}
                                            href={`/products?look=${l}${brand ? `&brand=${brand}` : ''}`}
                                            className={`px-3 py-1.5 rounded-md text-xs uppercase tracking-wider transition-colors ${
                                                look?.toLowerCase() === l.toLowerCase() 
                                                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold' 
                                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white bg-zinc-100 dark:bg-white/5'
                                            }`}
                                        >
                                            {l} Look
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Surface Finish */}
                            <div>
                                <h3 className="text-[10px] font-mono font-bold mb-3 uppercase tracking-[0.25em] text-zinc-400">
                                    Surface Finish
                                </h3>
                                <div className="flex flex-wrap lg:flex-col gap-1.5">
                                    {finishes.map(f => (
                                        <Link 
                                            key={f}
                                            href={`/products?finish=${f}${brand ? `&brand=${brand}` : ''}`}
                                            className={`px-3 py-1.5 rounded-md text-xs uppercase tracking-wider transition-colors ${
                                                finish?.toLowerCase() === f.toLowerCase() 
                                                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold' 
                                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white bg-zinc-100 dark:bg-white/5'
                                            }`}
                                        >
                                            {f}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Application */}
                            <div>
                                <h3 className="text-[10px] font-mono font-bold mb-3 uppercase tracking-[0.25em] text-zinc-400">
                                    Application
                                </h3>
                                <div className="flex flex-wrap lg:flex-col gap-1.5">
                                    {usages.map(u => (
                                        <Link 
                                            key={u}
                                            href={`/products?usage=${u}${brand ? `&brand=${brand}` : ''}`}
                                            className={`px-3 py-1.5 rounded-md text-xs uppercase tracking-wider transition-colors ${
                                                usage?.toLowerCase() === u.toLowerCase() 
                                                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 font-bold' 
                                                    : 'text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white bg-zinc-100 dark:bg-white/5'
                                            }`}
                                        >
                                            {u}
                                        </Link>
                                    ))}
                                </div>
                            </div>

                            {/* Clear Filters */}
                            {(brand || look || finish || usage || category || search) && (
                                <div className="pt-4 border-t border-zinc-200 dark:border-white/10">
                                    <Link 
                                        href="/products" 
                                        className="block text-center w-full py-2.5 bg-zinc-100 dark:bg-white/10 hover:bg-zinc-200 dark:hover:bg-white/20 text-zinc-800 dark:text-zinc-200 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors"
                                    >
                                        Reset All Filters
                                    </Link>
                                </div>
                            )}

                        </div>
                    </aside>


                    {/* Product Grid */}
                    <main className="flex-1">
                        <Suspense fallback={<div className="text-center py-20 text-zinc-400 animate-pulse font-mono uppercase tracking-widest text-xs">Loading Collections...</div>}>
                            
                            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-8">
                                {filteredProducts.map((product) => {
                                    const isProductDune = product.brand === "dune";
                                    return (
                                        <div 
                                            key={product.id} 
                                            className="group flex flex-col bg-white dark:bg-zinc-900/80 rounded-2xl overflow-hidden border border-zinc-200 dark:border-white/10 hover:border-[#C5A880]/60 transition-all duration-500 hover:shadow-xl"
                                        >
                                            {/* Image Thumbnail with Overlay */}
                                            <Link href={`/products/${product.id}`} className="relative aspect-[4/3] overflow-hidden bg-zinc-100 dark:bg-zinc-950">
                                                <Image
                                                    src={product.image}
                                                    alt={product.name}
                                                    fill
                                                    className="object-cover transition-transform duration-1000 group-hover:scale-108"
                                                />
                                                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-end p-5">
                                                    <span className="text-white text-xs font-bold uppercase tracking-widest flex items-center gap-1.5 text-[#C5A880]">
                                                        <span>View Series Details</span>
                                                        <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                                                    </span>
                                                </div>

                                                {/* Brand Tag Pill */}
                                                <div className="absolute top-3.5 left-3.5 z-10">
                                                    <span className={`text-[8px] font-extrabold uppercase tracking-widest px-2.5 py-1 rounded-md shadow-md backdrop-blur-md ${
                                                        isProductDune
                                                            ? "bg-black/85 text-[#C5A880] border border-[#C5A880]/30"
                                                            : "bg-black/85 text-white border border-white/20"
                                                    }`}>
                                                        {isProductDune ? "Dune Accent" : "Roca Collection"}
                                                    </span>
                                                </div>

                                                {product.isNew && (
                                                    <div className="absolute top-3.5 right-3.5 bg-white text-zinc-950 text-[8px] font-extrabold uppercase tracking-widest px-2 py-0.8 rounded-md shadow-md z-10">
                                                        2026
                                                    </div>
                                                )}
                                            </Link>
                                            
                                            {/* Body Info */}
                                            <div className="p-6 flex flex-col justify-between flex-grow">
                                                <div>
                                                    <div className="flex justify-between items-start mb-1.5">
                                                        <h3 className="text-2xl font-playfair font-bold text-zinc-900 dark:text-white group-hover:text-[#C5A880] transition-colors">
                                                            {product.name}
                                                        </h3>
                                                        <span className="text-[9px] font-mono font-bold uppercase text-zinc-400 bg-zinc-100 dark:bg-white/5 px-2 py-0.5 rounded">
                                                            {product.look}
                                                        </span>
                                                    </div>

                                                    <p className="text-xs text-zinc-500 dark:text-zinc-400 font-light line-clamp-2 leading-relaxed mb-4">
                                                        {product.description}
                                                    </p>

                                                    {/* Color Swatch Dots Preview */}
                                                    <div className="flex items-center gap-1.5 mb-5">
                                                        {product.colors.slice(0, 5).map(color => (
                                                            <div 
                                                                key={color} 
                                                                title={color}
                                                                className="w-3.5 h-3.5 rounded-full border border-black/15 shadow-inner"
                                                                style={{ backgroundColor: color.toLowerCase().includes('white') ? '#f5f5f0' : color.toLowerCase().includes('black') || color.toLowerCase().includes('anthracite') ? '#222' : color.toLowerCase().includes('gold') || color.toLowerCase().includes('arena') ? '#d8cca8' : color.toLowerCase().includes('blue') || color.toLowerCase().includes('aqua') ? '#4a7c8e' : color.toLowerCase().includes('green') || color.toLowerCase().includes('selva') ? '#2b5344' : '#b8b5ae' }}
                                                            />
                                                        ))}
                                                        {product.colors.length > 5 && (
                                                            <span className="text-[9px] text-zinc-400 font-mono font-bold ml-1">
                                                                +{product.colors.length - 5}
                                                            </span>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Action Buttons */}
                                                <div className="grid grid-cols-2 gap-2.5 pt-4 border-t border-zinc-100 dark:border-white/5">
                                                    <Link 
                                                        href={`/products/${product.id}`}
                                                        className="text-center py-2.5 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-colors shadow-xs"
                                                    >
                                                        View Specs
                                                    </Link>
                                                    <Link 
                                                        href={`/products/${product.id}`}
                                                        className="text-center py-2.5 border border-zinc-200 dark:border-white/15 text-zinc-800 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-white/5 text-[9px] font-bold uppercase tracking-widest rounded-lg transition-colors"
                                                    >
                                                        Samples
                                                    </Link>
                                                </div>

                                            </div>
                                        </div>
                                    );
                                })}
                            </div>

                            {filteredProducts.length === 0 && (
                                <div className="text-center py-28 border border-dashed border-zinc-300 dark:border-white/15 rounded-2xl bg-white dark:bg-zinc-900/40 p-8">
                                    <p className="text-base text-zinc-500 dark:text-zinc-400 font-light mb-6">
                                        No architectural collections match your current filter criteria.
                                    </p>
                                    <Link href="/products" className="inline-block px-8 py-3.5 bg-zinc-900 dark:bg-white text-white dark:text-zinc-900 rounded-full text-xs font-bold tracking-[0.2em] uppercase transition-all shadow-md">
                                        Reset All Filters
                                    </Link>
                                </div>
                            )}

                        </Suspense>
                    </main>

                </div>

            </div>
        </div>
    );
}
