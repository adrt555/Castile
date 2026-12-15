import type { Metadata } from "next";
import { Marcellus, Cinzel, Hanken_Grotesk } from "next/font/google";
import "./globals.css";

const marcellus = Marcellus({ subsets: ["latin"], weight: "400", variable: "--font-marcellus", display: "swap" });
const cinzel = Cinzel({ subsets: ["latin"], weight: "600", variable: "--font-cinzel", display: "swap" });
const hanken = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-hanken", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.castileusa.com"),
  title: "Castile | Porcelain tile, keystone and coral stone in South Florida",
  description: "Compare Roca Tile USA porcelain collections with photos of the real tile and prices per square foot. Keystone and coral stone shown in person. Book a visit in South Florida.",
  openGraph: {
    title: "Castile | Architectural Surfaces",
    description: "Porcelain tile, keystone and coral stone. See the real tile before you buy it.",
    url: "https://www.castileusa.com",
    siteName: "Castile",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`dark ${marcellus.variable} ${cinzel.variable} ${hanken.variable}`}>
      <body
        className="antialiased bg-black text-white flex flex-col min-h-screen"
      >
        {children}
      </body>
    </html>
  );
}
