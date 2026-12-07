import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AssociationList } from "@/components/AssociationList";
import { Photo } from "@/components/Portrait";
import { getSessionUser } from "@/lib/auth";
import { getChildViews, userSponsorships } from "@/lib/catalog";
import { readDb } from "@/lib/db";
import { formatWhen, kr } from "@/lib/format";

export const metadata: Metadata = { title: "Min side" };

export default async function AccountPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/min-side");
  const db = await readDb();
  const views = await getChildViews();

  if (user.role === "association") {
    const recent = [...db.appeals].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
    return (
      <article className="wrap page">
        <div className="account-intro">
          <p className="kicker">Foreningen</p>
          <h1>Skriv til børnene og deres faddere</h1>
          <p>
            Åbn et barn for at lægge en historie eller et billede i dagbogen, eller for at skrive direkte til de
            faddere, der støtter netop det barn.
          </p>
        </div>
        {recent.length > 0 && (
          <section className="section" style={{ paddingTop: 10 }}>
            <h2>Seneste direkte beskeder</h2>
            <div className="appeal-list">
              {recent.map((appeal) => (
                <Link key={appeal.id} href={`/barn/${appeal.childId}/dagbog`} className="appeal" style={{ color: "inherit", textDecoration: "none" }}>
                  <div className="entry-meta">
                    {formatWhen(appeal.createdAt)} · {db.children.find((child) => child.slug === appeal.childId)?.name ?? "Et barn"}
                  </div>
                  <h2>{appeal.title}</h2>
                </Link>
              ))}
            </div>
          </section>
        )}
        <AssociationList
          children={views.map((child) => ({
            slug: child.slug,
            name: child.name,
            photo: child.photo,
            line: child.remaining == null ? "Beløb ikke oplyst" : child.remaining === 0 ? "Dækket" : `Mangler ${kr(child.remaining)}`,
          }))}
        />
      </article>
    );
  }

  if (user.role === "family") {
    const mine = views.filter((child) => user.childIds.includes(child.slug));
    return (
      <article className="wrap page">
        <div className="account-intro">
          <p className="kicker">Familien</p>
          <h1>Hej {user.name}</h1>
          <p>Her kan I lægge historier og billeder op. Fadderne ser det nyeste øverst i dagbogen.</p>
        </div>
        <div className="person-grid">
          {mine.map((child) => {
            const latest = db.posts
              .filter((post) => post.childId === child.slug)
              .sort((a, b) => b.createdAt.localeCompare(a.createdAt))[0];
            return (
              <Link key={child.slug} href={`/barn/${child.slug}/dagbog#skriv`} className="person-card">
                <Photo src={child.photo} alt="" />
                <div>
                  <h3>{child.name}</h3>
                  <p>{latest ? `Seneste: ${latest.title}` : "Ingen opslag endnu"}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </article>
    );
  }

  const gifts = await userSponsorships(user.id);
  const byChild = new Map<string, number>();
  for (const gift of gifts) byChild.set(gift.childId, (byChild.get(gift.childId) ?? 0) + gift.amount);
  const supported = [...byChild.entries()].map(([slug, amount]) => ({
    child: views.find((item) => item.slug === slug),
    amount,
  }));
  const messages = db.appeals
    .filter((appeal) => byChild.has(appeal.childId))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  return (
    <article className="wrap page">
      <div className="account-intro">
        <p className="kicker">Fadder</p>
        <h1>Hej {user.name}</h1>
        <p>Her samler vi de børn, du støtter, og de beskeder foreningen har skrevet direkte til dig.</p>
      </div>

      <section className="section" style={{ paddingTop: 8 }}>
        <h2>Beskeder til dig</h2>
        {messages.length === 0 ? (
          <p className="empty">Ingen direkte beskeder lige nu.</p>
        ) : (
          <div className="appeal-list">
            {messages.map((appeal) => (
              <Link key={appeal.id} href={`/barn/${appeal.childId}/dagbog`} className="appeal" style={{ color: "inherit", textDecoration: "none" }}>
                <div className="entry-meta">
                  {formatWhen(appeal.createdAt)} · {db.children.find((child) => child.slug === appeal.childId)?.name ?? "Et barn"}
                </div>
                <h2>{appeal.title}</h2>
                <p>{appeal.body}</p>
                {appeal.extraAmount ? <p><strong>Der er brug for {kr(appeal.extraAmount)} ekstra.</strong></p> : null}
              </Link>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Børn du støtter</h2>
        {supported.length === 0 ? (
          <p className="empty">
            Du støtter ingen endnu. <Link href="/#born">Find et barn</Link>
          </p>
        ) : (
          <div className="person-grid">
            {supported.map(({ child, amount }) =>
              child ? (
                <Link key={child.slug} href={`/barn/${child.slug}/dagbog`} className="person-card">
                  <Photo src={child.photo} alt="" />
                  <div>
                    <h3>{child.name}</h3>
                    <p>{kr(amount)} om måneden</p>
                  </div>
                </Link>
              ) : null,
            )}
          </div>
        )}
      </section>
    </article>
  );
}
