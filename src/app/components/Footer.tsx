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
            { href: "/products?usage=Outdoor", label: "Outdoor" },
        ],
    },
    {
        title: "Castile",
        links: [
            { href: "/book", label: "Book a visit" },
            { href: "/#keystone", label: "Keystone and coral stone" },
            { href: "/catalogs", label: "Catalogs" },
            { href: "/contact", label: "Contact" },
            { href: "/login", label: "Staff login" },
        ],
    },
];

export default function Footer() {
    return (
        <footer className="on-dark bg-ink text-white/80">
            <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-16 sm:pt-24 pb-16 grid lg:grid-cols-[7fr_5fr] gap-10 lg:gap-16 items-end">
                <div>
                    <h2 className="font-display text-white text-[36px] sm:text-[54px] leading-[1.08]">Talk to Adrian before you order.</h2>
                    <p className="mt-5 max-w-[54ch] text-[18px] leading-relaxed">
                        Adrian Castilla is your flooring sales expert from the first question to the final quote.
                        Call, text or write, Monday to Friday, 9 AM to 4 PM.
                    </p>
                </div>
                <div className="lg:justify-self-end">
                    <a href="tel:+17867814383" className="block font-display text-white text-[34px] sm:text-[44px] leading-none hover:underline decoration-1 underline-offset-8">(786) 781-4383</a>
                    <a href="mailto:adrian@castileusa.com" className="mt-4 inline-block text-[18px] text-white link-line">adrian@castileusa.com</a>
                    <div className="mt-7"><Link href="/book" className="btn-light">Book a visit</Link></div>
                </div>
            </div>

            <div className="border-t border-white/15">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-14 grid grid-cols-2 lg:grid-cols-[7fr_2.5fr_2.5fr] gap-10 lg:gap-16">
                    <div className="col-span-2 lg:col-span-1">
                        <Link href="/" className="inline-flex items-center gap-3 text-white" aria-label="Castile home">
                            <span className="relative block h-[58px] w-[78px]"><Image src="/brand/castile-mark-light.webp" alt="" fill sizes="78px" className="object-contain" /></span>
                            <span className="font-caps text-2xl tracking-[0.08em] font-semibold">CASTILE</span>
                        </Link>
                        <p className="mt-5 max-w-[46ch] text-[16px] leading-relaxed">
                            Porcelain tile, keystone and coral stone for homes and businesses in South Florida.
                        </p>
                    </div>
                    {cols.map(c => (
                        <div key={c.title}>
                            <h3 className="text-[16px] font-semibold text-white mb-4">{c.title}</h3>
                            <ul className="space-y-3 text-[16px]">
                                {c.links.map(l => (
                                    <li key={l.href}><Link href={l.href} className="hover:text-white hover:underline underline-offset-4">{l.label}</Link></li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8 pb-10 flex flex-col sm:flex-row gap-2 justify-between text-[14px] text-white/65">
                    <p>&copy; {new Date().getFullYear()} Castile Architectural Surfaces</p>
                    <p>Tile and room photography by Roca Tile USA</p>
                </div>
            </div>
        </footer>
    );
}
