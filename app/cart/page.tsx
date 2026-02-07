import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getCartItems, getOrCreateCart } from "@/lib/services/cart";

export default async function CartPage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return (
      <div className="card stack">
        <h1>Your cart</h1>
        <p>Please sign in to view your cart.</p>
        <Link className="button-primary" href="/auth/login">
          Sign in
        </Link>
      </div>
    );
  }

  const cart = await getOrCreateCart(user.id);
  const items = await getCartItems(cart.id);
  const total = items.reduce((sum, item) => sum + item.products.price * item.quantity, 0);

  return (
    <div className="stack">
      <h1>Your cart</h1>
      {items.length === 0 ? (
        <div className="card">No items yet.</div>
      ) : (
        <div className="stack">
          {items.map((item) => (
            <div key={item.id} className="card row" style={{ justifyContent: "space-between" }}>
              <div>
                <strong>{item.products.name}</strong>
                <p style={{ color: "var(--color-muted)" }}>
                  {item.quantity} × ${item.products.price.toFixed(2)}
                </p>
              </div>
              <form action="/api/cart" method="post" className="row">
                <input type="hidden" name="productId" value={item.product_id} />
                <input type="number" name="quantity" min={0} defaultValue={item.quantity} />
                <button className="button-outline" type="submit">
                  Update
                </button>
              </form>
            </div>
          ))}
        </div>
      )}
      <div className="card row" style={{ justifyContent: "space-between" }}>
        <strong>Total</strong>
        <strong>${total.toFixed(2)}</strong>
      </div>
      <Link className="button-primary" href="/checkout">
        Proceed to checkout
      </Link>
    </div>
  );
}
