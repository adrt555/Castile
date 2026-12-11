import Image from "next/image";
import Link from "next/link";
import { allProducts, getProduct, type Product } from "../data/products";

const pick = (slug: string) => getProduct(slug);
const slide = (slug: string, i = 0) => {
    const p = pick(slug);
    return p ? (p.slides[i] || p.image) : "";
};

const LOOKS = [
    { look: "Marble", slug: "calacata-gold", line: "Calacatta, Statuary, Onyx" },
    { look: "Stone", slug: "stone-basel", line: "Limestone, basalt, travertine" },
    { look: "Wood", slug: "boheme", line: "Oak, walnut, pine planks" },
    { look: "Concrete", slug: "abaco", line: "Architectural, honed, calm" },
    { look: "Decorative", slug: "zellige", line: "Zellige, mosaics, color" },
];

const FEATURED = ["calacatta-oro", "riviere", "serena", "statuary", "boheme", "stone-basel", "onice-supreme", "zellige"];

export default function Home() {
    const featured = FEATURED.map(pick).filter((p): p is Product => !!p);
    const colorCount = allProducts.reduce((a, p) => a + p.colors.length, 0);

    return (
        <div className="bg-ivory">
            {/* ===== HERO ===== */}
            <section className="relative h-[100svh] min-h-[640px] w-full overflow-hidden bg-charcoal">
                <Image src={slide("riviere")} alt="Riviere porcelain by Roca in a living room" fill priority sizes="100vw" className="object-cover animate-kenburns" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/10" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent" />
                <div className="relative z-10 mx-auto flex h-full max-w-[1400px] flex-col justify-end px-5 sm:px-8 pb-20 sm:pb-28">
                    <div className="max-w-2xl text-white animate-fade-in">
                        <p className="eyebrow !text-gold-light mb-6 [text-shadow:0_1px_8px_rgba(0,0,0,.6)]">Porcelain Tile · Indoor &amp; Outdoor</p>
                        <h1 className="font-display text-[52px] sm:text-[88px] leading-[0.95] font-medium">
                            Surfaces that <em className="font-normal text-gold-light">outlast</em> the moment.
                        </h1>
                        <p className="mt-7 max-w-lg text-[17px] leading-relaxed text-white/80">
                            Roca porcelain tile, keystone and coral stone — chosen in person, with the real piece in your hands.
                        </p>
                        <div className="mt-10 flex flex-col sm:flex-row gap-3">
                            <Link href="/products" className="btn-gold">Explore collections</Link>
                            <Link href="/book" className="btn-outline-light">Book a consultation</Link>
                        </div>
                    </div>
                </div>
                <div className="absolute bottom-6 right-6 sm:right-8 z-10 font-caps text-[10px] tracking-[0.3em] text-white/60 hidden sm:block">Riviere · Roca Tile</div>
            </section>

            {/* ===== PROMISE ===== */}
            <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-[1fr_1.1fr] gap-14 lg:gap-24 items-center">
                <div>
                    <p className="eyebrow mb-6">The Castile standard</p>
                    <h2 className="font-display text-[40px] sm:text-6xl leading-[1.02] text-ink">
                        What you see is <em className="text-gold">exactly</em> what is installed.
                    </h2>
                </div>
                <div className="space-y-6 text-[17px] leading-relaxed text-stone">
                    <p>
                        Every color in our catalog is shown with the manufacturer&apos;s own photograph of that exact piece —
                        never a rendering, never a stand-in. Choose with confidence, then see it in person before you commit.
                    </p>
                    <dl className="grid grid-cols-3 border-t border-line pt-8">
                        {[
                            [String(allProducts.length), "Collections"],
                            [`${colorCount}+`, "Colors & finishes"],
                            ["1 hr", "Private consult"],
                        ].map(([n, l]) => (
                            <div key={l}>
                                <dt className="font-display text-4xl sm:text-5xl text-ink">{n}</dt>
                                <dd className="mt-2 font-caps text-[10px] tracking-[0.26em] text-gold">{l}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            </section>

            {/* ===== SHOP BY LOOK ===== */}
            <section className="bg-paper border-y border-line py-24 sm:py-28">
                <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
                    <div className="flex items-end justify-between gap-6 mb-12">
                        <div>
                            <p className="eyebrow mb-4">Shop by look</p>
                            <h2 className="font-display text-4xl sm:text-5xl text-ink">Begin with a feeling.</h2>
                        </div>
                        <Link href="/products" className="hidden sm:inline font-caps text-[11px] tracking-[0.24em] text-ink link-line pb-1">All collections</Link>
                    </div>
                    <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 sm:gap-4">
                        {LOOKS.map((l, i) => (
                            <Link key={l.look} href={`/products?look=${l.look}`}
                                className={`group relative overflow-hidden bg-sand ${i === 0 ? "col-span-2 lg:col-span-1" : ""} aspect-[4/5] lg:aspect-[3/4.4]`}>
                                <Image src={slide(l.slug)} alt={`${l.look} look porcelain`} fill sizes="(min-width:1024px) 20vw, 50vw" className="object-cover transition-transform duration-[1.4s] group-hover:scale-105" />
                                <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
                                <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                                    <h3 className="font-display text-3xl sm:text-[34px]">{l.look}</h3>
                                    <p className="mt-1 text-[13px] text-white/75">{l.line}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>
            </section>

            {/* ===== FEATURED ===== */}
            <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-24 sm:py-32">
                <div className="text-center max-w-2xl mx-auto mb-16">
                    <p className="eyebrow mb-4">Featured collections</p>
                    <h2 className="font-display text-4xl sm:text-6xl text-ink">Chosen for Florida light.</h2>
                    <div className="gold-rule mx-auto mt-8" />
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-x-6 gap-y-14">
                    {featured.map(p => <FeaturedCard key={p.id} p={p} />)}
                </div>
                <div className="mt-16 text-center">
                    <Link href="/products" className="btn-outline">View all {allProducts.length} collections</Link>
                </div>
            </section>

            {/* ===== INDOOR & OUTDOOR ===== */}
            <section className="bg-charcoal text-white">
                <div className="grid lg:grid-cols-2">
                    <div className="relative min-h-[420px] lg:min-h-[640px]">
                        <Image src={slide("travertino")} alt="Travertino porcelain outdoors" fill sizes="(min-width:1024px) 50vw, 100vw" className="object-cover" />
                    </div>
                    <div className="flex items-center px-6 sm:px-14 lg:px-20 py-20">
                        <div className="max-w-lg">
                            <p className="eyebrow !text-gold-light mb-6">Indoor &amp; Outdoor</p>
                            <h2 className="font-display text-4xl sm:text-[56px] leading-[1.02]">One floor, from the living room to the pool.</h2>
                            <p className="mt-7 text-white/70 text-[17px] leading-relaxed">
                                Matching interior and exterior finishes, slip-resistant textures and 20&nbsp;mm pavers built for patios,
                                pool decks and driveways under the Florida sun.
                            </p>
                            <div className="mt-10 flex flex-wrap gap-3">
                                <Link href="/products?usage=Outdoor" className="btn-gold">Outdoor collections</Link>
                                <Link href="/products/pavers-styles" className="btn-outline-light">20 mm pavers</Link>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* ===== KEYSTONE & CORAL STONE ===== */}
            <section className="bg-sand">
                <div className="mx-auto max-w-[1400px] px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-[1.1fr_1fr] gap-14 items-center">
                    <div>
                        <p className="eyebrow mb-6">Natural stone</p>
                        <h2 className="font-display text-5xl sm:text-7xl text-ink leading-[0.98]">
                            Keystone <span className="text-gold">·</span> Coral Stone
                        </h2>
                        <p className="mt-8 max-w-xl text-[17px] leading-relaxed text-stone">
                            The native stone of South Florida — fossil-rich, cool underfoot and timeless around pools, terraces and façades.
                            Every block is different, so we show it in person: book a visit to compare samples, finishes and edge profiles.
                        </p>
                    </div>
                    <div className="bg-ivory border border-line p-8 sm:p-12">
                        <ul className="space-y-5">
                            {[
                                ["Pool decks & coping", "Natural, slip-resistant surface that stays cool"],
                                ["Walls & façades", "Split-face, honed or tumbled profiles"],
                                ["Terraces & patios", "Large formats and custom cuts on request"],
                            ].map(([h, d]) => (
                                <li key={h} className="flex gap-5 border-b border-line pb-5 last:border-0 last:pb-0">
                                    <span className="mt-2 h-px w-6 bg-gold shrink-0" />
                                    <div>
                                        <p className="font-display text-2xl text-ink">{h}</p>
                                        <p className="text-sm text-stone mt-1">{d}</p>
                                    </div>
                                </li>
                            ))}
                        </ul>
                        <Link href="/book" className="btn-ink w-full mt-10">See the stone in person</Link>
                    </div>
                </div>
            </section>

            {/* ===== PROCESS ===== */}
            <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-24 sm:py-32">
                <div className="grid lg:grid-cols-[0.8fr_2fr] gap-14">
                    <div>
                        <p className="eyebrow mb-5">How we work</p>
                        <h2 className="font-display text-4xl sm:text-5xl text-ink">Simple, personal, exact.</h2>
                    </div>
                    <ol className="grid sm:grid-cols-3 gap-10">
                        {[
                            ["Consult", "One unhurried hour in the showroom, on site, or by video — your plans, your light, your budget."],
                            ["See the real piece", "Physical samples of your finalists, so color and texture are never a surprise."],
                            ["Quote & delivery", "Exact boxes and square footage, with tax and freight quoted up front, delivered to your project."],
                        ].map(([h, d], i) => (
                            <li key={h} className="border-t border-ink pt-6">
                                <span className="font-display italic text-gold text-3xl">0{i + 1}</span>
                                <h3 className="mt-3 font-display text-[28px] text-ink">{h}</h3>
                                <p className="mt-3 text-[15px] leading-relaxed text-stone">{d}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        </div>
    );
}

function FeaturedCard({ p }: { p: Product }) {
    return (
        <Link href={`/products/${p.id}`} className="group block">
            <div className="relative aspect-[4/5] overflow-hidden bg-sand">
                <Image src={p.image} alt={`${p.name} by Roca`} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition-opacity duration-700 group-hover:opacity-0" />
                <Image src={p.tileImage} alt={`${p.colors[0]} tile`} fill sizes="(min-width:1024px) 25vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover opacity-0 transition-opacity duration-700 group-hover:opacity-100" />
            </div>
            <div className="mt-5 flex items-start justify-between gap-4">
                <div>
                    <h3 className="font-display text-[28px] leading-none text-ink">{p.name}</h3>
                    <p className="mt-2 text-[13px] text-stone">{p.look} look · {p.colors.length} {p.colors.length === 1 ? "color" : "colors"}</p>
                </div>
                <div className="flex -space-x-2 pt-1">
                    {p.variations.slice(0, 4).map(v => (
                        <span key={v.color} className="relative h-7 w-7 rounded-full overflow-hidden ring-2 ring-ivory bg-sand">
                            {v.image && <Image src={v.image} alt={v.color} fill sizes="28px" className="object-cover" />}
                        </span>
                    ))}
                </div>
            </div>
        </Link>
    );
}
