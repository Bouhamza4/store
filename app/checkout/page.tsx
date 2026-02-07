import { createClient } from "@/lib/supabase/server";
import { getCartItems, getOrCreateCart } from "@/lib/services/cart";

export default async function CheckoutPage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return <div className="card">Please sign in to checkout.</div>;
  }

  const cart = await getOrCreateCart(user.id);
  const items = await getCartItems(cart.id);
  const total = items.reduce((sum, item) => sum + item.products.price * item.quantity, 0);

  return (
    <div className="stack">
      <h1>Checkout</h1>
      <div className="card stack">
        {items.map((item) => (
          <div key={item.id} className="row" style={{ justifyContent: "space-between" }}>
            <span>{item.products.name}</span>
            <span>
              {item.quantity} × ${item.products.price.toFixed(2)}
            </span>
          </div>
        ))}
        <div className="row" style={{ justifyContent: "space-between" }}>
          <strong>Total</strong>
          <strong>${total.toFixed(2)}</strong>
        </div>
      </div>
      <form action="/api/checkout" method="post">
        <button className="button-primary" type="submit">
          Pay with Stripe
        </button>
      </form>
    </div>
  );
}
