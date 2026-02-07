import Link from "next/link";
import { getCategories, getProducts } from "@/lib/services/products";

interface ProductsPageProps {
  searchParams?: { category?: string };
}

export default async function ProductsPage({ searchParams }: ProductsPageProps) {
  const category = searchParams?.category;
  const [products, categories] = await Promise.all([
    getProducts(category),
    getCategories()
  ]);

  return (
    <div className="stack">
      <section className="row">
        <Link className="button-outline" href="/products">
          All
        </Link>
        {categories.map((item) => (
          <Link
            key={item.id}
            className="button-outline"
            href={`/products?category=${item.slug}`}
          >
            {item.name}
          </Link>
        ))}
      </section>
      <section className="grid grid-3">
        {products.map((product) => (
          <article key={product.id} className="card stack">
            <span className="badge">{product.categories?.name ?? "Category"}</span>
            <h3>{product.name}</h3>
            <p style={{ color: "var(--color-muted)" }}>{product.description}</p>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <strong>${product.price.toFixed(2)}</strong>
              <Link className="button-secondary" href={`/products/${product.slug}`}>
                View
              </Link>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
