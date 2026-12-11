"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { useCart } from "../../../../context/CartContext";
import type { Product, PriceVariant } from "../../../data/products";

const cleanSize = (s: string) => s.replace(/[″”]/g, '"').replace(/\s+/g, " ").trim();

function finishOf(name: string): string {
    const n = ` ${name.toUpperCase()} `;
    if (/ (SBN|BN|BULLNOSE)/.test(n)) return "Bullnose trim";
    if (/PENCIL|LINER|RAIL|CORNER|TRIM/.test(n)) return "Trim";
    if (/MOSAIC|MOS\./.test(n)) return "Mosaic";
    if (/ PO | POL|POLISHED/.test(n)) return "Polished";
    if (/ LAP|LAPATO|LAPPATO/.test(n)) return "Lappato";
    if (/ ABS /.test(n)) return "Anti-slip";
    if (/ BG |BRIGHT|GLOSS/.test(n)) return "Bright";
    if (/ MG | MT |MATTE| UP /.test(n)) return "Matte";
    return "Field";
}
function sizeOf(v: PriceVariant): string {
    const m = (v.size || v.name).toUpperCase().match(/(\d+(?:[.,]\d+)?(?:\s\d\/\d)?)\s*"?\s*X\s*(\d+(?:[.,]\d+)?)/);
    return m ? `${m[1]}" × ${m[2]}"` : (v.size || "").replace(/FIELD/i, "").trim();
}

export default function ProductClient({ product, related }: { product: Product; related: Product[] }) {
    const { addItem, setIsCartOpen } = useCart();
    const faces = product.variations;

    // price variants grouped by the real tile color they belong to
    const byColor = useMemo(() => {
        const m: Record<string, PriceVariant[]> = {};
        for (const v of product.variants) {
            if (!v.color) continue;
            (m[v.color] ||= []).push(v);
        }
        for (const k of Object.keys(m)) m[k].sort((a, b) => (a.pricePerSqft || 0) - (b.pricePerSqft || 0));
        return m;
    }, [product.variants]);

    const [color, setColor] = useState(faces[0]?.color || "");
    const [variantSku, setVariantSku] = useState<string>("");
    const [view, setView] = useState<{ kind: "tile" } | { kind: "scene"; src: string; caption?: string }>({ kind: "tile" });
    const [sqft, setSqft] = useState("");
    const [overage, setOverage] = useState(true);
    const [zoom, setZoom] = useState(false);

    const face = faces.find(f => f.color === color) || faces[0];
    const tileInfo = product.tiles.filter(t => t.color === color);
    const options = byColor[color] || [];
    const variant = options.find(v => v.sku === variantSku) || options[0];
    const priced = !!(variant && variant.pricePerSqft && variant.sqftPerBox && variant.pricePerBox);

    const mainSrc = view.kind === "tile" ? (variant?.imageMatch === "sku" && variant.image ? variant.image : face?.image) : view.src;
    const scenes = [
        ...product.slides.map(s => ({ src: s, caption: product.name })),
        ...product.projects.map(p => ({ src: p.image, caption: p.caption || product.name })),
    ];

    const sqftNum = parseFloat(sqft);
    const boxes = priced && sqftNum > 0 ? Math.ceil((sqftNum * (overage ? 1.1 : 1)) / variant!.sqftPerBox!) : 0;
    const subtotal = priced ? boxes * variant!.pricePerBox! : 0;

    const chooseColor = (c: string) => {
        setColor(c);
        setVariantSku("");
        setView({ kind: "tile" });
    };

    const addToBag = () => {
        if (!priced || !variant) return;
        const n = Math.max(1, boxes);
        addItem({
            id: `roca_${variant.sku.toLowerCase()}`,
            sku: variant.sku,
            name: variant.name,
            collection: product.name,
            color,
            finish: finishOf(variant.name),
            size: sizeOf(variant),
            image: variant.image || face?.image || product.tileImage,
            pricePerSqft: variant.pricePerSqft!,
            pricePerBox: variant.pricePerBox!,
            sqftPerBox: variant.sqftPerBox!,
            piecesPerBox: variant.piecesPerBox || 1,
            boxes: n,
            sqft: parseFloat((n * variant.sqftPerBox!).toFixed(2)),
            pieces: n * (variant.piecesPerBox || 1),
            lbsPerBox: variant.lbsPerBox || undefined,
            brand: "roca-tiles",
        });
        setIsCartOpen(true);
    };

    const bookHref = `/book?collection=${encodeURIComponent(product.name)}&color=${encodeURIComponent(color)}`;

    return (
        <div className="bg-ivory pt-[76px] sm:pt-[88px]">
            <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
                {/* Breadcrumb */}
                <nav className="py-6 text-[12px] text-stone flex flex-wrap gap-2" aria-label="Breadcrumb">
                    <Link href="/" className="hover:text-gold">Home</Link><span>/</span>
                    <Link href="/products" className="hover:text-gold">Collections</Link><span>/</span>
                    <Link href={`/products?look=${product.look}`} className="hover:text-gold">{product.look} look</Link><span>/</span>
                    <span className="text-ink">{product.name}</span>
                </nav>

                <div className="grid lg:grid-cols-[1.25fr_1fr] gap-10 lg:gap-16 pb-24">
                    {/* ===== Gallery ===== */}
                    <div className="lg:sticky lg:top-[110px] self-start">
                        <button type="button" onClick={() => setZoom(true)} className="relative block w-full aspect-square sm:aspect-[5/4] bg-paper border border-line overflow-hidden cursor-zoom-in group" aria-label="Enlarge image">
                            {mainSrc && (
                                <Image key={mainSrc} src={mainSrc} alt={view.kind === "tile" ? `${product.name} ${color} — real tile` : `${product.name} room scene`}
                                    fill priority sizes="(min-width:1024px) 55vw, 100vw"
                                    className={`${view.kind === "tile" ? "object-contain p-6 sm:p-10" : "object-cover"} animate-fade-in`} />
                            )}
                            <span className="absolute left-4 top-4 bg-ivory/90 border border-line px-3 py-1.5 font-caps text-[9.5px] tracking-[0.24em] text-ink">
                                {view.kind === "tile" ? `${color} · actual piece` : "Room scene"}
                            </span>
                        </button>

                        {/* Thumbs: tile + scenes */}
                        <div className="mt-3 flex gap-2 overflow-x-auto pb-1">
                            <Thumb src={face?.image} active={view.kind === "tile"} onClick={() => setView({ kind: "tile" })} label="Tile" contain />
                            {scenes.slice(0, 14).map(s => (
                                <Thumb key={s.src} src={s.src} active={view.kind === "scene" && view.src === s.src} onClick={() => setView({ kind: "scene", src: s.src, caption: s.caption })} />
                            ))}
                        </div>
                        <p className="mt-3 text-[11px] text-mist">Photography: Roca Tile USA. Natural variation between pieces is normal; see samples in person before ordering.</p>
                    </div>

                    {/* ===== Details ===== */}
                    <div>
                        <p className="eyebrow mb-4">{product.category}</p>
                        <h1 className="font-display text-[56px] sm:text-[72px] leading-[0.92] text-ink">{product.name}</h1>
                        {product.description && <p className="mt-6 text-[16.5px] leading-relaxed text-stone">{product.description}</p>}

                        {/* Colors */}
                        <div className="mt-10">
                            <div className="flex items-baseline justify-between border-b border-line pb-3 mb-4">
                                <h2 className="font-caps text-[11px] tracking-[0.28em] text-ink">Color</h2>
                                <span className="font-display text-xl text-ink">{color}</span>
                            </div>
                            <div className="grid grid-cols-4 sm:grid-cols-5 gap-2.5">
                                {faces.map(f => (
                                    <button key={f.color} type="button" onClick={() => chooseColor(f.color)} aria-pressed={f.color === color} title={f.color}
                                        className={`group text-left cursor-pointer`}>
                                        <span className={`relative block aspect-square overflow-hidden bg-paper border transition-all ${f.color === color ? "border-ink ring-1 ring-ink" : "border-line group-hover:border-gold"}`}>
                                            {f.image && <Image src={f.image} alt={f.color} fill sizes="100px" className="object-cover" />}
                                        </span>
                                        <span className={`mt-1.5 block text-[11.5px] leading-tight truncate ${f.color === color ? "text-ink" : "text-stone"}`}>{f.color}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Format / price */}
                        <div className="mt-10">
                            <div className="border-b border-line pb-3 mb-4">
                                <h2 className="font-caps text-[11px] tracking-[0.28em] text-ink">Format</h2>
                            </div>
                            {options.length > 0 ? (
                                <div className="space-y-2">
                                    {options.map(v => {
                                        const on = v.sku === variant?.sku;
                                        return (
                                            <button key={v.sku} type="button" onClick={() => setVariantSku(v.sku)} aria-pressed={on}
                                                className={`w-full flex items-center justify-between gap-4 px-4 py-3.5 border text-left transition-all cursor-pointer ${on ? "border-ink bg-white" : "border-line bg-paper hover:border-gold"}`}>
                                                <span>
                                                    <span className="block text-[15px] text-ink">{sizeOf(v)} <span className="text-stone">· {finishOf(v.name)}</span></span>
                                                    <span className="block text-[11px] text-mist mt-0.5 tracking-wide">SKU {v.sku}</span>
                                                </span>
                                                <span className="text-right whitespace-nowrap">
                                                    {v.pricePerSqft ? (
                                                        <>
                                                            <span className="block font-display text-2xl text-ink">${v.pricePerSqft.toFixed(2)}<span className="text-sm text-stone font-body">/{v.uom === "PC" ? "pc" : "sf"}</span></span>
                                                            {v.pricePerBox && v.sqftPerBox ? <span className="block text-[11px] text-stone">${v.pricePerBox.toFixed(2)} / box · {v.sqftPerBox} sf</span> : null}
                                                        </>
                                                    ) : <span className="text-xs text-stone">Price on request</span>}
                                                </span>
                                            </button>
                                        );
                                    })}
                                </div>
                            ) : (
                                <div className="bg-paper border border-line p-5">
                                    <ul className="text-[15px] text-ink space-y-1.5">
                                        {Array.from(new Set(tileInfo.flatMap(t => t.sizes.map(cleanSize)))).map(s => <li key={s}>{s}</li>)}
                                    </ul>
                                    <p className="mt-3 text-[13px] text-stone">Pricing for this color is quoted personally. Book a consultation or call us for availability.</p>
                                </div>
                            )}
                        </div>

                        {/* Calculator */}
                        {priced && (
                            <div className="mt-8 bg-white border border-line p-5 sm:p-6">
                                <div className="flex flex-col sm:flex-row sm:items-end gap-4">
                                    <label className="flex-1">
                                        <span className="font-caps text-[10px] tracking-[0.26em] text-gold">Area to cover (sq ft)</span>
                                        <input inputMode="decimal" value={sqft} onChange={e => setSqft(e.target.value.replace(/[^\d.]/g, ""))} placeholder="e.g. 450" className="field mt-2" />
                                    </label>
                                    <label className="inline-flex items-center gap-2 text-sm text-ink pb-3 cursor-pointer">
                                        <input type="checkbox" checked={overage} onChange={e => setOverage(e.target.checked)} className="accent-[var(--color-gold)]" />
                                        Add 10% for cuts
                                    </label>
                                </div>
                                <div className="mt-5 grid grid-cols-3 border-t border-line pt-4 text-center">
                                    <div><p className="font-display text-3xl text-ink">{boxes || "—"}</p><p className="text-[11px] text-stone">boxes</p></div>
                                    <div><p className="font-display text-3xl text-ink">{boxes ? (boxes * variant!.sqftPerBox!).toFixed(1) : "—"}</p><p className="text-[11px] text-stone">sq ft</p></div>
                                    <div><p className="font-display text-3xl text-ink">{boxes ? `$${subtotal.toLocaleString("en-US", { maximumFractionDigits: 0 })}` : "—"}</p><p className="text-[11px] text-stone">before tax</p></div>
                                </div>
                            </div>
                        )}

                        {/* CTAs */}
                        <div className="mt-8 grid sm:grid-cols-2 gap-3">
                            {priced ? (
                                <button type="button" onClick={addToBag} className="btn-ink">Add {boxes > 1 ? `${boxes} boxes` : "to bag"}</button>
                            ) : (
                                <a href="tel:+17867814383" className="btn-ink">Call for pricing</a>
                            )}
                            <Link href={bookHref} className="btn-outline">See it in person</Link>
                        </div>
                        <p className="mt-4 text-[12.5px] text-stone">Free consultation · Delivery across Florida · Nationwide freight quotes</p>

                        {/* Specs */}
                        <dl className="mt-12 border-t border-line">
                            {[
                                ["Material", product.category],
                                ["Look", product.look],
                                ["Use", product.usage.join(" · ")],
                                ["DCOF", product.dcof],
                                ["Thickness", product.thickness],
                                ["SKU (this color)", (tileInfo.flatMap(t => t.skus).join(", ")) || null],
                            ].filter(([, v]) => v).map(([k, v]) => (
                                <div key={k as string} className="grid grid-cols-[140px_1fr] gap-4 py-3.5 border-b border-line text-[14px]">
                                    <dt className="text-stone">{k}</dt>
                                    <dd className="text-ink break-words">{v}</dd>
                                </div>
                            ))}
                        </dl>

                        {product.pdfs.length > 0 && (
                            <div className="mt-8">
                                <h2 className="font-caps text-[11px] tracking-[0.28em] text-ink mb-3">Downloads</h2>
                                <ul className="space-y-2">
                                    {product.pdfs.slice(0, 6).map(d => (
                                        <li key={d.url}>
                                            <a href={d.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-2 text-[14px] text-ink hover:text-gold">
                                                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 4v11m0 0-4-4m4 4 4-4M5 20h14" /></svg>
                                                <span className="link-line">{d.label}</span>
                                            </a>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* ===== Room scenes ===== */}
            {scenes.length > 1 && (
                <section className="bg-paper border-y border-line py-20">
                    <div className="mx-auto max-w-[1400px] px-5 sm:px-8">
                        <p className="eyebrow mb-4">In situ</p>
                        <h2 className="font-display text-4xl sm:text-5xl text-ink mb-10">{product.name}, installed.</h2>
                        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3">
                            {scenes.slice(0, 9).map((s, i) => (
                                <button key={s.src} type="button" onClick={() => { setView({ kind: "scene", src: s.src }); window.scrollTo({ top: 0, behavior: "smooth" }); }}
                                    className={`relative overflow-hidden bg-sand cursor-pointer group ${i === 0 ? "col-span-2 lg:row-span-2 aspect-[4/3] lg:aspect-auto" : "aspect-[4/3]"}`}>
                                    <Image src={s.src} alt={s.caption} fill sizes="(min-width:1024px) 33vw, 50vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                                </button>
                            ))}
                        </div>
                    </div>
                </section>
            )}

            {/* ===== Related ===== */}
            {related.length > 0 && (
                <section className="mx-auto max-w-[1400px] px-5 sm:px-8 py-24">
                    <div className="flex items-end justify-between mb-10">
                        <h2 className="font-display text-4xl text-ink">More {product.look.toLowerCase()} looks</h2>
                        <Link href={`/products?look=${product.look}`} className="font-caps text-[11px] tracking-[0.24em] text-ink link-line pb-1">View all</Link>
                    </div>
                    <div className="grid sm:grid-cols-3 gap-6">
                        {related.map(r => (
                            <Link key={r.id} href={`/products/${r.id}`} className="group">
                                <div className="relative aspect-[5/4] overflow-hidden bg-sand">
                                    <Image src={r.image} alt={r.name} fill sizes="(min-width:640px) 33vw, 100vw" className="object-cover transition-transform duration-[1.2s] group-hover:scale-105" />
                                </div>
                                <h3 className="mt-4 font-display text-[26px] text-ink group-hover:text-gold transition-colors">{r.name}</h3>
                                <p className="text-[13px] text-stone">{r.colors.length} colors · {r.category}</p>
                            </Link>
                        ))}
                    </div>
                </section>
            )}

            {/* Zoom */}
            {zoom && mainSrc && (
                <div className="fixed inset-0 z-[80] bg-black/90 flex items-center justify-center p-4 animate-fade-in" onClick={() => setZoom(false)} role="dialog" aria-modal="true">
                    <div className="relative w-full h-full max-w-6xl">
                        <Image src={mainSrc} alt="" fill sizes="100vw" className="object-contain" />
                    </div>
                    <button className="absolute top-5 right-5 text-white p-3 cursor-pointer" aria-label="Close">
                        <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M6 6l12 12M18 6 6 18" /></svg>
                    </button>
                </div>
            )}
        </div>
    );
}

function Thumb({ src, active, onClick, label, contain }: { src?: string; active: boolean; onClick: () => void; label?: string; contain?: boolean }) {
    if (!src) return null;
    return (
        <button type="button" onClick={onClick} className={`relative shrink-0 h-20 w-24 overflow-hidden bg-paper border cursor-pointer transition-all ${active ? "border-ink ring-1 ring-ink" : "border-line hover:border-gold"}`}>
            <Image src={src} alt="" fill sizes="96px" className={contain ? "object-contain p-1.5" : "object-cover"} />
            {label && <span className="absolute bottom-0 inset-x-0 bg-ivory/90 text-[9px] font-caps tracking-[0.2em] text-ink py-0.5">{label}</span>}
        </button>
    );
}
