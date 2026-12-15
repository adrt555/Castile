import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import CollectionCard from "../../components/CollectionCard";
import { allProducts, getProduct, LOOKS, USAGES, type Product } from "../../data/products";

export const metadata: Metadata = {
    title: "Tile collections | Castile",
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

    const title = look ? `${look} look` : usage === "Outdoor" ? "Outdoor tile" : usage ? `${usage} tile` : "All collections";
    const subtitle = look
        ? `Every ${look.toLowerCase()}-look collection from Roca Tile USA, with the real tile colors under each room.`
        : usage === "Outdoor"
            ? "Porcelain made for patios, pool decks and façades, much of it with a matching indoor finish."
            : "Porcelain and ceramic from Roca Tile USA. The small squares under each room are photos of the real tiles.";

    return (
        <div className="bg-white pt-[76px] sm:pt-[88px] pb-28">
            <header className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-12 sm:pt-16 pb-9">
                <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                    <div>
                        <h1 className="font-display text-[42px] sm:text-[60px] leading-[1.04] text-ink">{title}</h1>
                        <p className="mt-4 text-[18px] text-stone max-w-[56ch] leading-relaxed">{subtitle}</p>
                    </div>
                    <form action="/products" className="w-full lg:w-[400px] flex">
                        {look && <input type="hidden" name="look" value={look} />}
                        {usage && <input type="hidden" name="usage" value={usage} />}
                        <input name="search" defaultValue={search} aria-label="Search by collection, color or SKU" placeholder="Collection, color or SKU" className="field !border-r-0" />
                        <button type="submit" className="btn-ink !px-5">Search</button>
                    </form>
                </div>
            </header>

            {/* Filters */}
            <div className="sticky top-[76px] sm:top-[88px] z-30 bg-white border-y border-line">
                <div className="mx-auto max-w-[1440px] px-5 sm:px-8 py-4 flex items-center gap-x-8 gap-y-3 overflow-x-auto whitespace-nowrap">
                    <FilterGroup label="Look">
                        <Chip href={qs({ usage, search })} on={!look}>All</Chip>
                        {LOOKS.map(l => <Chip key={l} href={qs({ look: l, usage, search })} on={look === l}>{l}</Chip>)}
                    </FilterGroup>
                                        <FilterGroup label="Use">
                        {USAGES.map(u => <Chip key={u} href={qs({ look, usage: usage === u ? undefined : u, search })} on={usage === u}>{u}</Chip>)}
                    </FilterGroup>
                    <span className="ml-auto text-[15px] text-stone shrink-0 pl-6" role="status">{list.length} {list.length === 1 ? "collection" : "collections"}</span>
                </div>
            </div>

            {/* Grid */}
            <section className="mx-auto max-w-[1440px] px-5 sm:px-8 pt-12">
                {list.length === 0 ? (
                    <div className="py-28 text-center">
                        <p className="font-display text-[32px] text-ink">No collection matches that search</p>
                        <p className="mt-3 text-stone">Try a color, a look or a SKU, or tell us what you need and we will find it.</p>
                        <div className="mt-8 flex justify-center gap-3">
                            <Link href="/products" className="btn-outline">Clear filters</Link>
                            <Link href="/book" className="btn-ink">Book a visit</Link>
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
            <span className="text-[15px] font-semibold text-ink mr-1.5">{label}</span>
            {children}
        </div>
    );
}

function Chip({ href, on, children }: { href: string; on: boolean; children: React.ReactNode }) {
    return (
        <Link href={href} scroll={false}
            className={`px-4 py-2 text-[15px] border transition-colors ${on ? "bg-ink border-ink text-white" : "border-line text-ink hover:border-ink"}`} aria-current={on ? "true" : undefined}>
            {children}
        </Link>
    );
}
