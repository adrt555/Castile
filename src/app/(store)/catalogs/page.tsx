import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { allProducts, getProduct } from "../../data/products";

export const metadata: Metadata = {
    title: "Catalogs and spec sheets | Castile",
    description: "Download the Roca Tile Book 2026 and the manufacturer's own sheet for each collection: sizes, finishes and technical data.",
};

const DUNE = [
    { title: "Dune general catalog 2026", note: "Decorative ceramics and mosaics from Spain. PDF, 47 MB", url: "https://website-duneceramics.s3.eu-central-1.amazonaws.com/Dune/public/catalogo-general-dune-2026-1768480392gLl8K.pdf" },
    { title: "Dune program for the US, 2026", note: "The Dune range offered in the United States. PDF, 31 MB", url: "https://rocatileusa.com/uploads/catalogs/19/2026%20DUNE%20program%20JAN.pdf" },
];

export default function CatalogsPage() {
    const cover = getProduct("calacatta-oro")?.slides[0];
    const withPdf = allProducts.filter(p => p.pdfs.length > 0);

    return (
        <div className="bg-white pt-[76px] sm:pt-[88px] pb-28">
            <header className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-12 sm:pt-16 pb-10">
                <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.04] text-ink">Catalogs and spec sheets</h1>
                <p className="mt-4 text-[18px] leading-relaxed text-stone max-w-[60ch]">
                    These are the manufacturers&apos; own documents, so the sizes and technical data come straight from the source.
                </p>
            </header>

            <section className="mx-auto max-w-[1440px] sm:px-8 grid lg:grid-cols-[7fr_5fr]">
                <div className="relative aspect-[3/2] lg:aspect-auto lg:min-h-[440px] bg-sand">
                    {cover && <Image src={cover} alt="Room with Calacatta Oro tile by Roca" fill priority sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />}
                </div>
                <div className="bg-paper px-5 py-9 sm:p-12 flex flex-col justify-center">
                    <h2 className="font-display text-[34px] leading-tight text-ink">Roca Tile Book 2026</h2>
                    <p className="mt-3 text-[17px] leading-relaxed text-stone">The Roca range in one book. It is a large file and may take a minute to open.</p>
                    <div className="mt-7">
                        <a href="https://rocatileusa.com/uploads/catalogs/18/ROCA%20Tile_Book_2026%20-%20WEB.pdf" target="_blank" rel="noopener noreferrer" className="btn-ink">Open the PDF (78 MB)</a>
                    </div>
                    <ul className="mt-10 space-y-5">
                        {DUNE.map(d => (
                            <li key={d.url}>
                                <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-[17px] font-semibold text-ink link-line">{d.title}</a>
                                <p className="mt-1 text-[15px] text-stone">{d.note}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </section>

            <section className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24">
                <h2 className="font-display text-[34px] sm:text-[46px] leading-tight text-ink">Sheets by collection</h2>
                <ul className="mt-9 columns-1 sm:columns-2 lg:columns-3 gap-12">
                    {withPdf.map(p => (
                        <li key={p.id} className="break-inside-avoid pb-7">
                            <Link href={`/products/${p.id}`} className="text-[18px] font-semibold text-ink hover:underline underline-offset-4">{p.name}</Link>
                            <ul className="mt-1.5 space-y-1.5">
                                {p.pdfs.filter((d, i, a) => a.findIndex(x => x.url === d.url) === i).map(d => (
                                    <li key={d.url}><a href={d.url} target="_blank" rel="noopener noreferrer" className="text-[16px] text-stone link-line hover:text-ink">{d.label.replace(/^Download\s+/i, "")}</a></li>
                                ))}
                            </ul>
                        </li>
                    ))}
                </ul>
            </section>

            <section className="mx-auto max-w-[1440px] sm:px-8 pt-20">
                <div className="bg-paper px-5 py-10 sm:p-12 flex flex-col items-start lg:flex-row lg:items-center justify-between gap-7">
                    <div>
                        <h2 className="font-display text-[30px] sm:text-[36px] leading-tight text-ink">A PDF can&apos;t show you texture</h2>
                        <p className="mt-2 text-[17px] text-stone max-w-[56ch]">Tell us which collections you like and we will have the pieces ready for you.</p>
                    </div>
                    <Link href="/book" className="btn-ink shrink-0">Book a visit</Link>
                </div>
            </section>
        </div>
    );
}
