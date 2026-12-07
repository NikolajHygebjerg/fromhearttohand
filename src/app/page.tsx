import Link from "next/link";
import { ChildrenBrowser } from "@/components/ChildrenBrowser";
import { getSessionUser } from "@/lib/auth";
import { getChildViews, userSponsorships } from "@/lib/catalog";
import type { Viewer } from "@/lib/child-actions";
import { kr } from "@/lib/format";

export default async function HomePage() {
  const views = await getChildViews();
  const user = await getSessionUser();
  const viewer: Viewer | null = user
    ? {
        role: user.role,
        childIds: user.childIds,
        sponsoredIds: user.role === "donor" ? (await userSponsorships(user.id)).map((item) => item.childId) : [],
      }
    : null;
  const intro =
    viewer?.role === "association"
      ? "Du er logget ind som admin. Du kan rette tekst og billede, tilføje et barn eller fjerne det fra listen."
      : viewer?.role === "family"
        ? "Du er logget ind som familie. Under jeres børn kan I skrive historier og billeder. De andre børns historier kan I læse."
        : viewer?.role === "donor"
          ? "Du er logget ind som fadder. Under de børn, du støtter, åbner du dagbogen. De andre kan du begynde at støtte."
          : "Herunder kan du se, hvem foreningen allerede hjælper. Under hvert billede står de få fakta, og derfra kan du læse historien eller begynde at støtte.";
  const needing = views.filter((child) => (child.remaining ?? 0) > 0);
  const gap = needing.reduce((sum, child) => sum + (child.remaining ?? 0), 0);
  const heroIds = ["kingsley-asamoah", "christabell-asamoah", "fredrick-osai", "angela-kobina"];
  const hero = heroIds
    .map((slug) => views.find((child) => child.slug === slug))
    .filter((child) => child?.photo);

  return (
    <div className="wrap">
      <section className="hero">
        <div>
          <p className="kicker">Ghana · månedligt fadderskab</p>
          <h1>En hånd til et barn. En forskel for en familie.</h1>
          <p className="lead">
            Vil du hjælpe et barn eller et ungt menneske, og dermed hele familien, kan du starte en månedlig støtte
            herunder. Pengene går til skolegang, sygesikring, mad og det helt nære. Du kan også skrive til{" "}
            <a href="mailto:contact@fromhearttohand.dk">contact@fromhearttohand.dk</a>.
          </p>
          <div className="hero-stats">
            <div className="stat">
              <strong>{views.length}</strong>
              <span>børn og unge</span>
            </div>
            <div className="stat">
              <strong>{needing.length}</strong>
              <span>mangler stadig støtte</span>
            </div>
            <div className="stat">
              <strong>{kr(gap)}</strong>
              <span>mangler om måneden</span>
            </div>
          </div>
        </div>
        <div className="mosaic">
          {hero.map((child) => (
            <img key={child!.slug} src={child!.photo!} alt={child!.name} />
          ))}
        </div>
      </section>

      <section className="section" id="born">
        <div className="section-head">
          <div>
            <h2>Børnene</h2>
            <p>{intro}</p>
          </div>
          {viewer?.role === "association" && (
            <Link className="btn btn-primary" href="/admin/barn">
              Tilføj barn
            </Link>
          )}
        </div>
        <ChildrenBrowser children={views} viewer={viewer} />
      </section>
    </div>
  );
}
