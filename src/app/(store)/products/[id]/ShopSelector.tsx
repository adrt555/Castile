"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { useCart } from "../../../../context/CartContext";

interface RawVariant {
    id: string;
    sku: string;
    name: string;
    collection: string;
    size: string;
    pricePerSqft?: number;
    sqftPerBox?: number;
    piecesPerBox?: number;
    pricePerBox?: number;
    lbsPerBox?: number;
    category?: string;
    image?: string;
}

interface ParsedVariant extends RawVariant {
    color: string;
    finish: string;
    sizeClean: string;
    piecesPerBox: number;
    pricePerSqft: number;
    sqftPerBox: number;
    pricePerBox: number;
    lbsPerBox: number;
}

function parseColor(name: string, colorsList: string[]): string {
    const upperName = name.toUpperCase();
    for (const color of colorsList) {
        if (upperName.includes(color.toUpperCase())) {
            return color;
        }
    }
    return colorsList[0] || "Standard";
}

function parseFinish(name: string): string {
    const upperName = name.toUpperCase();
    if (upperName.includes(" PO") || upperName.includes("POLISHED")) return "Polished";
    if (upperName.includes(" ABS")) return "ABS";
    if (upperName.includes(" LAP") || upperName.includes("LAPPATO")) return "Lappato";
    return "Matte";
}

