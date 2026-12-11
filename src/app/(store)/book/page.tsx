import type { Metadata } from "next";
import BookingClient from "./BookingClient";
import { getProduct } from "../../data/products";

export const metadata: Metadata = {
    title: "Book a Consultation · Agenda tu cita | Castile",
    description: "Book a private one-hour consultation with Castile: porcelain tile, indoor & outdoor, keystone and coral stone. Agenda tu cita.",
};

export default async function BookPage({ searchParams }: { searchParams: Promise<{ collection?: string; color?: string }> }) {
    const { collection, color } = await searchParams;
    // Real Roca room scene as backdrop
    const hero = getProduct("calacatta-oro")?.image || getProduct("slabs")?.image;
    return <BookingClient collection={collection?.slice(0, 80)} color={color?.slice(0, 80)} heroImage={hero} />;
}
