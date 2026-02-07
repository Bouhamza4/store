import { createClient } from "@/lib/supabase/server";

export default async function DashboardPage() {
  const supabase = createClient();
  const {
    data: { user }
  } = await supabase.auth.getUser();

  if (!user) {
    return <div className="card">Please sign in.</div>;
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, email, city, address, phone")
    .eq("id", user.id)
    .single();

  return (
    <div className="stack">
      <h1>Account dashboard</h1>
      <div className="card stack">
        <p>
          <strong>Name:</strong> {profile?.full_name ?? user.user_metadata.full_name ?? ""}
        </p>
        <p>
          <strong>Email:</strong> {profile?.email ?? user.email}
        </p>
        <p>
          <strong>City:</strong> {profile?.city ?? "Not provided"}
        </p>
        <p>
          <strong>Address:</strong> {profile?.address ?? "Not provided"}
        </p>
        <p>
          <strong>Phone:</strong> {profile?.phone ?? "Not provided"}
        </p>
      </div>
    </div>
  );
}
