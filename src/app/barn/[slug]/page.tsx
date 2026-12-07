import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChildActions } from "@/components/ChildActions";
import { Facts } from "@/components/Facts";
import { Photo } from "@/components/Portrait";
import { getSessionUser } from "@/lib/auth";
import { getChildView, userSponsorships } from "@/lib/catalog";
import type { Viewer } from "@/lib/child-actions";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const child = await getChildView(slug);
  return { title: child ? child.name : "Barn" };
}

export default async function StoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const child = await getChildView(slug);
  if (!child) notFound();
  const user = await getSessionUser();
  const viewer: Viewer | null = user
    ? {
        role: user.role,
        childIds: user.childIds,
        sponsoredIds: user.role === "donor" ? (await userSponsorships(user.id)).map((item) => item.childId) : [],
      }
    : null;
  const paragraphs = child.story.split("\n\n");

  return (
    <article className="wrap page">
      <Link className="back" href="/#born">
        ← Alle børn
      </Link>
      <div className="story-layout">
        <div>
          <div className="story-photo">
            <Photo src={child.photo} alt={child.name} />
          </div>
        </div>
        <div className="story-copy">
          <p className="kicker">Historien</p>
          <h1>{child.name}</h1>
          <div className="prose">
            {child.story.trim() ? (
              paragraphs.filter((paragraph) => paragraph.trim()).map((paragraph, index) => <p key={index}>{paragraph}</p>)
            ) : (
              <p className="quiet">Historien er ikke skrevet endnu.</p>
            )}
          </div>
          <div className="story-box">
            <Facts child={child} />
            <ChildActions viewer={viewer} slug={child.slug} place="story" childName={child.name} />
          </div>
        </div>
      </div>
    </article>
  );
}
