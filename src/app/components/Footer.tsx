import Link from "next/link";
import Image from "next/image";

export default function Footer() {
    return (
        <footer className="bg-[#111111] text-zinc-400 border-t border-white/10 pt-16 sm:pt-24 pb-12 px-6">
            <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10 lg:gap-12 mb-16">
                
                {/* Brand & Partnership Col */}
                <div className="sm:col-span-2 lg:col-span-2">
                    <Link href="/" className="flex items-center gap-3 mb-6 group">
                        <div className="relative w-8 h-8">
                            <Image src="/logo_new.png" alt="Castile Logo" fill className="object-contain" />
                        </div>
                        <span className="text-2xl font-bold tracking-[0.2em] text-white uppercase font-serif">
                            CASTILE
                        </span>
                    </Link>
                    <p className="max-w-sm text-xs leading-relaxed text-zinc-400 font-light mb-6">
                        Official US Architectural Partner for Roca Tiles and Dune Ceramics. Curating European master porcelains, grand sintered slabs, handcrafted zelliges, and bespoke luxury mosaics.
                    </p>
                    <div className="flex items-center gap-3">
                        <span className="text-[9px] uppercase tracking-widest font-mono text-[#C5A880] border border-[#C5A880]/30 bg-[#C5A880]/10 px-3 py-1 rounded-full">
                            Spain • Italy • USA
                        </span>
                        <span className="text-[9px] uppercase tracking-widest font-mono text-zinc-400 border border-white/10 bg-white/5 px-3 py-1 rounded-full">
                            ANSI Certified
                        </span>
                    </div>
                </div>

                {/* Collections (Roca) */}
                <div>
                    <h3 className="text-white font-bold mb-5 uppercase tracking-[0.2em] text-xs font-mono text-[#C5A880]">
                        Collections (Roca)
                    </h3>
                    <ul className="space-y-3 text-xs">
                        <li><Link href="/products?brand=roca-tiles" className="hover:text-[#C5A880] transition-colors">All Roca Collections</Link></li>
                        <li><Link href="/products?brand=roca-tiles&look=Marble" className="hover:text-[#C5A880] transition-colors">Calacata & Marble Looks</Link></li>
                        <li><Link href="/products?brand=roca-tiles&look=Wood" className="hover:text-[#C5A880] transition-colors">Abbey & Scandi Timber</Link></li>
                        <li><Link href="/products?brand=roca-tiles&look=Concrete" className="hover:text-[#C5A880] transition-colors">Abaco & Architectural Concrete</Link></li>
                        <li><Link href="/products?category=20mm" className="hover:text-[#C5A880] transition-colors">20mm Outdoor Pavers</Link></li>
                        <li><Link href="/products?category=xl-slabs" className="hover:text-[#C5A880] transition-colors">63"x126" Grand Slabs</Link></li>
                    </ul>
                </div>

                {/* Luxury Accents (Dune) */}
                <div>
                    <h3 className="text-white font-bold mb-5 uppercase tracking-[0.2em] text-xs font-mono text-[#C5A880]">
                        Luxury Accents (Dune)
                    </h3>
                    <ul className="space-y-3 text-xs">
                        <li><Link href="/products?brand=dune" className="hover:text-[#C5A880] transition-colors">All Luxury Accents</Link></li>
                        <li><Link href="/products?category=agadir" className="hover:text-[#C5A880] transition-colors">Agadir Artisan Zellige</Link></li>
                        <li><Link href="/products?category=kit-kat" className="hover:text-[#C5A880] transition-colors">Kit-Kat Fluted Mosaics</Link></li>
                        <li><Link href="/products?category=tabarca" className="hover:text-[#C5A880] transition-colors">Tabarca Mediterranean</Link></li>
                        <li><Link href="/products?category=selene" className="hover:text-[#C5A880] transition-colors">Selene Onyx & Gold</Link></li>
                        <li><Link href="/products?category=riad" className="hover:text-[#C5A880] transition-colors">Riad Moroccan Brick</Link></li>
                    </ul>
                </div>

                {/* Architectural Catalogs */}
                <div>
                    <h3 className="text-white font-bold mb-5 uppercase tracking-[0.2em] text-xs font-mono">
                        Publications
                    </h3>
                    <ul className="space-y-3 text-xs">
                        <li><Link href="/catalogs" className="hover:text-white transition-colors text-[#C5A880] font-semibold">Interactive Lookbook</Link></li>
                        <li>
                            <a href="/catalogs/Castile_Architectural_Catalog_2026.pdf" download className="hover:text-white transition-colors flex items-center gap-1.5">
                                <span>Tile Book 2026 (PDF)</span>
                                <span className="text-[9px] bg-white/10 px-1.5 py-0.5 rounded text-zinc-300">27MB</span>
                            </a>
                        </li>
                        <li><Link href="/products" className="hover:text-white transition-colors">Complete Marketplace</Link></li>
                        <li><Link href="/login" className="hover:text-white transition-colors">Architect & Dealer Portal</Link></li>
                    </ul>
                </div>

            </div>

            {/* Bottom Folio */}
            <div className="max-w-7xl mx-auto text-xs text-zinc-500 flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-8 gap-4 font-mono">
                <p>&copy; {new Date().getFullYear()} Castile Architectural Surfaces. All rights reserved.</p>
                <p className="text-[10px] tracking-wider uppercase">Engineered in Spain & Italy • Distributed Nationwide</p>
            </div>
        </footer>
    );
}
