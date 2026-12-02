import type { Metadata } from "next";
import Link from "next/link";
import { LoginForm } from "@/components/LoginForm";
import { getSessionUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Log ind" };

function safeNext(value: string | undefined) {
  if (!value || !value.startsWith("/") || value.startsWith("//")) return "/min-side";
  return value;
}

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const params = await searchParams;
  const nextPath = safeNext(params.next);
  const user = await getSessionUser();

  return (
    <article className="wrap page">
      {user && (
        <p>
          Du er logget ind som {user.name}. <Link href="/min-side">Gå til min side</Link>
        </p>
      )}
      <LoginForm nextPath={nextPath} />
    </article>
  );
}
