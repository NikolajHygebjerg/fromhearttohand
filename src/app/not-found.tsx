import Link from "next/link";

export default function NotFound() {
  return (
    <article className="wrap page gate">
      <p className="kicker">404</p>
      <h1>Siden findes ikke</h1>
      <p>Barnet eller siden er her ikke.</p>
      <Link className="btn btn-primary" href="/">
        Til forsiden
      </Link>
    </article>
  );
}
