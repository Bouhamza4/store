import { headers } from "next/headers";
import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { stripe } from "@/lib/stripe";
import { createClient } from "@/lib/supabase/server";
import { clearCart } from "@/lib/services/cart";
import { sendAdminNotification, sendOrderConfirmation } from "@/lib/email";

export const POST = async (request: Request) => {
  const signature = headers().get("stripe-signature");
  const body = await request.text();

  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET ?? ""
    );
  } catch (error) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const supabase = createClient();

    const { data: order } = await supabase
      .from("orders")
      .select("*, profiles(email)")
      .eq("stripe_session_id", session.id)
      .single();

    if (order) {
      await supabase.from("orders").update({ status: "paid" }).eq("id", order.id);

      const { data: cart } = await supabase
        .from("carts")
        .select("*")
        .eq("user_id", order.user_id)
        .single();

      if (cart) {
        await clearCart(cart.id);
      }

      const { data: orderItems } = await supabase
        .from("order_items")
        .select("*, products(stock)")
        .eq("order_id", order.id);

      if (orderItems) {
        await Promise.all(
          orderItems.map((item) =>
            supabase
              .from("products")
              .update({ stock: Math.max(item.products.stock - item.quantity, 0) })
              .eq("id", item.product_id)
          )
        );
      }

      if (order.profiles?.email) {
        await sendOrderConfirmation({
          to: order.profiles.email,
          orderId: order.id,
          total: order.total
        });
      }

      if (process.env.ADMIN_EMAIL) {
        await sendAdminNotification({
          to: process.env.ADMIN_EMAIL,
          orderId: order.id,
          total: order.total
        });
      }
    }
  }

  return NextResponse.json({ received: true });
};
