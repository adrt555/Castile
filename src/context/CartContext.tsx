"use client";

import React, { createContext, useContext, useState, useEffect } from "react";

export interface CartItem {
    id: string;
    sku: string;
    name: string;
    collection: string;
    color: string;
    finish: string;
    size: string;
    image: string;
    pricePerSqft: number;
    pricePerPiece?: number;
    sqftPerPiece?: number;
    piecesPerBox: number;
    sqftPerBox: number;
    pricePerBox: number;
    boxes: number;
    sqft: number;
    pieces: number;
    lbsPerBox?: number;
    brand?: string;
}

interface CartContextType {
    items: CartItem[];
    isCartOpen: boolean;
    setIsCartOpen: (open: boolean) => void;
    addItem: (item: Omit<CartItem, "sqft" | "pieces"> & { sqft?: number; pieces?: number }) => void;
    removeItem: (sku: string) => void;
    updateQuantity: (sku: string, boxes: number) => void;
    clearCart: () => void;
    totalBoxes: number;
    totalPieces: number;
    totalSqft: number;
    subtotal: number;
    taxRate: number;
    tax: number;
    total: number;
    deliveryType: "florida" | "out_of_state" | "pickup";
    setDeliveryType: (type: "florida" | "out_of_state" | "pickup") => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const TAX_RATE = 0.07; // 7.0% Florida Sales Tax
const STORAGE_KEY = "castile_shopping_bag_v2";

export function CartProvider({ children }: { children: React.ReactNode }) {
    const [items, setItems] = useState<CartItem[]>([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [deliveryType, setDeliveryType] = useState<"florida" | "out_of_state" | "pickup">("florida");
    const [isLoaded, setIsLoaded] = useState(false);

    // 1. Load from localStorage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            if (saved) {
                setItems(JSON.parse(saved));
            }
        } catch (e) {
            console.error("Failed to load cart from localStorage", e);
        } finally {
            setIsLoaded(true);
        }
    }, []);

    // 2. Persist to localStorage
    useEffect(() => {
        if (!isLoaded) return;
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
        } catch (e) {
            console.error("Failed to save cart to localStorage", e);
        }
    }, [items, isLoaded]);

    // Add item by full boxes
    const addItem = (newItem: Omit<CartItem, "sqft" | "pieces"> & { sqft?: number; pieces?: number }) => {
        const boxes = Math.max(1, newItem.boxes || 1);
        const sqftPerBox = newItem.sqftPerBox || 15.0;
        const piecesPerBox = newItem.piecesPerBox || 1;
        const pricePerBox = newItem.pricePerBox || (newItem.pricePerSqft * sqftPerBox);

        const sqft = parseFloat((boxes * sqftPerBox).toFixed(2));
        const pieces = boxes * piecesPerBox;

        const fullItem: CartItem = {
            ...newItem,
            boxes,
            sqftPerBox,
            piecesPerBox,
            pricePerBox,
            sqft,
            pieces,
        };

        setItems((prev) => {
            const existingIndex = prev.findIndex((i) => i.sku === fullItem.sku);
            if (existingIndex > -1) {
                const updated = [...prev];
                const existing = updated[existingIndex];
                const newBoxes = existing.boxes + fullItem.boxes;
                const newSqft = parseFloat((newBoxes * existing.sqftPerBox).toFixed(2));
                const newPieces = newBoxes * existing.piecesPerBox;
                updated[existingIndex] = {
                    ...existing,
                    boxes: newBoxes,
                    sqft: newSqft,
                    pieces: newPieces,
                };
                return updated;
            } else {
                return [...prev, fullItem];
            }
        });

        setIsCartOpen(true);
    };

    // Remove item
    const removeItem = (sku: string) => {
        setItems((prev) => prev.filter((i) => i.sku !== sku));
    };

    // Update quantity by full box
    const updateQuantity = (sku: string, boxes: number) => {
        if (boxes <= 0) {
            removeItem(sku);
            return;
        }
        setItems((prev) =>
            prev.map((i) => {
                if (i.sku === sku) {
                    const newSqft = parseFloat((boxes * i.sqftPerBox).toFixed(2));
                    const newPieces = boxes * i.piecesPerBox;
                    return { ...i, boxes, sqft: newSqft, pieces: newPieces };
                }
                return i;
            })
        );
    };

    // Clear cart
    const clearCart = () => {
        setItems([]);
        try {
            localStorage.removeItem(STORAGE_KEY);
        } catch (e) {
            console.error("Error clearing cart", e);
        }
    };

    // Financial calculations
    const totalBoxes = items.reduce((sum, i) => sum + i.boxes, 0);
    const totalPieces = items.reduce((sum, i) => sum + i.pieces, 0);
    const totalSqft = parseFloat(items.reduce((sum, i) => sum + i.sqft, 0).toFixed(2));

    // Subtotal: sum of (boxes * pricePerBox)
    const subtotal = parseFloat(
        items.reduce((sum, i) => sum + (i.boxes * i.pricePerBox), 0).toFixed(2)
    );

    // Tax: exact 7% of subtotal
    const tax = parseFloat((subtotal * TAX_RATE).toFixed(2));

    // Grand Total
    const total = parseFloat((subtotal + tax).toFixed(2));

    return (
        <CartContext.Provider
            value={{
                items,
                isCartOpen,
                setIsCartOpen,
                addItem,
                removeItem,
                updateQuantity,
                clearCart,
                totalBoxes,
                totalPieces,
                totalSqft,
                subtotal,
                taxRate: TAX_RATE,
                tax,
                total,
                deliveryType,
                setDeliveryType,
            }}
        >
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);
    if (!context) {
        throw new Error("useCart must be used within a CartProvider");
    }
    return context;
}
