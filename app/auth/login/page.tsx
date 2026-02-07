export default function LoginPage() {
  return (
    <div className="card stack">
      <h1>Sign in</h1>
      <form action="/api/auth/login" method="post" className="stack">
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required />
        <button className="button-primary" type="submit">
          Sign in
        </button>
      </form>
    </div>
  );
}
