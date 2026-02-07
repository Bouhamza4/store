import type { Database } from "@/types/supabase";
import { createClient } from "@/lib/supabase/server";

export type Order = Database["public"]["Tables"]["orders"]["Row"];
export type OrderItemInsert = Database["public"]["Tables"]["order_items"]["Insert"];

export const createOrder = async (
  userId: string,
  total: number,
  stripeSessionId: string | null
) => {
  const supabase = createClient();
  const { data, error } = await supabase
    .from("orders")
    .insert({ user_id: userId, total, stripe_session_id: stripeSessionId })
    .select("*")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as Order;
};

export const addOrderItems = async (orderId: string, items: OrderItemInsert[]) => {
  const supabase = createClient();
  const { error } = await supabase.from("order_items").insert(
    items.map((item) => ({
      order_id: orderId,
      product_id: item.product_id,
      quantity: item.quantity,
      price: item.price
    }))
  );

  if (error) {
    throw new Error(error.message);
  }
};

export const updateOrderStatus = async (orderId: string, status: Order["status"]) => {
  const supabase = createClient();
  const { error } = await supabase
    .from("orders")
    .update({ status })
    .eq("id", orderId);

  if (error) {
    throw new Error(error.message);
  }
};
