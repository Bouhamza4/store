import Link from "next/link";

export default function SuccessPage() {
  return (
    <div className="card stack">
      <h1>Payment confirmed</h1>
      <p>Thanks for your order. We are preparing it now.</p>
      <Link className="button-primary" href="/products">
        Continue shopping
      </Link>
    </div>
  );
}
