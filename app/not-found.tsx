import Link from "next/link";

export default function NotFound() {
  return (
    <main className="form-page">
      <div className="auth-card" style={{ textAlign: "center" }}>
        <p className="section-kicker">404</p>
        <h1>Page not found</h1>
        <Link className="button button-dark" href="/">Return home</Link>
      </div>
    </main>
  );
}
