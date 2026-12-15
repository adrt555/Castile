"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { useCart } from "../../context/CartContext";
import BagItem from "./BagItem";

/** Quick look at the bag. Delivery, tax and payment live on /cart only. */
export default function CartDrawer() {
    const { items, isCartOpen, setIsCartOpen, totalBoxes, totalSqft, subtotal } = useCart();
    const closeRef = useRef<HTMLButtonElement>(null);
    const close = () => setIsCartOpen(false);

    useEffect(() => {
        if (!isCartOpen) return;
        closeRef.current?.focus();
        const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setIsCartOpen(false); };
        document.addEventListener("keydown", onKey);
        document.body.style.overflow = "hidden";
        return () => {
            document.removeEventListener("keydown", onKey);
            document.body.style.overflow = "";
        };
    }, [isCartOpen, setIsCartOpen]);

    if (!isCartOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] animate-fade-in" role="dialog" aria-modal="true" aria-label="Your bag">
            <div className="absolute inset-0 bg-ink/60" onClick={close} />
            <div className="absolute inset-y-0 right-0 w-full max-w-[480px] bg-white text-ink flex flex-col">
                <div className="px-5 sm:px-7 h-[76px] sm:h-[88px] shrink-0 border-b border-line flex items-center justify-between">
                    <h2 className="font-display text-[28px]">Your bag</h2>
                    <button ref={closeRef} type="button" onClick={close} className="p-3 -mr-3 cursor-pointer hover:bg-paper" aria-label="Close bag">
                        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                    </button>
                </div>

                {items.length === 0 ? (
                    <div className="px-5 sm:px-7 py-10">
                        <p className="text-[18px] leading-relaxed text-stone">Nothing here yet. Choose a tile, enter your square footage and we work out the boxes for you.</p>
                        <Link href="/products" onClick={close} className="btn-ink mt-7">Browse collections</Link>
                    </div>
                ) : (
                    <>
                        <ul className="flex-1 overflow-y-auto px-5 sm:px-7 divide-y divide-line">
                            {items.map(item => <BagItem key={item.sku} item={item} compact />)}
                        </ul>
                        <div className="px-5 sm:px-7 py-6 bg-paper">
                            <div className="flex justify-between items-baseline gap-4">
                                <span className="text-[16px] text-stone">{totalBoxes} {totalBoxes === 1 ? "box" : "boxes"}, {totalSqft} sq ft</span>
                                <span className="text-[24px] font-semibold">{subtotal.toLocaleString("en-US", { style: "currency", currency: "USD" })}</span>
                            </div>
                            <p className="mt-1 text-[15px] text-stone">Before tax and delivery</p>
                            <Link href="/cart" onClick={close} className="btn-ink w-full mt-5">Review bag and check out</Link>
                            <button type="button" onClick={close} className="w-full mt-4 text-[16px] text-ink link-line cursor-pointer">Keep browsing</button>
                        </div>
                    </>
                )}
            </div>
        </div>
    );
}
