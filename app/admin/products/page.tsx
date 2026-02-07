import { getCategories, getProducts } from "@/lib/services/products";

export default async function AdminProductsPage() {
  const [products, categories] = await Promise.all([getProducts(), getCategories()]);

  return (
    <div className="stack">
      <h1>Products</h1>
      <form action="/api/admin/products" method="post" className="card stack">
        <h2>Create product</h2>
        <label htmlFor="name">Name</label>
        <input id="name" name="name" required />
        <label htmlFor="slug">Slug</label>
        <input id="slug" name="slug" required />
        <label htmlFor="description">Description</label>
        <textarea id="description" name="description" rows={3} required />
        <label htmlFor="price">Price</label>
        <input id="price" name="price" type="number" step="0.01" required />
        <label htmlFor="stock">Stock</label>
        <input id="stock" name="stock" type="number" required />
        <label htmlFor="imageUrl">Image URL</label>
        <input id="imageUrl" name="imageUrl" />
        <label htmlFor="categoryId">Category</label>
        <select id="categoryId" name="categoryId" required>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </select>
        <button className="button-primary" type="submit">
          Add product
        </button>
      </form>
      <div className="stack">
        {products.map((product) => (
          <div key={product.id} className="card row" style={{ justifyContent: "space-between" }}>
            <div>
              <strong>{product.name}</strong>
              <p style={{ color: "var(--color-muted)" }}>{product.categories?.name}</p>
            </div>
            <form action="/api/admin/products" method="post" className="row">
              <input type="hidden" name="id" value={product.id} />
              <input type="hidden" name="action" value="delete" />
              <button className="button-outline" type="submit">
                Delete
              </button>
            </form>
          </div>
        ))}
      </div>
    </div>
  );
}
