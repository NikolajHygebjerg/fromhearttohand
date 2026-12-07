import Link from "next/link";
import { logout } from "@/lib/actions";
import { roleLabel } from "@/lib/format";
import type { PublicUser, SiteContent } from "@/lib/types";

export function SiteHeader({ user, site }: { user: PublicUser | null; site: SiteContent }) {
  const name = site.footerTitle || "From Heart to Hand";
  return (
    <header className="site-header">
      <div className="wrap header-inner">
        <Link href="/" className="brand" aria-label={`${name}, forsiden`}>
          {site.logo ? <img src={site.logo} alt={name} /> : <span className="brand-name">{name}</span>}
        </Link>
        <nav className="nav" aria-label="Hovedmenu">
          <Link href="/#born">Børnene</Link>
          {user ? (
            <>
              {user.role !== "association" && (
                <span className="who">
                  {user.name} · {roleLabel(user.role)}
                </span>
              )}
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

export function SiteFooter({ site }: { site: SiteContent }) {
  const address = site.footerAddress.split(/\r?\n/).filter((line) => line.trim());
  return (
    <footer className="site-footer">
      <div className="wrap">
        {site.footerTitle && <strong>{site.footerTitle}</strong>}
        {(address.length > 0 || site.footerEmail) && (
          <p>
            {address.map((line, index) => (
              <span key={index}>
                {line}
                <br />
              </span>
            ))}
            {site.footerEmail && <a href={`mailto:${site.footerEmail}`}>{site.footerEmail}</a>}
          </p>
        )}
        {site.footerNote && <p>{site.footerNote}</p>}
      </div>
    </footer>
  );
}
