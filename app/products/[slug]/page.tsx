import { getProductBySlug } from "@/lib/services/products";

interface ProductPageProps {
  params: { slug: string };
}

export default async function ProductPage({ params }: ProductPageProps) {
  const product = await getProductBySlug(params.slug);

  return (
    <div className="card stack">
      <span className="badge">{product.categories?.name ?? "Category"}</span>
      <h1>{product.name}</h1>
      <p style={{ color: "var(--color-muted)" }}>{product.description}</p>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <strong>${product.price.toFixed(2)}</strong>
        <span>Stock: {product.stock}</span>
      </div>
      <form action="/api/cart" method="post" className="row">
        <input type="hidden" name="productId" value={product.id} />
        <input type="number" name="quantity" min={1} max={product.stock} defaultValue={1} />
        <button className="button-primary" type="submit">
          Add to cart
        </button>
      </form>
    </div>
  );
}
