import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getCartItems, getOrCreateCart } from "@/lib/services/cart";
import { createOrder, addOrderItems } from "@/lib/services/orders";
import { stripe } from "@/lib/stripe";

export const POST = async (request: Request) => {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  const cart = await getOrCreateCart(user.id);
  const items = await getCartItems(cart.id);

  if (items.length === 0) {
    return NextResponse.redirect(new URL("/cart", request.url));
  }

  const total = items.reduce((sum, item) => sum + item.products.price * item.quantity, 0);
  const order = await createOrder(user.id, total, null);

  await addOrderItems(
    order.id,
    items.map((item) => ({
      order_id: order.id,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.products.price
    }))
  );

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer_email: user.email ?? undefined,
    line_items: items.map((item) => ({
      quantity: item.quantity,
      price_data: {
        currency: "usd",
        unit_amount: Math.round(item.products.price * 100),
        product_data: {
          name: item.products.name,
          description: item.products.description
        }
      }
    })),
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/cart`
  });

  await supabase
    .from("orders")
    .update({ stripe_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.redirect(session.url ?? new URL("/cart", request.url));
};
