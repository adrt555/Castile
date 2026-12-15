import type { Metadata } from "next";
import BookingClient from "./BookingClient";
import { getProduct } from "../../data/products";

export const metadata: Metadata = {
    title: "Book a visit, agenda tu cita | Castile",
    description: "Reserve an hour with Adrian Castilla to see real porcelain tile, keystone and coral stone. Agenda tu cita en español.",
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ collection?: string; color?: string }> }) {
    const { collection, color } = await searchParams;
    // Real Roca room scene as backdrop
    const hero = getProduct("calacatta-oro")?.image || getProduct("slabs")?.image;
    return <BookingClient collection={collection?.slice(0, 80)} color={color?.slice(0, 80)} heroImage={hero} />;
}
