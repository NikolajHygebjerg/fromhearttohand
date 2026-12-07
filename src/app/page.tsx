import Link from "next/link";
import { ChildrenBrowser } from "@/components/ChildrenBrowser";
import { getSessionUser } from "@/lib/auth";
import { getChildViews, getSite, userSponsorships } from "@/lib/catalog";
import type { Viewer } from "@/lib/child-actions";
import { emailParts, kr } from "@/lib/format";

export default async function HomePage() {
  const views = await getChildViews();
  const site = await getSite();
  const user = await getSessionUser();
  const viewer: Viewer | null = user
    ? {
        role: user.role,
        childIds: user.childIds,
        sponsoredIds: user.role === "donor" ? (await userSponsorships(user.id)).map((item) => item.childId) : [],
      }
    : null;
  const intro =
    viewer?.role === "family"
      ? "Du er logget ind som familie. Under jeres børn kan I skrive historier og billeder. De andre børns historier kan I læse."
      : viewer?.role === "donor"
        ? "Du er logget ind som fadder. Under de børn, du støtter, åbner du dagbogen. De andre kan du begynde at støtte."
        : site.sectionIntro;
  const needing = views.filter((child) => (child.remaining ?? 0) > 0);
  const gap = needing.reduce((sum, child) => sum + (child.remaining ?? 0), 0);
  const hero = site.heroPhotos.filter((photo): photo is string => Boolean(photo));

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          {site.kicker && <p className="kicker">{site.kicker}</p>}
          <h1>{site.title}</h1>
          {site.lead && (
            <p className="lead">
              {emailParts(site.lead).map((part, index) =>
                part.email ? (
                  <a key={index} href={`mailto:${part.text}`}>
                    {part.text}
                  </a>
                ) : (
                  <span key={index}>{part.text}</span>
                ),
              )}
            </p>
          )}
          <div className="hero-stats">
            <div className="stat">
              <strong>{views.length}</strong>
              <span>{site.statChildren}</span>
            </div>
            <div className="stat">
              <strong>{needing.length}</strong>
              <span>{site.statNeeding}</span>
            </div>
            <div className="stat">
              <strong>{kr(gap)}</strong>
              <span>{site.statGap}</span>
            </div>
          </div>
        </div>
        {hero.length > 0 && (
          <div className="mosaic">
            {hero.map((photo, index) => (
              <img key={`${photo}-${index}`} src={photo} alt={views.find((child) => child.photo === photo)?.name ?? ""} />
            ))}
          </div>
        )}
      </section>

      <section className="section" id="born">
        <div className="section-head">
          <div>
            <h2>{site.sectionTitle}</h2>
            <p>{intro}</p>
          </div>
          {viewer?.role === "association" && (
            <div className="section-actions">
              <Link className="btn btn-ghost" href="/admin/forside">
                Ret forsiden
              </Link>
              <Link className="btn btn-primary" href="/admin/barn">
                Tilføj barn
              </Link>
            </div>
          )}
        </div>
        <ChildrenBrowser children={views} viewer={viewer} />
      </section>
    </div>
  );
}
