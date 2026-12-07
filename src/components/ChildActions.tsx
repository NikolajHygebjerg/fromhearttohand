import Link from "next/link";
import { linksForChild, type Viewer } from "@/lib/child-actions";

export function ChildActions({
  viewer,
  slug,
  place,
}: {
  viewer: Viewer | null;
  slug: string;
  place: "card" | "story";
}) {
  const { links, relation, hint } = linksForChild(viewer, slug, place);
  if (links.length === 0 && !hint) return null;

  return (
    <>
      {relation && <p className="card-note">{relation}</p>}
      {links.length > 0 && (
        <div className={`card-actions${links.length === 1 ? " single" : ""}`}>
          {links.map((link) => (
            <Link key={`${link.label}-${link.href}`} className={`btn btn-${link.tone}`} href={link.href}>
              {link.label}
            </Link>
          ))}
        </div>
      )}
      {viewer?.role === "association" && (
        <Link className="admin-link" href={`/barn/${slug}/ret`}>
          Ret tekst og billede
        </Link>
      )}
      {place === "story" && hint && <p className="quiet">{hint}</p>}
    </>
  );
}
