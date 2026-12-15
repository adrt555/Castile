import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { allProducts, getProduct } from "../../../data/products";
import ProductClient from "./ProductClient";

export function generateStaticParams() {
    return allProducts.map(p => ({ id: p.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
    const { id } = await params;
    const p = getProduct(id);
    if (!p) return { title: "Collection not found | Castile" };
    return {
        title: `${p.name}${p.category ? `, ${p.category}` : ""} | Castile`,
        description: `${p.description.slice(0, 150)}`,
        openGraph: { images: [p.image] },
    };
}

export default async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = getProduct(id);
    if (!product) notFound();

    const related = allProducts
        .filter(p => p.id !== product.id && p.look === product.look)
        .slice(0, 3);

    return <ProductClient product={product} related={related} />;
}
