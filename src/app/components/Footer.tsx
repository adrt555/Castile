import Link from "next/link";
import Image from "next/image";

const cols = [
    {
        title: "Collections",
        links: [
            { href: "/products", label: "All collections" },
            { href: "/products?look=Marble", label: "Marble look" },
            { href: "/products?look=Stone", label: "Stone look" },
            { href: "/products?look=Wood", label: "Wood look" },
            { href: "/products?look=Concrete", label: "Concrete look" },
            { href: "/products?usage=Outdoor", label: "Indoor & outdoor" },
        ],
    },
    {
        title: "Studio",
        links: [
            { href: "/book", label: "Book a consultation" },
            { href: "/catalogs", label: "Tile books 2026" },
            { href: "/contact", label: "Contact" },
            { href: "/login", label: "Trade portal" },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="bg-charcoal text-white/70">
            {/* Booking band */}
            <div className="border-b border-white/10">
                <div className="mx-auto max-w-[1400px] px-5 sm:px-8 py-16 sm:py-20 grid lg:grid-cols-[1.4fr_1fr] gap-10 items-end">
                    <div>
                        <p className="eyebrow !text-gold-light mb-5">Scan to book · Agenda tu cita</p>
                        <h2 className="font-display text-white text-4xl sm:text-6xl leading-[1.02] font-medium">
                            See the real pieces <em className="text-gold-light font-normal">before you decide.</em>
                        </h2>
                    </div>
                    <div className="flex flex-col sm:flex-row lg:justify-end gap-3">
                        <Link href="/book" className="btn-gold">Book a consultation</Link>
                        <a href="tel:+17867814383" className="btn-outline-light">(786) 781-4383</a>
                    </div>
                </div>
            </div>

            <div className="mx-auto max-w-[1400px] px-5 sm:px-8 py-16 grid grid-cols-2 lg:grid-cols-[1.6fr_1fr_1fr_1.2fr] gap-10">
                <div className="col-span-2 lg:col-span-1">
                    <Link href="/" className="flex items-center gap-3 text-white">
                        <span className="relative block h-12 w-[65px]"><Image src="/brand/castile-mark-light.webp" alt="" fill sizes="65px" className="object-contain" /></span>
                        <span className="font-caps text-2xl tracking-[0.18em] font-semibold">CASTILE</span>
                    </Link>
                    <p className="mt-6 max-w-sm text-sm leading-relaxed text-white/60">
                        Porcelain tile for indoor &amp; outdoor living, keystone and coral stone.
                        Authorized collections from Roca Tile USA, presented with the manufacturer&apos;s own photography.
                    </p>
                    <p className="mt-6 font-caps text-[10px] tracking-[0.36em] text-gold-light">Porcelain Tile · Keystone · Coral Stone</p>
                </div>

                {cols.map(c => (
                    <div key={c.title}>
                        <h3 className="font-caps text-[11px] tracking-[0.3em] text-white mb-5">{c.title}</h3>
                        <ul className="space-y-3 text-sm">
                            {c.links.map(l => (
                                <li key={l.href}><Link href={l.href} className="hover:text-gold-light transition-colors">{l.label}</Link></li>
                            ))}
                        </ul>
                    </div>
                ))}

                <div className="col-span-2 lg:col-span-1">
                    <h3 className="font-caps text-[11px] tracking-[0.3em] text-white mb-5">Adrian Castilla</h3>
                    <p className="text-xs uppercase tracking-[0.2em] text-gold-light mb-4">Flooring Sales Expert</p>
                    <ul className="space-y-3 text-sm">
                        <li><a href="tel:+17867814383" className="hover:text-gold-light transition-colors">(786) 781-4383</a></li>
                        <li><a href="mailto:adrian@castileusa.com" className="hover:text-gold-light transition-colors">adrian@castileusa.com</a></li>
                        <li className="text-white/50">Monday – Friday · By appointment</li>
                    </ul>
                </div>
            </div>

            <div className="border-t border-white/10">
                <div className="mx-auto max-w-[1400px] px-5 sm:px-8 py-7 flex flex-col sm:flex-row gap-3 justify-between text-xs text-white/40">
                    <p>&copy; {new Date().getFullYear()} Castile Architectural Surfaces. All rights reserved.</p>
                    <p>Product photography courtesy of Roca Tile USA.</p>
                </div>
            </div>
        </footer>
    );
}
