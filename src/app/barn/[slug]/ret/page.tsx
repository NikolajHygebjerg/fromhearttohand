import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChildEditor } from "@/components/ChildEditor";
import { getSessionUser } from "@/lib/auth";
import { getChildView } from "@/lib/catalog";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const child = await getChildView(slug);
  return { title: child ? `Ret ${child.name}` : "Ret barn" };
}

export default async function EditChildPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const user = await getSessionUser();
  if (!user) redirect(`/login?next=/barn/${slug}/ret`);
  if (user.role !== "association") notFound();
  const child = await getChildView(slug);
  if (!child) notFound();

  return (
    <article className="wrap page">
      <Link className="back" href={`/barn/${child.slug}`}>
        ← {child.name}
      </Link>
      <div className="editor-page">
        <ChildEditor
          mode="edit"
          inApp={child.inAppSponsors}
          initial={{
            slug: child.slug,
            name: child.name,
            born: child.born,
            monthly: child.monthly,
            missing: child.missing,
            goesTo: child.goesTo,
            story: child.story,
            photo: child.photo,
            sponsors: child.publishedSponsors,
          }}
        />
      </div>
    </article>
  );
}
