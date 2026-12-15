// Public store catalog — built ONLY from rocatileusa.com (see scripts/sync_roca_catalog.js).
// Every color shown in the store carries the exact tile photo Roca publishes for it.
// Never add AI, stock or placeholder images here.
import catalog from "./roca_catalog.json";

export interface TileFace {
    color: string;
    title: string;
    image: string;
    sizes: string[];
    skus: string[];
}

export interface PriceVariant {
    sku: string;
    name: string;
    color: string | null;
    size: string;
    uom?: string;
    pricePerSqft: number | null;
    pricePerBox: number | null;
    sqftPerBox: number | null;
    piecesPerBox: number | null;
    lbsPerBox: number | null;
    image: string | null;
    imageMatch: string;
}

export interface Variation {
    color: string;
    image?: string;
}

export interface Product {
    id: string;
    name: string;
    category: string;
    collectionId: string;
    sizes: string[];
    colors: string[];
    variations: Variation[];
    image: string;          // room scene (hero)
    tileImage: string;      // first real tile face
    description: string;
    brand: "roca-tiles";
    look: string;
    usage: string[];
    finish?: string[];
    slides: string[];
    projects: { image: string; caption: string }[];
    pdfs: { url: string; label: string }[];
    tiles: TileFace[];
    variants: PriceVariant[];   // only price-book variants with an exact real photo
    priceCollections: string[];
    sourceUrl: string;
    dcof: string | null;
    thickness: string | null;
    fromPrice: number | null;
    isNew?: boolean;
}

export interface Collection {
    name: string;
    slug: string;
    count: number;
    image: string;
    description?: string;
    materials?: string[];
    brand: "roca-tiles";
}

type RawCollection = (typeof catalog.collections)[number];

const uniq = <T,>(a: T[]) => Array.from(new Set(a));
export const cleanSize = (s: string) => s.replace(/[″”]/g, '"').replace(/\s+/g, " ").trim();

function toProduct(c: RawCollection): Product {
    // one entry per color (first photo of each color wins)
    const faces: TileFace[] = [];
    for (const t of c.tiles as TileFace[]) {
        if (!faces.some(f => f.color === t.color)) faces.push(t);
    }
    const variants = (c.variants as PriceVariant[]).filter(v => v.imageMatch !== "none" && !!v.image);
    const prices = variants.map(v => v.pricePerSqft).filter((p): p is number => typeof p === "number" && p > 0);
    const material = c.material || "Porcelain & Ceramic";

    return {
        id: c.slug,
        name: c.name,
        category: material,
        collectionId: c.slug,
        sizes: uniq((c.tiles as TileFace[]).flatMap(t => t.sizes.map(cleanSize))).slice(0, 24),
        colors: faces.map(f => f.color),
        variations: faces.map(f => ({ color: f.color, image: f.image })),
        image: c.heroImage,
        tileImage: faces[0]?.image || c.heroImage,
        description: c.description,
        brand: "roca-tiles",
        look: c.look,
        usage: c.usage,
        slides: c.slides,
        projects: c.projects,
        pdfs: c.pdfs,
        tiles: c.tiles as TileFace[],
        variants,
        priceCollections: c.priceCollections,
        sourceUrl: c.url,
        dcof: c.dcof,
        thickness: c.thickness,
        fromPrice: prices.length ? Math.min(...prices) : null,
    };
}

export const allProducts: Product[] = catalog.collections.map(toProduct);

export const categories: Collection[] = allProducts.map(p => ({
    name: p.name,
    slug: p.collectionId,
    count: p.colors.length,
    image: p.image,
    description: p.description,
    materials: [p.category],
    brand: "roca-tiles" as const,
}));

export const collectionsList = categories;
export const rocaCollectionsList = categories.map(c => ({ name: c.name, slug: c.slug, materials: c.materials }));

export const LOOKS = ["Marble", "Stone", "Wood", "Concrete", "Decorative"] as const;
export const USAGES = ["Floor", "Wall", "Outdoor"] as const;

export function getProduct(id: string): Product | undefined {
    const key = decodeURIComponent(id).toLowerCase();
    return allProducts.find(p => p.id === key || p.name.toLowerCase() === key);
}

// Search Index Builder
export interface SearchItem {
    type: "product" | "collection";
    name: string;
    category: string;
    slug: string;
    id: string;
    image: string;
    brand?: string;
    sizes?: string[];
    colors?: string[];
}

export function getSearchIndex(): SearchItem[] {
    const items: SearchItem[] = [];
    allProducts.forEach(p => {
        items.push({
            type: "collection",
            name: p.name,
            category: `${p.look} look · ${p.category}`,
            slug: p.collectionId,
            id: p.id,
            image: p.tileImage,
            brand: p.brand,
            sizes: p.sizes,
            colors: p.colors,
        });
        p.tiles.forEach((t, i) => {
            items.push({
                type: "product",
                name: colorLabel(t.title.replace(/ (PO|UP|BG|ABS)$/, s => s[0] + s[1] + s.slice(2).toLowerCase())),
                category: `${p.name} · ${t.sizes.slice(0, 2).map(cleanSize).join(", ")}`,
                slug: p.collectionId,
                id: `${p.id}--${i}`,
                image: t.image,
                brand: p.brand,
            });
        });
    });
    return items;
}

/** Roca's finish codes written out for customers: "Marble Calacatta Oro Po" -> "Calacatta Oro, polished". */
export function colorLabel(c: string): string {
    const FINISH: Record<string, string> = { Po: "polished", Up: "matte", Bg: "bright", Abs: "anti-slip" };
    const m = c.match(/^(.*) (Po|Up|Bg|Abs)$/);
    return (m ? `${m[1]}, ${FINISH[m[2]]}` : c).replace(/^Marble (?=\S)/, "");
}
