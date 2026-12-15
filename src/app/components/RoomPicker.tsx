"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

export interface RoomChoice {
    slug: string; name: string; color: string; size: string; price: string | null; room: string; tile: string;
    /** width / height of the real piece */
    ratio: number;
}

const title = (r: RoomChoice) => `${r.name} ${r.color}`.trim();

/** A room and the exact piece installed in it, side by side. Pairs are matched by Roca's own photo names. */
export default function RoomPicker({ rooms }: { rooms: RoomChoice[] }) {
    const [i, setI] = useState(0);
    const r = rooms[i];
    return (
        <div>
            <div className="relative">
                <div className="relative aspect-[4/3] lg:aspect-auto lg:h-[min(640px,calc(100svh-230px))] lg:min-h-[440px] bg-sand overflow-hidden">
                    <Image key={r.room} src={r.room} alt={`Room with ${title(r)} tile`} fill priority={i === 0} sizes="(min-width:1024px) 60vw, 100vw" className="object-cover animate-fade-in" />
                </div>
                <div className="relative -mt-10 ml-5 mr-5 sm:ml-8 sm:mr-0 sm:w-[400px] lg:absolute lg:mt-0 lg:ml-0 lg:-left-20 lg:bottom-8 lg:w-[340px] bg-white p-4 shadow-[0_18px_50px_-18px_rgba(24,34,44,.45)]" aria-live="polite">
                    <div className="relative w-full overflow-hidden bg-paper" style={{ aspectRatio: Math.max(1.9, Math.min(r.ratio, 4.4)) }}>
                        <Image key={r.tile} src={r.tile} alt={`${title(r)}, the actual tile`} fill sizes="400px" className="object-cover animate-fade-in" />
                    </div>
                    <p className="mt-4 font-display text-[23px] leading-tight text-ink">{title(r)}</p>
                    <p className="mt-1 text-[15px] text-stone">{r.size}{r.price ? `, $${r.price} per sq ft` : ""}</p>
                    <Link href={`/products/${r.slug}`} className="mt-3 inline-block text-[15px] font-semibold text-ink link-line">View {r.name}</Link>
                </div>
            </div>
            <div className="px-5 sm:px-8 lg:pl-[300px] mt-6 lg:mt-5">
                <p className="text-[15px] text-stone mb-2.5">Pick a tile to see it in a room</p>
                <div className="flex gap-2.5">
                    {rooms.map((x, n) => (
                        <button key={x.slug} type="button" onClick={() => setI(n)} aria-pressed={n === i} aria-label={title(x)}
                            className={`relative h-14 w-14 overflow-hidden cursor-pointer bg-paper ${n === i ? "outline-2 outline-offset-2 outline-ink" : "ring-1 ring-line hover:ring-ink"}`}>
                            <Image src={x.tile} alt="" fill sizes="56px" className="object-cover" />
                        </button>
                    ))}
                </div>
            </div>
        </div>
    );
}
