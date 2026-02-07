import type { Database } from "@/types/supabase";
import { createClient } from "@/lib/supabase/server";

export type CartItemWithProduct = Database["public"]["Tables"]["cart_items"]["Row"] & {
  products: Database["public"]["Tables"]["products"]["Row"];
};

export const getOrCreateCart = async (userId: string) => {
  const supabase = createClient();

  const { data: existing } = await supabase
    .from("carts")
    .select("*")
    .eq("user_id", userId)
    .single();

  if (existing) {
    return existing;
  }

  const { data, error } = await supabase
    .from("carts")
    .insert({ user_id: userId })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data;
};

export const getCartItems = async (cartId: string) => {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("cart_items")
    .select("*, products(*)")
    .eq("cart_id", cartId);

  if (error) {
    throw new Error(error.message);
  }

  return data as CartItemWithProduct[];
};

export const updateCartItem = async (cartId: string, productId: string, quantity: number) => {
  const supabase = createClient();

  if (quantity <= 0) {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("cart_id", cartId)
      .eq("product_id", productId);

    if (error) {
      throw new Error(error.message);
    }

    return;
  }

  const { data: existing } = await supabase
    .from("cart_items")
    .select("*")
    .eq("cart_id", cartId)
    .eq("product_id", productId)
    .single();

  if (existing) {
    const { error } = await supabase
      .from("cart_items")
      .update({ quantity })
      .eq("id", existing.id);

    if (error) {
      throw new Error(error.message);
    }
    return;
  }

  const { error } = await supabase
    .from("cart_items")
    .insert({ cart_id: cartId, product_id: productId, quantity });

  if (error) {
    throw new Error(error.message);
  }
};

export const clearCart = async (cartId: string) => {
  const supabase = createClient();
  const { error } = await supabase.from("cart_items").delete().eq("cart_id", cartId);

  if (error) {
    throw new Error(error.message);
  }
};
