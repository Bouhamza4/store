import Link from "next/link";

export default function AdminPage() {
  return (
    <div className="stack">
      <h1>Admin dashboard</h1>
      <div className="row">
        <Link className="button-primary" href="/admin/products">
          Manage products
        </Link>
        <Link className="button-outline" href="/admin/orders">
          View orders
        </Link>
      </div>
    </div>
  );
}
