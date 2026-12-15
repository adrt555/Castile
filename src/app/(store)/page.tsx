import Image from "next/image";
import Link from "next/link";
import { allProducts, getProduct, type Product } from "../data/products";
import CollectionCard from "../components/CollectionCard";
import RoomPicker, { type RoomChoice } from "../components/RoomPicker";

// Room photo + the tile installed in it. `slide` and `color` were matched by Roca's own file names;
// check the source photo name before changing any of these.
const ROOMS = [
    { slug: "calacatta-oro", slide: 3, color: "Marble Calacatta Oro Up", label: "", sku: /24X48/, size: '24" × 48"', ratio: 2 },
    { slug: "riviere", slide: 0, color: "Gris", label: "Gris", sku: /GRIS 24X48/, size: '24" × 48"', ratio: 2 },
    { slug: "boheme", slide: 0, color: "Natural", label: "Natural", sku: /8X35/, size: '8" × 35"', ratio: 4.4 },
    { slug: "serena", slide: 0, color: "Bone Veincut", label: "Bone Veincut", sku: /48X48/, size: '48" × 48"', ratio: 2 },
    { slug: "zellige", slide: 0, color: "Emerald Green", label: "Emerald Green", sku: /2\.5X16/, size: '2.5" × 16"', ratio: 1.9 },
];

const LOOKS = [
    { look: "Marble", slug: "calacata-gold" },
    { look: "Stone", slug: "stone-basel" },
    { look: "Wood", slug: "everglade" },
    { look: "Concrete", slug: "abaco", slide: 1 },
    { look: "Decorative", slug: "zellige", slide: 2 },
];

const FEATURED = ["statuary", "stone-basel", "onice-supreme", "unique-ground"];

const FACTS = [
    ["The tile photo is the real tile", "Every color is shown with Roca's own photograph of that piece, next to rooms where the collection is installed."],
    ["Prices are on the page", "You see the price per square foot and per box for almost every collection. The few we quote by hand say so."],
    ["The box count is done for you", "Enter your square footage and the page adds 10% for cuts and rounds up to full boxes."],
    ["Freight is quoted before you pay", "Outside Florida, we send the freight cost first. In Florida, choose pickup or local delivery."],
];

const VISIT = [
    ["Tell us about the space", "Choose a time and say what you are working on. Meet in person, at your project, by video or by phone."],
    ["Compare the real pieces", "Look at color, texture and size side by side, in real light."],
    ["Get a clear quote", "Material, tax and delivery in writing, so you can decide without pressure."],
];

