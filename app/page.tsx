import Link from "next/link";

export default function HomePage() {
  return (
    <div className="stack">
      <section className="card stack">
        <span className="badge">Production Ready</span>
        <h1>Premium essentials for your next project.</h1>
        <p style={{ color: "var(--color-muted)" }}>
          Explore curated products, manage orders, and ship faster with our integrated
          checkout.
        </p>
        <div className="row">
          <Link className="button-primary" href="/products">
            Browse products
          </Link>
          <Link className="button-outline" href="/auth/login">
            Sign in
          </Link>
        </div>
      </section>
      <section className="grid grid-3">
        {["Secure auth", "Fast checkout", "Automated emails"].map((feature) => (
          <div key={feature} className="card">
            <h3>{feature}</h3>
            <p style={{ color: "var(--color-muted)" }}>
              Built with Supabase, Stripe, and Resend for reliable commerce.
            </p>
          </div>
        ))}
      </section>
    </div>
  );
}
