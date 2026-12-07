"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";
import { Photo } from "@/components/Portrait";
import { cancelSponsorship, updateSponsorship } from "@/lib/actions";
import { kr } from "@/lib/format";

export function SponsorCard({
  slug,
  name,
  photo,
  amount,
}: {
  slug: string;
  name: string;
  photo: string | null;
  amount: number;
}) {
  const router = useRouter();
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(String(amount));
  const [error, setError] = useState("");
  const [pending, setPending] = useState<"save" | "cancel" | null>(null);

  function openEditor() {
    setDraft(String(amount));
    setError("");
    setEditing((open) => !open);
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const next = Math.round(Number(draft));
    if (!Number.isFinite(next) || next < 50 || next > 10000) {
      setError("Beløbet skal være mellem 50 og 10.000 kr. om måneden.");
      return;
    }
    setPending("save");
    const result = await updateSponsorship(slug, next);
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setEditing(false);
    router.refresh();
  }

  async function onCancel() {
    if (!window.confirm(`Afmeld støtten til ${name}?`)) return;
    setPending("cancel");
    const result = await cancelSponsorship(slug);
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  return (
    <article className="person-card">
      <Photo src={photo} alt="" />
      <div>
        <h3>{name}</h3>
        <p>{kr(amount)} om måneden</p>
        <div className="person-actions">
          <Link className="btn btn-primary" href={`/barn/${slug}/dagbog`}>
            Åben
          </Link>
          <button className="btn btn-ghost" type="button" onClick={openEditor}>
            Ændre støttebeløb
          </button>
        </div>
        {editing && (
          <form className="support-edit" onSubmit={onSave}>
            <label className="field">
              <span>Beløb om måneden</span>
              <input inputMode="numeric" value={draft} onChange={(event) => setDraft(event.target.value)} />
            </label>
            {error && <p className="error">{error}</p>}
            <div className="person-actions">
              <button className="btn btn-primary" type="submit" disabled={pending != null}>
                {pending === "save" ? "Gemmer…" : "Gem beløb"}
              </button>
              <button className="btn btn-ghost" type="button" onClick={onCancel} disabled={pending != null}>
                {pending === "cancel" ? "Afmelder…" : "Afmeld støtte"}
              </button>
            </div>
          </form>
        )}
      </div>
    </article>
  );
}
