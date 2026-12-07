import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppealEditor, PostEditor } from "@/components/AdminEditors";
import { JournalTools } from "@/components/JournalTools";
import { getSessionUser } from "@/lib/auth";
import { appealsFor, canSeeJournal, canWriteJournal, getChildView, postsFor, userSponsorships } from "@/lib/catalog";
import { formatWhen, kr, roleLabel } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const child = await getChildView(slug);
  return { title: child ? `${child.name}s dagbog` : "Dagbog" };
}

export default async function JournalPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const child = await getChildView(slug);
  if (!child) notFound();
  const user = await getSessionUser();
  const allowed = await canSeeJournal(user, child.slug);

  if (!allowed) {
    return (
      <article className="wrap page gate">
        <Link className="back" href={`/barn/${child.slug}`}>
          ← {child.name}
        </Link>
        <p className="kicker">Dagbog</p>
        <h1>{child.name}</h1>
        <p>
          {user
            ? "Din konto har ikke adgang til denne dagbog. Adgangen følger det barn, du støtter, eller den familie, du skriver for."
            : `Dagbogen er for dem, der støtter ${child.name}, og for familien og foreningen.`}
        </p>
        <div className="card-actions" style={{ maxWidth: 420 }}>
          {user && user.role !== "donor" ? (
            <Link className="btn btn-ghost" href={`/barn/${child.slug}`}>
              Læs historien
            </Link>
          ) : (
            <>
              <Link className="btn btn-primary" href={`/stoet/${child.slug}`}>
                Støt
              </Link>
              <Link className="btn btn-ghost" href={user ? "/" : `/login?next=/barn/${child.slug}/dagbog`}>
                {user ? "Til forsiden" : "Log ind"}
              </Link>
            </>
          )}
        </div>
      </article>
    );
  }

  const posts = await postsFor(child.slug);
  const appeals = await appealsFor(child.slug);
  const mine =
    user?.role === "donor"
      ? (await userSponsorships(user.id))
          .filter((item) => item.childId === child.slug)
          .reduce((sum, item) => sum + item.amount, 0)
      : 0;
  const line =
    user?.role === "donor"
      ? `Du støtter med ${kr(mine)} om måneden.`
      : user?.role === "family"
        ? "Du kan lægge historier og billeder op, som fadderne kan læse."
        : "Du kan skrive opslag og sende en direkte besked til barnets faddere.";

  return (
    <article className="wrap page">
      <Link className="back" href={`/barn/${child.slug}`}>
        ← Historien
      </Link>
      <div className="banner" style={{ marginTop: 14 }}>
        {child.photo && <img src={child.photo} alt="" />}
        <div className="banner-copy">
          <p className="kicker">Dagbog</p>
          <h1>{child.name}</h1>
          <p>{line}</p>
        </div>
      </div>

      <div className="sheet">
        <section>
          <h2>Beskeder til faddere</h2>
          {appeals.length === 0 ? (
            <p className="empty">Ingen direkte beskeder.</p>
          ) : (
            <div className="appeal-list">
              {appeals.map((appeal) => (
                <article key={appeal.id} className="appeal">
                  <div className="entry-meta">
                    {formatWhen(appeal.createdAt)} · {appeal.authorName}
                  </div>
                  <h2>{appeal.title}</h2>
                  <p>{appeal.body}</p>
                  {appeal.extraAmount != null && appeal.extraAmount > 0 && (
                    <p>
                      <strong>Der er brug for {kr(appeal.extraAmount)} ekstra.</strong>
                    </p>
                  )}
                  {user?.role === "association" && (
                    <AppealEditor
                      slug={child.slug}
                      id={appeal.id}
                      title={appeal.title}
                      body={appeal.body}
                      extraAmount={appeal.extraAmount}
                    />
                  )}
                </article>
              ))}
            </div>
          )}
        </section>

        {canWriteJournal(user, child.slug) && (
          <JournalTools slug={child.slug} canAppeal={user?.role === "association"} />
        )}

        <section>
          <h2>Historik</h2>
          {posts.length === 0 ? (
            <p className="empty">Der er endnu ingen opslag. Det nyeste vil ligge øverst.</p>
          ) : (
            <ol className="timeline">
              {posts.map((post) => (
                <li key={post.id} className="entry">
                  <div className="entry-meta">
                    <span className="role-pill">{roleLabel(post.authorRole)}</span> {formatWhen(post.createdAt)} ·{" "}
                    {post.authorName}
                  </div>
                  <h3>{post.title}</h3>
                  {post.body.split("\n\n").map((paragraph, index) => (
                    <p key={index}>{paragraph}</p>
                  ))}
                  {post.images.length > 0 && (
                    <div className={`post-images ${post.images.length > 1 ? "many" : ""}`}>
                      {post.images.map((src) => (
                        <a key={src} href={src} target="_blank" rel="noreferrer">
                          <img src={src} alt="" />
                        </a>
                      ))}
                    </div>
                  )}
                  {user?.role === "association" && (
                    <PostEditor slug={child.slug} id={post.id} title={post.title} body={post.body} images={post.images} />
                  )}
                </li>
              ))}
            </ol>
          )}
        </section>
      </div>
    </article>
  );
}
