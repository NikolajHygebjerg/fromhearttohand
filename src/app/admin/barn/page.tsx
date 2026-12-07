import type { Metadata } from "next";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { ChildEditor } from "@/components/ChildEditor";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Tilføj barn" };

export default async function NewChildPage() {
  const user = await getSessionUser();
  if (!user) redirect("/login?next=/admin/barn");
  if (user.role !== "association") notFound();

  return (
    <article className="wrap page">
      <Link className="back" href="/#born">
        ← Alle børn
      </Link>
      <div className="editor-page">
        <ChildEditor mode="create" />
      </div>
    </article>
  );
}
