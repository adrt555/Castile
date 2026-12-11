import type { Metadata } from "next";
import { Cormorant_Garamond, Cinzel, Inter } from "next/font/google";
import "./globals.css";

const cormorant = Cormorant_Garamond({ subsets: ["latin"], weight: ["400", "500", "600"], style: ["normal", "italic"], variable: "--font-cormorant", display: "swap" });
const cinzel = Cinzel({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--font-cinzel", display: "swap" });
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL("https://www.castileusa.com"),
  title: "Castile | Porcelain Tile, Keystone & Coral Stone — Miami",
  description: "Castile Architectural Surfaces — porcelain tile for indoor and outdoor, keystone and coral stone. Official Roca Tile USA collections with real product photography. Book a private consultation.",
  openGraph: {
    title: "Castile | Architectural Surfaces",
    description: "Porcelain tile · Indoor & Outdoor · Keystone · Coral Stone. Book a private consultation.",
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
    <html lang="en" className={`dark ${cormorant.variable} ${cinzel.variable} ${inter.variable}`}>
      <body
        className="antialiased bg-black text-white flex flex-col min-h-screen"
      >
        {children}
      </body>
    </html>
  );
}
