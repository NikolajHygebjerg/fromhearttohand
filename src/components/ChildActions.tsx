import Link from "next/link";
import { linksForChild, type Viewer } from "@/lib/child-actions";

export function ChildActions({
  viewer,
  slug,
  place,
  childName,
}: {
  viewer: Viewer | null;
  slug: string;
  place: "card" | "story";
  childName?: string;
}) {
  const { links, relation, hint } = linksForChild(viewer, slug, place, childName);
  if (links.length === 0 && !hint) return null;

  return (
    <>
      {relation && <p className="card-note">{relation}</p>}
      {links.length > 0 && (
        <div className={`card-actions${links.length === 1 ? " single" : ""}`}>
          {links.map((link) => (
            <Link key={`${link.label}-${link.href}`} className={`btn btn-${link.tone}${link.wide ? " wide" : ""}`} href={link.href}>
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
