import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { redirect } from "next/navigation";
import { allProducts, getProduct, LOOKS, USAGES, type Product } from "../../data/products";

export const metadata: Metadata = {
    title: "Collections | Castile — Roca porcelain tile",
    description: "Browse every Roca Tile USA collection with the manufacturer's real product photography: marble, stone, wood and concrete looks for indoor and outdoor.",
};

interface FilterParams {
    look?: string;
    usage?: string;
    search?: string;
    category?: string;
}

const qs = (p: Record<string, string | undefined>) => {
    const s = new URLSearchParams();
    Object.entries(p).forEach(([k, v]) => { if (v) s.set(k, v); });
    const str = s.toString();
    return str ? `/products?${str}` : "/products";
};

export default async function ProductsPage({ searchParams }: { searchParams: Promise<FilterParams> }) {
    const { look, usage, search, category } = await searchParams;

    // Legacy links (?category=slug) go straight to the collection page
    if (category) {
        const p = getProduct(category);
        if (p) redirect(`/products/${p.id}`);
    }

    let list: Product[] = allProducts;
    if (look) list = list.filter(p => p.look.toLowerCase() === look.toLowerCase());
    if (usage) list = list.filter(p => p.usage.some(u => u.toLowerCase() === usage.toLowerCase()));
    if (search) {
        const s = search.toLowerCase();
        list = list.filter(p =>
            p.name.toLowerCase().includes(s) ||
            p.category.toLowerCase().includes(s) ||
            p.look.toLowerCase().includes(s) ||
            p.colors.some(c => c.toLowerCase().includes(s)) ||
            p.tiles.some(t => t.skus.some(k => k.toLowerCase() === s))
        );
    }

    const title = look ? `${look} look` : usage === "Outdoor" ? "Indoor & Outdoor" : usage ? `${usage} tile` : "The Collections";
    const subtitle = look
        ? `Every ${look.toLowerCase()}-look collection from Roca Tile USA, photographed by the manufacturer.`
        : usage === "Outdoor"
            ? "Porcelain made for patios, pool decks and façades — with matching interior finishes."
            : "Porcelain and ceramic surfaces from Roca Tile USA. Each color shown is the real piece.";

    return (
        <div className="bg-ivory pt-[76px] sm:pt-[88px] pb-28">
            {/* Header */}
            <header className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-16 sm:pt-24 pb-10">
                <p className="eyebrow mb-5">Roca Tile USA · {allProducts.length} collections</p>
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                    <div className="max-w-3xl">
                        <h1 className="font-display text-[52px] sm:text-[84px] leading-[0.95] text-ink">{title}</h1>
                        <p className="mt-6 text-[17px] text-stone max-w-xl leading-relaxed">{subtitle}</p>
                    </div>
                    <form action="/products" className="w-full lg:w-[360px] flex border-b border-ink">
                        {look && <input type="hidden" name="look" value={look} />}
                        {usage && <input type="hidden" name="usage" value={usage} />}
                        <input name="search" defaultValue={search} placeholder="Search collection, color or SKU"
                            className="flex-1 bg-transparent py-3 text-[15px] text-ink placeholder:text-mist outline-none" />
                        <button type="submit" className="px-2 text-ink hover:text-gold cursor-pointer" aria-label="Search">
                            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round"><circle cx="11" cy="11" r="7.5" /><path d="m20.5 20.5-4.2-4.2" /></svg>
                        </button>
                    </form>
                </div>
            </header>

            {/* Filters */}
            <div className="sticky top-[76px] sm:top-[88px] z-30 bg-ivory/95 backdrop-blur border-y border-line">
                <div className="mx-auto max-w-[1400px] px-5 sm:px-8 py-4 flex items-center gap-x-8 gap-y-3 overflow-x-auto whitespace-nowrap">
                    <FilterGroup label="Look">
                        <Chip href={qs({ usage, search })} on={!look}>All</Chip>
                        {LOOKS.map(l => <Chip key={l} href={qs({ look: l, usage, search })} on={look === l}>{l}</Chip>)}
                    </FilterGroup>
                    <span className="h-5 w-px bg-line shrink-0" />
                    <FilterGroup label="Use">
                        {USAGES.map(u => <Chip key={u} href={qs({ look, usage: usage === u ? undefined : u, search })} on={usage === u}>{u}</Chip>)}
                    </FilterGroup>
                    <span className="ml-auto text-xs text-stone shrink-0 pl-6">{list.length} {list.length === 1 ? "collection" : "collections"}</span>
                </div>
            </div>

            {/* Grid */}
            <section className="mx-auto max-w-[1400px] px-5 sm:px-8 pt-12">
                {list.length === 0 ? (
                    <div className="py-28 text-center">
                        <p className="font-display text-4xl text-ink">Nothing matches that search.</p>
                        <p className="mt-3 text-stone">Try another color or look — or let us help you choose.</p>
                        <div className="mt-8 flex justify-center gap-3">
                            <Link href="/products" className="btn-outline">Clear filters</Link>
                            <Link href="/book" className="btn-ink">Book a consultation</Link>
                        </div>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-16">
                        {list.map((p, i) => <CollectionCard key={p.id} p={p} priority={i < 3} />)}
                    </div>
                )}
            </section>
        </div>
    );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
    return (
        <div className="flex items-center gap-2 shrink-0">
            <span className="font-caps text-[10px] tracking-[0.28em] text-gold mr-2">{label}</span>
            {children}
        </div>
    );
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
    return (
        <Link href={href} scroll={false}
            className={`px-4 py-2 text-[13px] border transition-colors ${on ? "bg-ink border-ink text-white" : "border-line text-ink hover:border-ink"}`}>
            {children}
        </Link>
    );
}

function CollectionCard({ p, priority }: { p: Product; priority?: boolean }) {
    return (
        <Link href={`/products/${p.id}`} className="group block">
            <div className="relative aspect-[5/4] overflow-hidden bg-sand">
                <Image src={p.image} alt={`${p.name} collection room scene`} fill priority={priority}
                    sizes="(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw"
                    className="object-cover transition-transform duration-[1.4s] group-hover:scale-[1.04]" />
                {/* Real tile faces strip */}
                <div className="absolute inset-x-0 bottom-0 p-3 flex gap-1.5 translate-y-full group-hover:translate-y-0 transition-transform duration-500 bg-gradient-to-t from-black/60 to-transparent">
                    {p.variations.slice(0, 6).map(v => (
                        <span key={v.color} className="relative h-12 flex-1 max-w-[64px] overflow-hidden ring-1 ring-white/40">
                            {v.image && <Image src={v.image} alt={v.color} fill sizes="64px" className="object-cover" />}
                        </span>
                    ))}
                </div>
            </div>
            <div className="mt-5 flex items-baseline justify-between gap-4">
                <h2 className="font-display text-[30px] leading-none text-ink group-hover:text-gold transition-colors">{p.name}</h2>
                {p.fromPrice ? (
                    <span className="text-sm text-stone whitespace-nowrap">from <span className="text-ink">${p.fromPrice.toFixed(2)}</span>/sf</span>
                ) : (
                    <span className="text-xs text-stone whitespace-nowrap">Price on request</span>
                )}
            </div>
            <p className="mt-2 text-[13px] text-stone">
                {p.category} · {p.colors.length} {p.colors.length === 1 ? "color" : "colors"}
            </p>
        </Link>
    );
}
