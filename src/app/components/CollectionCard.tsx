import Image from "next/image";
import Link from "next/link";
import { colorLabel, type Product } from "../data/products";

/** Room photo, name and price, plus the real tile faces so colors can be compared without opening the page. */
export default function CollectionCard({ p, priority, sizes = "(min-width:1024px) 33vw, (min-width:640px) 50vw, 100vw", ratio = "aspect-[5/4]" }: {
    p: Product; priority?: boolean; sizes?: string; ratio?: string;
}) {
    const faces = p.variations.filter(v => v.image).slice(0, 5);
    const more = p.colors.length - faces.length;
    return (
        <Link href={`/products/${p.id}`} className="group block">
            <div className={`relative ${ratio} overflow-hidden bg-sand`}>
                <Image src={p.image} alt={`Room with ${p.name} tile`} fill priority={priority} sizes={sizes} className="object-cover" />
            </div>
            <div className="mt-4 flex items-baseline justify-between gap-4">
                <h3 className="font-display text-[26px] leading-tight text-ink group-hover:underline decoration-1 underline-offset-4">{p.name}</h3>
                <span className="text-[15px] text-stone whitespace-nowrap">
                    {p.fromPrice ? <>From ${p.fromPrice.toFixed(2)}/sq ft</> : "Price on request"}
                </span>
            </div>
            <p className="mt-1 text-[15px] text-stone">{p.category || `${p.look} look`}</p>
            <div className="mt-3 flex items-center gap-1.5">
                {faces.map(v => (
                    <span key={v.color} title={colorLabel(v.color)} className="relative h-9 w-9 overflow-hidden bg-paper ring-1 ring-inset ring-line">
                        <Image src={v.image!} alt="" fill sizes="36px" className="object-cover" />
                    </span>
                ))}
                <span className="ml-1.5 text-[14px] text-stone">{more > 0 ? `+${more} more` : `${p.colors.length} ${p.colors.length === 1 ? "color" : "colors"}`}</span>
            </div>
        </Link>
    );
}