export default function Home() {
    const rooms: RoomChoice[] = ROOMS.flatMap(r => {
        const p = getProduct(r.slug);
        const tile = p?.variations.find(v => v.color === r.color)?.image;
        if (!p || !tile) return [];
        const v = p.variants.find(x => x.color === r.color && r.sku.test(x.name.toUpperCase()));
        return [{ slug: p.id, name: p.name, color: r.label, size: r.size, price: v?.pricePerSqft?.toFixed(2) ?? null, room: p.slides[r.slide] || p.image, tile, ratio: r.ratio }];
    });
    const featured = FEATURED.map(getProduct).filter((p): p is Product => !!p);
    const countOf = (look: string) => allProducts.filter(p => p.look === look).length;
    const outdoor = getProduct("abaco");

    return (
        <div className="bg-white">
            {/* Hero: the room and the piece */}
            <section className="pt-[76px] sm:pt-[88px]">
                <div className="lg:grid lg:grid-cols-[5fr_7fr]">
                    <div className="px-5 sm:px-8 lg:pl-[max(2rem,calc((100vw-1440px)/2+2rem))] lg:pr-28 pt-10 pb-10 lg:pt-[clamp(3rem,10vh,6.5rem)]">
                        <h1 className="font-display text-ink text-[42px] sm:text-[56px] xl:text-[66px] leading-[1.04]">See the real tile before you buy it.</h1>
                        <p className="mt-6 text-[18px] sm:text-[19px] leading-relaxed text-stone max-w-[42ch]">
                            Compare {allProducts.length} Roca Tile USA collections online, then hold the pieces you like with a flooring expert in South Florida.
                        </p>
                        <div className="mt-8 flex flex-wrap gap-3">
                            <Link href="/products" className="btn-ink">Browse collections</Link>
                            <Link href="/book" className="btn-outline">Book a visit</Link>
                        </div>
                    </div>
                    <RoomPicker rooms={rooms} />
                </div>
            </section>

            {/* Looks */}
            <section className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-24 sm:pt-32">
                <h2 className="font-display text-[34px] sm:text-[46px] leading-tight text-ink">Start with the look you want</h2>
                <div className="mt-9 grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 lg:grid-rows-2 lg:h-[660px]">
                    {LOOKS.map((l, i) => {
                        const p = getProduct(l.slug);
                        if (!p) return null;
                        return (
                            <Link key={l.look} href={`/products?look=${l.look}`}
                                className={`group relative overflow-hidden bg-sand ${i === 0 ? "col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto" : "aspect-square lg:aspect-auto"}`}>
                                <Image src={p.slides[l.slide ?? 0] || p.image} alt={`Room with ${l.look.toLowerCase()}-look tile`} fill sizes={i === 0 ? "(min-width:1024px) 50vw, 100vw" : "(min-width:1024px) 25vw, 50vw"} className="object-cover" />
                                <span className="absolute left-0 bottom-0 bg-white pl-4 pr-5 py-3 text-ink">
                                    <span className={`block font-display leading-tight group-hover:underline decoration-1 underline-offset-4 ${i === 0 ? "text-[28px]" : "text-[20px] sm:text-[22px]"}`}>{l.look}</span>
                                    <span className={`text-[14px] text-stone ${i === 0 ? "block" : "hidden sm:block"}`}>{countOf(l.look)} collections</span>
                                </span>
                            </Link>
                        );
                    })}
                </div>
            </section>

            {/* What you know before paying */}
            <section className="mx-auto max-w-[1440px] px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-[5fr_7fr] gap-10 lg:gap-16">
                <h2 className="font-display text-[34px] sm:text-[46px] leading-[1.12] text-ink lg:max-w-[12ch]">No surprises between the page and the pallet</h2>
                <dl className="grid sm:grid-cols-2 gap-x-12 gap-y-10">
                    {FACTS.map(([t, d]) => (
                        <div key={t}>
                            <dt className="text-[19px] font-semibold text-ink">{t}</dt>
                            <dd className="mt-2 text-[17px] leading-relaxed text-stone">{d}</dd>
                        </div>
                    ))}
                </dl>
            </section>

            {/* Featured */}
            <section className="bg-paper py-24 sm:py-28">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3">
                        <h2 className="font-display text-[34px] sm:text-[46px] leading-tight text-ink">Four collections worth a close look</h2>
                        <Link href="/products" className="text-[16px] font-semibold text-ink link-line">See all {allProducts.length}</Link>
                    </div>
                    <div className="mt-10 grid sm:grid-cols-2 gap-x-6 gap-y-14">
                        {featured.map(p => <CollectionCard key={p.id} p={p} ratio="aspect-[3/2]" sizes="(min-width:640px) 50vw, 100vw" />)}
                    </div>
                </div>
            </section>

            {/* Outdoor */}
            {outdoor && (
                <section className="grid lg:grid-cols-[7fr_5fr] items-stretch">
                    <div className="relative aspect-[4/3] lg:aspect-auto lg:min-h-[620px] bg-sand">
                        <Image src={outdoor.slides[0] || outdoor.image} alt="Abaco In&Out Arena running from a living room to the terrace outside" fill sizes="(min-width:1024px) 58vw, 100vw" className="object-cover" />
                    </div>
                    <div className="px-5 sm:px-8 lg:px-16 py-16 flex flex-col justify-center">
                        <h2 className="font-display text-[34px] sm:text-[46px] leading-[1.12] text-ink">One floor, inside and out</h2>
                        <p className="mt-5 text-[18px] leading-relaxed text-stone max-w-[46ch]">
                            This is Abaco Arena on both sides of the glass. Outdoor porcelain comes in textured finishes and 20 mm pavers for patios and pool decks. We help you pick the right one for wet areas.
                        </p>
                        <div className="mt-8"><Link href="/products?usage=Outdoor" className="btn-ink">See outdoor collections</Link></div>
                    </div>
                </section>
            )}

            {/* Keystone */}
            <section id="keystone" className="scroll-mt-[88px] mx-auto max-w-[1440px] px-5 sm:px-8 py-24 sm:py-32 grid lg:grid-cols-[7fr_5fr] gap-8 lg:gap-16 lg:items-end">
                <h2 className="font-display text-[42px] sm:text-[66px] leading-[1.04] text-ink">Keystone and coral stone</h2>
                <div>
                    <p className="text-[18px] leading-relaxed text-stone max-w-[52ch]">
                        Natural stone with visible shells and fossils, used in South Florida for pool decks, coping, patios, walls and façades. No two pieces match, so we don&apos;t sell it from a photo. Tell us the area and we&apos;ll show you the stone in person.
                    </p>
                    <div className="mt-7"><Link href="/book" className="btn-ink">Book a visit to see it</Link></div>
                </div>
            </section>

            {/* Visit: a real sequence */}
            <section className="bg-paper py-24 sm:py-28">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8">
                    <h2 className="font-display text-[34px] sm:text-[46px] leading-tight text-ink">What happens when you book</h2>
                    <ol className="mt-10 grid md:grid-cols-3 gap-x-12 gap-y-10">
                        {VISIT.map(([t, d], i) => (
                            <li key={t}>
                                <p className="text-[19px] font-semibold text-ink">{i + 1}. {t}</p>
                                <p className="mt-2 text-[17px] leading-relaxed text-stone max-w-[44ch]">{d}</p>
                            </li>
                        ))}
                    </ol>
                </div>
            </section>
        </div>
    );
}
