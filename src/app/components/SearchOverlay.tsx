"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { getSearchIndex, type SearchItem } from "../data/products";

interface SearchOverlayProps {
    isOpen: boolean;
    onClose: () => void;
}

export default function SearchOverlay({ isOpen, onClose }: SearchOverlayProps) {
    const [query, setQuery] = useState("");
    const [results, setResults] = useState<(SearchItem & { score: number })[]>([]);
    const [selectedIndex, setSelectedIndex] = useState(-1);
    const inputRef = useRef<HTMLInputElement>(null);
    const resultsRef = useRef<HTMLDivElement>(null);
    const router = useRouter();
    const searchIndex = useRef<SearchItem[]>([]);

    // Build index once
    useEffect(() => {
        searchIndex.current = getSearchIndex();
    }, []);

    // Focus input when overlay opens
    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 150);
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
            setQuery("");
            setResults([]);
            setSelectedIndex(-1);
        }
    }, [isOpen]);

    // Escape to close
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === "Escape" && isOpen) onClose();
        };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [isOpen, onClose]);

    // Perform search with ranking
    const performSearch = useCallback((q: string) => {
        const term = q.toLowerCase().trim();
        if (!term) {
            setResults([]);
            setSelectedIndex(-1);
            return;
        }

        const scored: (SearchItem & { score: number })[] = [];

        searchIndex.current.forEach((item) => {
            const nameLower = item.name.toLowerCase();
            const catLower = item.category.toLowerCase();
            let score = 0;

            if (nameLower === term) score = 100;
            else if (item.type === "collection" && catLower.startsWith(term)) score = 90; // "wood" lists wood-look collections first
            else if (nameLower.startsWith(term)) score = 80;
            else if (nameLower.split(/\s+/).some((w) => w.startsWith(term))) score = 60;
            else if (nameLower.includes(term)) score = 40;
            else if (catLower.includes(term)) score = 20;
            else if (item.slug.includes(term)) score = 15;

            if (score > 0) {
                scored.push({ ...item, score });
            }
        });

        scored.sort((a, b) => {
            if (b.score !== a.score) return b.score - a.score;
            if (a.type !== b.type) return a.type === "product" ? -1 : 1;
            return a.name.localeCompare(b.name);
        });

        setResults(scored);
        setSelectedIndex(-1);
    }, []);

    // Debounced search on input
    useEffect(() => {
        const timer = setTimeout(() => performSearch(query), 60);
        return () => clearTimeout(timer);
    }, [query, performSearch]);

    // Navigate to result
    const navigateTo = useCallback(
        (item: SearchItem) => {
            onClose();
            if (item.type === "product") {
                router.push(`/products/${item.slug}`);
            } else {
                router.push(`/products/${item.slug}`);
            }
        },
        [onClose, router]
    );

    // Keyboard navigation
    const handleKeyDown = (e: React.KeyboardEvent) => {
        if (e.key === "ArrowDown") {
            e.preventDefault();
            setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
        } else if (e.key === "ArrowUp") {
            e.preventDefault();
            setSelectedIndex((prev) => Math.max(prev - 1, -1));
        } else if (e.key === "Enter" && selectedIndex >= 0 && results[selectedIndex]) {
            e.preventDefault();
            navigateTo(results[selectedIndex]);
        }
    };

    // Scroll selected item into view
    useEffect(() => {
        if (selectedIndex >= 0 && resultsRef.current) {
            const items = resultsRef.current.querySelectorAll("[data-search-item]");
            items[selectedIndex]?.scrollIntoView({ block: "nearest" });
        }
    }, [selectedIndex]);

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-[200] bg-ink/60 animate-fade-in" role="dialog" aria-modal="true" aria-label="Search collections"
            onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
            <div className="bg-white text-ink">
                <div className="mx-auto max-w-[900px] px-5 sm:px-8 pt-6 pb-6">
                    <div className="flex items-center gap-2">
                        <input
                            ref={inputRef}
                            type="search"
                            value={query}
                            onChange={e => setQuery(e.target.value)}
                            onKeyDown={handleKeyDown}
                            aria-label="Search by collection or look"
                            placeholder="Search a collection, like Statuary or wood"
                            autoComplete="off"
                            className="field !text-[18px] !py-4"
                        />
                        <button type="button" onClick={onClose} className="p-3 cursor-pointer hover:bg-paper" aria-label="Close search">
                            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M6 6l12 12M18 6 6 18" /></svg>
                        </button>
                    </div>

                    <div ref={resultsRef} className="mt-4 max-h-[62vh] overflow-y-auto">
                        {query.trim() !== "" && results.length === 0 && (
                            <p className="py-6 text-[17px] text-stone">No collection matches “{query}”. Try a look such as marble or wood, or a shorter word.</p>
                        )}
                        {results.map((item, index) => (
                            <button key={`${item.type}-${item.id}`} type="button" data-search-item onClick={() => navigateTo(item)}
                                className={`w-full flex items-center gap-4 p-2 text-left cursor-pointer ${selectedIndex === index ? "bg-paper" : "hover:bg-paper"}`}>
                                <span className="relative h-16 w-20 shrink-0 overflow-hidden bg-sand">
                                    <Image src={item.image} alt="" fill className="object-cover" sizes="80px" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block font-display text-[21px] leading-tight text-ink">{item.name}</span>
                                    <span className="block text-[15px] text-stone truncate">{item.category.split(" · ").filter(Boolean).join(", ")}</span>
                                </span>
                            </button>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}
