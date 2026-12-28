import type { Metadata } from "next";
import Script from "next/script";
import "./globals.css";
import { CartProvider } from "@/lib/cart-context";
import { Navbar } from "@/components/navigation/Navbar";
import { Footer } from "@/components/Footer";

export const metadata: Metadata = {
  title: {
    default: "Kahava Coffee House",
    template: "%s | Kahava Coffee House",
  },
  description: "Premium specialty coffee, considered rituals and the Kahava café experience.",
  openGraph: {
    title: "Kahava Coffee House",
    description: "From bean to experience.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <Script id="home-scroll-restoration" strategy="beforeInteractive">
          {`if (window.location.pathname === "/" && !window.location.hash) {
            window.history.scrollRestoration = "manual";
          }`}
        </Script>
        <CartProvider>
          <Navbar />
          {children}
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