function parseSize(sizeStr: string): { label: string; sqft: number } {
    const clean = sizeStr.toUpperCase().replace(/"/g, '').replace(/FIELD/g, '').trim();
    const match = clean.match(/(\d+(?:\.\d+)?)\s*X\s*(\d+(?:\.\d+)?)/);
    if (match) {
        const w = parseFloat(match[1]);
        const h = parseFloat(match[2]);
        const sqft = (w * h) / 144;
        return { label: `${w} x ${h}`, sqft };
    }
    return { label: sizeStr, sqft: 2.0 };
}

function getColorSwatchStyle(colorName: string): { background: string; isLight: boolean; borderColor?: string } {
    const name = colorName.toLowerCase().trim();
    
    // 1. Whites & Marbles
    if (name.includes("white") || name.includes("blanco") || name.includes("bianco") || name.includes("ice") || name.includes("frost") || name.includes("nieve")) {
        return { background: "linear-gradient(135deg, #FFFFFF 0%, #F5F5F2 50%, #E8E8E3 100%)", isLight: true, borderColor: "#D4D4D0" };
    }
    // 2. Arena, Sands & Beiges
    if (name.includes("arena") || name.includes("sand") || name.includes("tan") || name.includes("caliza") || name.includes("biscuit") || name.includes("cream") || name.includes("crema") || name.includes("avorio") || name.includes("almond") || name.includes("beige") || name.includes("ivory") || name.includes("almond")) {
        return { background: "linear-gradient(135deg, #F3E7D7 0%, #E2D1BA 50%, #C9B294 100%)", isLight: true, borderColor: "#BFA98B" };
    }
    // 3. Greys & Concrete
    if (name.includes("gris") || name.includes("gray") || name.includes("grey") || name.includes("ash") || name.includes("silver") || name.includes("pearl") || name.includes("mist") || name.includes("niebla") || name.includes("pewter")) {
        return { background: "linear-gradient(135deg, #D1D3D4 0%, #A8ABB0 50%, #8E9196 100%)", isLight: false, borderColor: "#7D8085" };
    }
    // 4. Graphite & Steel
    if (name.includes("grafito") || name.includes("marengo") || name.includes("acero") || name.includes("steel")) {
        return { background: "linear-gradient(135deg, #575A60 0%, #3B3E44 50%, #2A2C31 100%)", isLight: false, borderColor: "#202226" };
    }
    // 5. Blacks, Anthracite & Basalt
    if (name.includes("antracita") || name.includes("carbon") || name.includes("lava") || name.includes("basalt") || name.includes("black") || name.includes("negro") || name.includes("nero") || name.includes("maurice") || name.includes("port noir")) {
        return { background: "linear-gradient(135deg, #2B2C30 0%, #1A1A1D 50%, #0E0E10 100%)", isLight: false, borderColor: "#050507" };
    }
    // 6. Woods (Fresno, Roble, Walnut, Vison, Taupe)
    if (name.includes("fresno")) return { background: "linear-gradient(135deg, #DECDB5 0%, #C8B093 100%)", isLight: true };
    if (name.includes("roble") || name.includes("oak")) return { background: "linear-gradient(135deg, #A47547 0%, #805025 100%)", isLight: false };
    if (name.includes("vison") || name.includes("taupe")) return { background: "linear-gradient(135deg, #9C8D80 0%, #766658 100%)", isLight: false };
    if (name.includes("walnut") || name.includes("nogales") || name.includes("bourbon") || name.includes("wenge")) return { background: "linear-gradient(135deg, #6B4931 0%, #432816 100%)", isLight: false };
    if (name.includes("maple") || name.includes("natural")) return { background: "linear-gradient(135deg, #DFC096 0%, #C39D6C 100%)", isLight: true };
    // 7. Blues & Waters
    if (name.includes("ocean") || name.includes("deep sea") || name.includes("marino") || name.includes("french blue") || name.includes("azul") || name.includes("blue")) {
        return { background: "linear-gradient(135deg, #2B6291 0%, #153E63 100%)", isLight: false };
    }
    if (name.includes("turquesa") || name.includes("turquoise") || name.includes("aquamarine") || name.includes("aqua") || name.includes("cielo") || name.includes("lago") || name.includes("laguna")) {
        return { background: "linear-gradient(135deg, #59B8BD 0%, #2A888F 100%)", isLight: false };
    }
    if (name.includes("teal") || name.includes("petrol") || name.includes("denim")) {
        return { background: "linear-gradient(135deg, #235F6E 0%, #133E49 100%)", isLight: false };
    }
    // 8. Greens & Botanicals
    if (name.includes("sage") || name.includes("menta") || name.includes("anise") || name.includes("moss") || name.includes("aloe")) {
        return { background: "linear-gradient(135deg, #8EA886 0%, #5E7A56 100%)", isLight: false };
    }
    if (name.includes("emerald") || name.includes("peacock") || name.includes("selva") || name.includes("verde") || name.includes("forest")) {
        return { background: "linear-gradient(135deg, #2A7352 0%, #13442E 100%)", isLight: false };
    }
    // 9. Terracottas & Warm Tones
    if (name.includes("cotto") || name.includes("terracotta") || name.includes("spanish red") || name.includes("burnt") || name.includes("spice") || name.includes("burgundy") || name.includes("wine")) {
        return { background: "linear-gradient(135deg, #C25B36 0%, #8E3517 100%)", isLight: false };
    }
    if (name.includes("pink") || name.includes("rose") || name.includes("lavender")) {
        return { background: "linear-gradient(135deg, #DDA1AB 0%, #B87380 100%)", isLight: true };
    }
    if (name.includes("gold") || name.includes("amber")) {
        return { background: "linear-gradient(135deg, #E2BD6D 0%, #B68B39 100%)", isLight: true };
    }
    // Default stone neutral
    return { background: "linear-gradient(135deg, #C8C5BD 0%, #A5A29A 100%)", isLight: true };
}

export default function ShopSelector({ variants, product }: { variants: RawVariant[], product: any }) {
    const { addItem, setIsCartOpen } = useCart();

    // 1. Process variants with official price book box sizes & prices
    const parsedVariants: ParsedVariant[] = variants.map(v => {
        const color = parseColor(v.name, product.colors || []);
        const finish = parseFinish(v.name);
        const sizeInfo = parseSize(v.size || v.name);
        
        const pricePerSqft = v.pricePerSqft || 4.58;
        const sqftPerBox = v.sqftPerBox || 15.5;
        const piecesPerBox = v.piecesPerBox || Math.max(1, Math.round(sqftPerBox / sizeInfo.sqft));
        const pricePerBox = v.pricePerBox || parseFloat((pricePerSqft * sqftPerBox).toFixed(2));
        const lbsPerBox = v.lbsPerBox || 50;

        return {
            ...v,
            color,
            finish,
            sizeClean: sizeInfo.label,
            piecesPerBox,
            pricePerSqft,
            sqftPerBox,
            pricePerBox,
            lbsPerBox
        };
    });

    // 2. Extract unique options
    const uniqueColors = Array.from(new Set(parsedVariants.map(v => v.color)));
    const uniqueFinishes = Array.from(new Set(parsedVariants.map(v => v.finish)));
    const uniqueSizes = Array.from(new Set(parsedVariants.map(v => v.sizeClean)));

    // 3. Selection state
    const [selectedColor, setSelectedColor] = useState<string>("");
    const [selectedFinish, setSelectedFinish] = useState<string>("");
    const [selectedSize, setSelectedSize] = useState<string>("");

    // Initialize state
    useEffect(() => {
        if (uniqueColors.length > 0) setSelectedColor(uniqueColors[0]);
        if (uniqueFinishes.length > 0) setSelectedFinish(uniqueFinishes[0]);
        if (uniqueSizes.length > 0) setSelectedSize(uniqueSizes[0]);
    }, [variants]);

    // Find active variant
    let activeVariant = parsedVariants.find(v => 
        v.color === selectedColor && 
        v.finish === selectedFinish && 
        v.sizeClean === selectedSize
    );

    // Fallbacks if combination is missing
    if (!activeVariant && selectedColor) {
        activeVariant = parsedVariants.find(v => v.color === selectedColor) || parsedVariants[0];
    }
    if (!activeVariant) {
        activeVariant = parsedVariants[0];
    }

    // Sync selected options if fallback was active
    useEffect(() => {
        if (activeVariant) {
            if (activeVariant.color !== selectedColor) setSelectedColor(activeVariant.color);
            if (activeVariant.finish !== selectedFinish) setSelectedFinish(activeVariant.finish);
            if (activeVariant.sizeClean !== selectedSize) setSelectedSize(activeVariant.sizeClean);
        }
    }, [activeVariant]);

    // 4. Calculator State (Strictly by Full Box / Cajas Cerradas)
    const [sqftInput, setSqftInput] = useState<string>("500");
    const [boxesCount, setBoxesCount] = useState<number>(1);
    const [addContingency, setAddContingency] = useState<boolean>(false);

    const sqftPerBox = activeVariant?.sqftPerBox || 15.5;
    const pricePerSqft = activeVariant?.pricePerSqft || 4.58;
    const pricePerBox = activeVariant?.pricePerBox || parseFloat((pricePerSqft * sqftPerBox).toFixed(2));
    const piecesPerBox = activeVariant?.piecesPerBox || 2;

    // Recalculate boxes whenever SQFT input or contingency changes
    useEffect(() => {
        const sqftNum = parseFloat(sqftInput);
        if (!isNaN(sqftNum) && sqftNum > 0) {
            const multiplier = addContingency ? 1.10 : 1.0;
            const targetSqft = sqftNum * multiplier;
            // Strict full box rule: Math.ceil(targetSqft / sqftPerBox)
            const neededBoxes = Math.max(1, Math.ceil(targetSqft / sqftPerBox));
            setBoxesCount(neededBoxes);
        } else {
            setBoxesCount(1);
        }
    }, [sqftInput, addContingency, sqftPerBox]);

    // Handle manual Boxes change (+ / -)
    const handleBoxesChange = (boxes: number) => {
        const cleanBoxes = Math.max(1, boxes);
        setBoxesCount(cleanBoxes);
        const actualSqft = (cleanBoxes * sqftPerBox) / (addContingency ? 1.10 : 1.0);
        setSqftInput(actualSqft.toFixed(2));
    };

    // Actual deliverable coverage in full boxes
    const totalDeliverableSqft = parseFloat((boxesCount * sqftPerBox).toFixed(2));
    const subtotal = parseFloat((boxesCount * pricePerBox).toFixed(2));

    const handleAddToCart = (directCheckout = false) => {
        if (!activeVariant) return;
        const match = parsedVariants.find(v => v.color === selectedColor);
        const img = match?.image && match.image !== "/products/placeholder.jpg" ? match.image : product.image;

        addItem({
            id: activeVariant.id || `var_${activeVariant.sku}`,
            sku: activeVariant.sku,
            name: activeVariant.name || `${product.name} ${selectedSize}`,
            collection: product.name,
            color: selectedColor,
            finish: selectedFinish,
            size: selectedSize,
            image: img,
            pricePerSqft: pricePerSqft,
            pricePerBox: pricePerBox,
            sqftPerBox: sqftPerBox,
            piecesPerBox: piecesPerBox,
            boxes: boxesCount,
            sqft: totalDeliverableSqft,
            pieces: boxesCount * piecesPerBox,
            lbsPerBox: activeVariant.lbsPerBox || 50,
            brand: product.brand,
        });

        setIsCartOpen(true);
    };

    return (
        <div className="space-y-8 animate-[fadeIn_0.5s_ease-out]">
            {/* Pricing Summary */}
            <div className="pb-6 border-b border-zinc-100 dark:border-white/10">
                <div className="flex items-baseline gap-4">
                    <span className="text-4xl sm:text-5xl font-playfair font-semibold text-zinc-900 dark:text-white">
                        ${pricePerSqft.toFixed(2)}
                    </span>
                    <span className="text-zinc-400 text-sm font-light">/ sqft</span>
                    <span className="text-zinc-600 dark:text-zinc-400 text-lg font-medium ml-2">
                        (${pricePerBox.toFixed(2)} / box)
                    </span>
                </div>
                <p className="text-[10px] text-zinc-400 uppercase tracking-widest mt-2 font-mono">
                    Official List Price • SKU: <span className="font-bold text-zinc-700 dark:text-white">{activeVariant?.sku || "N/A"}</span>
                </p>
            </div>

            {/* Swatch Color Selector */}
            {uniqueColors.length > 0 && (
                <div className="pb-6 border-b border-zinc-100 dark:border-white/10">
                    <div className="flex items-center justify-between mb-4">
                        <h3 className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-bold text-zinc-900 dark:text-white">
                            Color: <span className="text-[#C5A880] font-bold ml-1">{selectedColor}</span>
                        </h3>
                        <span className="text-[10px] text-zinc-400 font-mono">
                            {uniqueColors.length} {uniqueColors.length === 1 ? "Option" : "Colorways"}
                        </span>
                    </div>
                    <div className="flex flex-wrap gap-3.5">
                        {uniqueColors.map(color => {
                            const swatch = getColorSwatchStyle(color);
                            const isSelected = selectedColor === color;
                            
                            return (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setSelectedColor(color)}
                                    className={`group/swatch relative flex flex-col items-center gap-1.5 focus:outline-none cursor-pointer transition-all duration-300`}
                                    title={color}
                                >
                                    <div 
                                        style={{ background: swatch.background }}
                                        className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full transition-all duration-300 shadow-md flex items-center justify-center relative ${
                                            isSelected 
                                                ? "ring-2 ring-[#C5A880] ring-offset-2 ring-offset-white dark:ring-offset-black scale-110 shadow-lg" 
                                                : "hover:scale-105 opacity-90 hover:opacity-100 ring-1 ring-black/10 dark:ring-white/15"
                                        }`}
                                    >
                                        {/* Subtle inner 3D ceramic highlight */}
                                        <div className="absolute inset-0 rounded-full bg-gradient-to-tr from-black/20 via-transparent to-white/30 pointer-events-none" />
                                        
                                        {isSelected && (
                                            <div className={`w-2.5 h-2.5 rounded-full ${swatch.isLight ? "bg-zinc-900" : "bg-white"} shadow-sm animate-pulse`} />
                                        )}
                                    </div>
                                    <span className={`text-[9.5px] uppercase tracking-wider font-semibold max-w-[68px] truncate text-center transition-colors ${
                                        isSelected ? "text-[#C5A880] font-bold" : "text-zinc-500 dark:text-zinc-400 group-hover/swatch:text-zinc-800 dark:group-hover/swatch:text-white"
                                    }`}>
                                        {color}
                                    </span>
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Finishes */}
            {uniqueFinishes.length > 0 && (
                <div className="pb-6 border-b border-zinc-100 dark:border-white/10">
                    <h3 className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-bold text-zinc-900 dark:text-white mb-4">
                        Finish: <span className="text-zinc-500 font-normal">{selectedFinish}</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {uniqueFinishes.map(finish => {
                            const isAvailable = parsedVariants.some(v => v.color === selectedColor && v.finish === finish);
                            return (
                                <button
                                    key={finish}
                                    disabled={!isAvailable}
                                    onClick={() => setSelectedFinish(finish)}
                                    className={`px-5 py-2.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${
                                        !isAvailable 
                                            ? "border-zinc-100 text-zinc-300 dark:border-zinc-900 dark:text-zinc-700 cursor-not-allowed"
                                            : selectedFinish === finish
                                                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-zinc-900 dark:border-white scale-[1.02]"
                                                : "bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white border-zinc-200 dark:border-zinc-800 hover:border-zinc-400"
                                    }`}
                                >
                                    {finish}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Sizes / Formats */}
            {uniqueSizes.length > 0 && (
                <div className="pb-6 border-b border-zinc-100 dark:border-white/10">
                    <h3 className="text-[10px] sm:text-xs uppercase tracking-[0.2em] font-bold text-zinc-900 dark:text-white mb-4">
                        Size: <span className="text-zinc-500 font-normal">{selectedSize}</span>
                    </h3>
                    <div className="flex flex-wrap gap-2">
                        {uniqueSizes.map(size => {
                            const isAvailable = parsedVariants.some(v => 
                                v.color === selectedColor && 
                                v.finish === selectedFinish && 
                                v.sizeClean === size
                            );
                            return (
                                <button
                                    key={size}
                                    disabled={!isAvailable}
                                    onClick={() => setSelectedSize(size)}
                                    className={`px-5 py-2.5 rounded-full text-[10px] sm:text-xs font-bold uppercase tracking-widest transition-all duration-300 border ${
                                        !isAvailable 
                                            ? "border-zinc-100 text-zinc-300 dark:border-zinc-900 dark:text-zinc-700 cursor-not-allowed"
                                            : selectedSize === size
                                                ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900 border-zinc-900 dark:border-white scale-[1.02]"
                                                : "bg-white text-zinc-900 dark:bg-zinc-900 dark:text-white border-zinc-200 dark:border-zinc-800 hover:border-zinc-400"
                                    }`}
                                >
                                    {size}
                                </button>
                            );
                        })}
                    </div>
                </div>
            )}

            {/* Project Calculator Module (Full-Box Selling Engine) */}
            <div className="bg-zinc-50 dark:bg-zinc-900/40 rounded-2xl p-6 border border-zinc-150 dark:border-white/5 space-y-6">
                <div>
                    <div className="flex items-center justify-between">
                        <h4 className="text-[11px] font-bold uppercase tracking-widest text-zinc-400 dark:text-white/40">
                            Project Coverage Calculator
                        </h4>
                        <span className="text-[10px] bg-[#C5A880]/10 text-[#C5A880] px-2 py-0.5 rounded font-mono font-bold">
                            Sold by Full Box
                        </span>
                    </div>
                    <p className="text-xs text-zinc-600 dark:text-zinc-400 mt-1">
                        Enter your required square footage. Orders automatically round to full closed boxes.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* SQFT Input */}
                    <div className="flex flex-col">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
                            Estimated Need (SQFT)
                        </label>
                        <div className="relative">
                            <input
                                type="text"
                                value={sqftInput}
                                onChange={(e) => setSqftInput(e.target.value)}
                                placeholder="500"
                                className="w-full bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-xl py-3 px-4 text-zinc-900 dark:text-white font-bold focus:outline-none focus:ring-2 focus:ring-[#C5A880] font-mono text-base"
                            />
                            <span className="absolute right-4 top-1/2 -translate-y-1/2 text-zinc-400 text-xs font-bold font-mono">
                                SQFT
                            </span>
                        </div>
                    </div>

                    {/* Boxes Counter */}
                    <div className="flex flex-col">
                        <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-2 font-mono">
                            Full Boxes Required
                        </label>
                        <div className="flex items-center bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-white/10 rounded-xl overflow-hidden">
                            <button
                                onClick={() => handleBoxesChange(boxesCount - 1)}
                                className="px-4 py-3 text-zinc-500 hover:text-[#C5A880] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors font-bold text-lg cursor-pointer"
                            >
                                −
                            </button>
                            <input
                                type="number"
                                value={boxesCount}
                                onChange={(e) => handleBoxesChange(parseInt(e.target.value) || 1)}
                                className="w-full bg-transparent text-center font-bold text-zinc-900 dark:text-white focus:outline-none border-none font-mono text-base [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                            />
                            <button
                                onClick={() => handleBoxesChange(boxesCount + 1)}
                                className="px-4 py-3 text-zinc-500 hover:text-[#C5A880] hover:bg-zinc-50 dark:hover:bg-zinc-900 transition-colors font-bold text-lg cursor-pointer"
                            >
                                +
                            </button>
                        </div>
                    </div>
                </div>

                {/* Contingency Toggle */}
                <div className="flex items-center gap-3">
                    <input
                        type="checkbox"
                        id="contingency"
                        checked={addContingency}
                        onChange={(e) => setAddContingency(e.target.checked)}
                        className="w-4 h-4 rounded border-zinc-300 text-[#C5A880] focus:ring-[#C5A880] bg-white dark:bg-zinc-950 cursor-pointer"
                    />
                    <label htmlFor="contingency" className="text-xs text-zinc-600 dark:text-zinc-300 font-medium cursor-pointer">
                        Add 10% for pattern cuts & contingency (Recommended)
                    </label>
                </div>

                {/* Packaging Specs Banner */}
                <div className="bg-white/5 border border-white/5 rounded-xl p-3.5 flex flex-wrap items-center justify-between text-[11px] text-zinc-400 font-mono gap-2">
                    <div>
                        <span className="text-white font-bold">{boxesCount} {boxesCount === 1 ? 'Box' : 'Boxes'}</span>
                        <span className="mx-1.5">•</span>
                        <span className="text-[#C5A880] font-bold">{totalDeliverableSqft} SQFT Total</span>
                    </div>
                    <div>
                        <span>{sqftPerBox} sqft/box</span>
                        <span className="mx-1.5">•</span>
                        <span>{piecesPerBox} pcs/box</span>
                    </div>
                </div>

                {/* Subtotal */}
                <div className="flex justify-between items-center pt-4 border-t border-zinc-150 dark:border-white/5">
                    <span className="text-xs font-bold uppercase tracking-wider text-zinc-900 dark:text-white">
                        Subtotal
                    </span>
                    <span className="text-3xl font-playfair font-bold text-zinc-900 dark:text-white">
                        ${subtotal.toFixed(2)}
                    </span>
                </div>
            </div>

            {/* Clean Luxury Action Buttons */}
            <div className="flex flex-col gap-3 pt-2">
                <div className="flex flex-col sm:flex-row gap-3">
                    {/* Add to Bag Button */}
                    <button 
                        onClick={() => handleAddToCart(false)}
                        className="flex-1 bg-zinc-900 hover:bg-zinc-800 dark:bg-white dark:hover:bg-zinc-100 text-white dark:text-zinc-900 py-4 px-6 text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-xl active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer rounded-xl"
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 2 3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4Z"/><path d="M3 6h18"/><path d="M16 10a4 4 0 0 1-8 0"/></svg>
                        <span>Add to Bag</span>
                    </button>

                    {/* Proceed to Checkout Button */}
                    <button 
                        onClick={() => handleAddToCart(true)}
                        className="flex-1 bg-[#C5A880] hover:bg-[#B8976C] text-zinc-950 py-4 px-6 text-xs font-bold uppercase tracking-[0.2em] transition-all shadow-lg active:scale-[0.98] flex items-center justify-center gap-2 cursor-pointer rounded-xl"
                    >
                        <span>Proceed to Checkout</span>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.5" d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                    </button>
                </div>

                <div className="flex items-center justify-between pt-1">
                    <span className="text-[10px] text-zinc-400 font-mono">
                        Direct delivery or warehouse pickup available
                    </span>
                    <button 
                        onClick={() => alert(`Sample swatch request created for ${product.name} (${selectedColor} - ${selectedFinish}). Our team will reach out to confirm delivery address.`)}
                        className="text-[10px] uppercase font-bold tracking-wider text-zinc-500 hover:text-[#C5A880] transition-colors underline cursor-pointer"
                    >
                        Order Sample Swatch ($15)
                    </button>
                </div>
            </div>
        </div>
    );
}
