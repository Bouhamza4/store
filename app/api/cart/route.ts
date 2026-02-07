import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getOrCreateCart, updateCartItem } from "@/lib/services/cart";

export const POST = async (request: Request) => {
  const formData = await request.formData();
  const productId = String(formData.get("productId"));
  const quantity = Number(formData.get("quantity"));

  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.redirect(new URL("/auth/login", request.url));
  }

  const { data: product } = await supabase
    .from("products")
    .select("stock")
    .eq("id", productId)
    .single();

  if (!product || product.stock < quantity) {
    return NextResponse.json({ error: "Insufficient stock" }, { status: 400 });
  }

  const cart = await getOrCreateCart(user.id);
  await updateCartItem(cart.id, productId, quantity);

  return NextResponse.redirect(new URL("/cart", request.url));
};
