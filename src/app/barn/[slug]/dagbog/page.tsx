import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AppealEditor, PostEditor } from "@/components/AdminEditors";
import { MailImages } from "@/components/MailImages";
import { JournalTools } from "@/components/JournalTools";
import { DeleteLetter, LetterForm } from "@/components/LetterForm";
import { getSessionUser } from "@/lib/auth";
import { appealsFor, canSeeJournal, canWriteJournal, getChildView, lettersFor, postsFor, userSponsorships } from "@/lib/catalog";
import { firstName, formatWhen, kr, roleLabel } from "@/lib/format";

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
  const letters = await lettersFor(child.slug);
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

      <div className="sheet wide">
        <div className="journal-columns">
          <section className="journal-column">
            <h2>Om {firstName(child.name)}</h2>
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
            {canWriteJournal(user, child.slug) && <JournalTools slug={child.slug} canAppeal={false} part="post" />}
          </section>

          <section className="journal-column">
            <h2>Beskeder</h2>
            {user?.role === "family" && (
              <p className="quiet">I kan læse beskederne. Svar fra barnet skrives af foreningen.</p>
            )}
            {letters.length === 0 && appeals.length === 0 ? (
              <p className="empty">Der er ingen beskeder endnu.</p>
            ) : (
              <ol className="timeline">
                {[
                  ...letters.map((letter) => ({
                    id: letter.id,
                    createdAt: letter.createdAt,
                    fromName: letter.fromName || (letter.from === "family" ? firstName(child.name) : letter.authorName),
                    toName: letter.toName || (letter.from === "family" ? "Fadder" : firstName(child.name)),
                    title: "",
                    body: letter.body,
                    images: letter.images,
                    extraAmount: null as number | null,
                    letterId: letter.id,
                    appeal: null,
                  })),
                  ...appeals.map((appeal) => ({
                    id: appeal.id,
                    createdAt: appeal.createdAt,
                    fromName: "Foreningen",
                    toName: "Faddere",
                    title: appeal.title,
                    body: appeal.body,
                    images: [] as string[],
                    extraAmount: appeal.extraAmount,
                    letterId: "",
                    appeal,
                  })),
                ]
                  .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
                  .map((item) => (
                    <li key={item.id} className="mail">
                      <p className="mail-line">
                        <span>Fra</span> {item.fromName}
                      </p>
                      <p className="mail-line">
                        <span>Til</span> {item.toName}
                      </p>
                      {item.title && <h3>{item.title}</h3>}
                      {item.body && <p className="letter-body">{item.body}</p>}
                      {item.extraAmount != null && item.extraAmount > 0 && (
                        <p>
                          <strong>Der er brug for {kr(item.extraAmount)} ekstra.</strong>
                        </p>
                      )}
                      {item.images.length > 0 && <MailImages images={item.images} />}
                      {item.letterId && user?.role === "association" && <DeleteLetter slug={child.slug} id={item.letterId} />}
                      {item.appeal && user?.role === "association" && (
                        <AppealEditor
                          slug={child.slug}
                          id={item.appeal.id}
                          title={item.appeal.title}
                          body={item.appeal.body}
                          extraAmount={item.appeal.extraAmount}
                        />
                      )}
                    </li>
                  ))}
              </ol>
            )}
            {user?.role === "donor" && <LetterForm slug={child.slug} childName={child.name} mode="sponsor" />}
            {user?.role === "association" && (
              <>
                <LetterForm slug={child.slug} childName={child.name} mode="family" />
                <JournalTools slug={child.slug} canAppeal part="appeal" />
              </>
            )}
          </section>
        </div>
      </div>
    </article>
  );
}
