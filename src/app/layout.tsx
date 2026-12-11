import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Castile | Premium Surfaces & Tiles",
  description: "Elevating spaces with premium surfaces. Discover our collection of timeless tiles.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body
        className="antialiased bg-black text-white flex flex-col min-h-screen"
      >
        {children}
      </body>
    </html>
  );
}
