import "@/styles/globals.css";
import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Storefront",
  description: "Modern e-commerce storefront"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <header className="card" style={{ margin: "16px" }}>
          <nav className="row" style={{ justifyContent: "space-between" }}>
            <Link href="/">Storefront</Link>
            <div className="row">
              <Link href="/products">Products</Link>
              <Link href="/cart">Cart</Link>
              <Link href="/admin">Admin</Link>
            </div>
          </nav>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
