import { createClient } from "@/lib/supabase/server";

export default async function AdminOrdersPage() {
  const supabase = createClient();
  const { data: orders } = await supabase
    .from("orders")
    .select("*, profiles(email)")
    .order("created_at", { ascending: false });

  return (
    <div className="stack">
      <h1>Orders</h1>
      <div className="stack">
        {orders?.map((order) => (
          <div key={order.id} className="card row" style={{ justifyContent: "space-between" }}>
            <div>
              <strong>{order.profiles?.email ?? "Unknown"}</strong>
              <p style={{ color: "var(--color-muted)" }}>Status: {order.status}</p>
            </div>
            <div>
              <strong>${order.total.toFixed(2)}</strong>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
