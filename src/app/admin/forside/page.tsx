import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { SiteEditor } from "@/components/SiteEditor";
import { getSessionUser } from "@/lib/auth";
import { getSite } from "@/lib/catalog";

export const metadata: Metadata = { title: "Ret forsiden" };

export default async function EditSitePage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/forside");
  if (user.role !== "association") notFound();
  const site = await getSite();

  return (
    <article className="wrap page">
      <Link className="back" href="/">
        ← Forsiden
      </Link>
      <div className="editor-page">
        <SiteEditor site={site} />
      </div>
    </article>
  );
}
