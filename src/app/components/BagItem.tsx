"use client";

import Image from "next/image";
import { useCart, type CartItem } from "../../context/CartContext";
import { colorLabel } from "../data/products";

/** One line of the bag, shared by the side panel and the bag page. */
export default function BagItem({ item, compact }: { item: CartItem; compact?: boolean }) {
    const { updateQuantity, removeItem } = useCart();
    const title = `${item.collection} ${colorLabel(item.color)}`;
    const step = "h-10 w-10 text-[18px] text-ink hover:bg-paper cursor-pointer";
    return (
        <li className="py-6 flex gap-4 sm:gap-5">
            <div className={`relative shrink-0 overflow-hidden bg-paper ${compact ? "h-20 w-20" : "h-24 w-24 sm:h-32 sm:w-32"}`}>
                <Image src={item.image} alt={title} fill sizes="128px" className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex justify-between gap-4">
                    <p className={`font-semibold text-ink ${compact ? "text-[16px]" : "text-[18px]"}`}>{title}</p>
                    <p className="text-[17px] font-semibold text-ink whitespace-nowrap">{(item.boxes * item.pricePerBox).toLocaleString("en-US", { style: "currency", currency: "USD" })}</p>
                </div>
                <p className="mt-1 text-[15px] text-stone">{[item.size, item.finish.toLowerCase()].filter(f => f && f !== "field").join(", ")}</p>
                {!compact && <p className="text-[15px] text-stone">${item.pricePerSqft.toFixed(2)} per sq ft, {+item.sqftPerBox.toFixed(2)} sq ft per box, SKU {item.sku}</p>}
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                    <div className="inline-flex items-center border border-line" role="group" aria-label={`Boxes of ${title}`}>
                        <button type="button" className={step} onClick={() => updateQuantity(item.sku, item.boxes - 1)} aria-label="One box less">−</button>
                        <span className="min-w-[72px] text-center text-[15px] text-ink" aria-live="polite">{item.boxes} {item.boxes === 1 ? "box" : "boxes"}</span>
                        <button type="button" className={step} onClick={() => updateQuantity(item.sku, item.boxes + 1)} aria-label="One box more">+</button>
                    </div>
                    <span className="text-[15px] text-stone">{item.sqft} sq ft</span>
                    <button type="button" onClick={() => removeItem(item.sku)} className="text-[15px] text-stone link-line cursor-pointer">Remove</button>
                </div>
            </div>
        </li>
    );
}
