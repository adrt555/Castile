import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import CartDrawer from "../components/CartDrawer";
import { CartProvider } from "../../context/CartContext";

export default function StoreLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <CartProvider>
            <Navbar />
            <main className="flex-grow">
                {children}
            </main>
            <CartDrawer />
            <Footer />
        </CartProvider>
    );
}
