export default function RegisterPage() {
  return (
    <div className="card stack">
      <h1>Create account</h1>
      <form action="/api/auth/register" method="post" className="stack">
        <label htmlFor="fullName">Full name</label>
        <input id="fullName" name="fullName" type="text" required />
        <label htmlFor="email">Email</label>
        <input id="email" name="email" type="email" required />
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" required />
        <button className="button-primary" type="submit">
          Create account
        </button>
      </form>
    </div>
  );
}
