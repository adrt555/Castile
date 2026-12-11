import { notFound } from "next/navigation";
import { allProducts } from "../../../data/products";
import rawData from "../../../data/extracted_products.json";
import projectDataRaw from "../../../data/collection_projects.json";
import ProductShowcaseClient from "./ProductShowcaseClient";

export default async function ProductDetails({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const product = allProducts.find(p => p.id === id);

    if (!product) {
        notFound();
    }

    // Related products
    const relatedProducts = allProducts.filter(p => p.id !== id && p.brand === product.brand).slice(0, 3);
    if (relatedProducts.length < 3) {
        const others = allProducts.filter(p => p.id !== id && !relatedProducts.includes(p)).slice(0, 3 - relatedProducts.length);
        relatedProducts.push(...others);
    }

    // Get exact variation SKUs from the raw extraction data for this collection
    const collectionSkus = rawData.filter((item: any) => item.collection === product.name);

    // Get lifestyle / ambiance roomscene images
    const collectionSlug = product.collectionId;
    const projectImages = (projectDataRaw as Record<string, string[]>)[collectionSlug] || [];

    return (
        <ProductShowcaseClient
            product={product}
            variants={collectionSkus}
            projectImages={projectImages}
            relatedProducts={relatedProducts}
        />
    );
}
