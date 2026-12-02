import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SupportFlow } from "@/components/SupportFlow";
import { getSessionUser } from "@/lib/auth";
import { getChildView, userSponsorships } from "@/lib/catalog";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const child = await getChildView(slug);
  return { title: child ? `Støt ${child.name}` : "Støt" };
}

export default async function SupportPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const child = await getChildView(slug);
  if (!child) notFound();
  const user = await getSessionUser();
  const already =
    user?.role === "donor"
      ? (await userSponsorships(user.id))
          .filter((item) => item.childId === child.slug)
          .reduce((sum, item) => sum + item.amount, 0)
      : 0;

  return (
    <article className="wrap page">
      <Link className="back" href={`/barn/${child.slug}`}>
        ← {child.name}
      </Link>
      <SupportFlow
        child={{
          slug: child.slug,
          name: child.name,
          monthly: child.monthly,
          remaining: child.remaining,
        }}
        existingAmount={already}
        preset={user?.role === "donor" ? { name: user.name, email: user.email } : null}
      />
    </article>
  );
}
