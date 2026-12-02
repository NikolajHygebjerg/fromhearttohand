import Link from "next/link";
import { logout } from "@/lib/actions";
import type { PublicUser } from "@/lib/types";
import { roleLabel } from "@/lib/format";

export function SiteHeader({ user }: { user: PublicUser | null }) {
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label="From Heart to Hand, forsiden">
          <img src="/logo.png" alt="From Heart to Hand" />
        </Link>
        <nav className="nav" aria-label="Hovedmenu">
          <Link href="/#born">Børnene</Link>
          {user ? (
            <>
              <span className="who">
                {user.name} · {roleLabel(user.role)}
              </span>
              <Link className="nav-pill" href="/min-side">
                Min side
              </Link>
              <form action={logout}>
                <button className="nav-button" type="submit">
                  Log ud
                </button>
              </form>
            </>
          ) : (
            <Link className="nav-pill" href="/login">
              Log ind
            </Link>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="wrap">
        <strong>From Heart to Hand</strong>
        <p>
          Saksagervej 26, 9760 Vrå
          <br />
          <a href="mailto:contact@fromhearttohand.dk">contact@fromhearttohand.dk</a>
        </p>
        <p>MobilePay-knappen er en demonstration. Der trækkes ingen penge.</p>
      </div>
    </footer>
  );
}
