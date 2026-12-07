"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createAppeal, createPost } from "@/lib/actions";

export function JournalTools({
  slug,
  canAppeal,
  part = "all",
}: {
  slug: string;
  canAppeal: boolean;
  part?: "all" | "post" | "appeal";
}) {
  const router = useRouter();
  const [postError, setPostError] = useState<string | null>(null);
  const [postNote, setPostNote] = useState<string | null>(null);
  const [appealError, setAppealError] = useState<string | null>(null);
  const [appealNote, setAppealNote] = useState<string | null>(null);
  const [pending, setPending] = useState<"post" | "appeal" | null>(null);
  const [previews, setPreviews] = useState<string[]>([]);

  function chooseFiles(list: FileList | null) {
    previews.forEach((url) => URL.revokeObjectURL(url));
    const next = Array.from(list ?? [])
      .slice(0, 4)
      .map((file) => URL.createObjectURL(file));
    setPreviews(next);
  }

  async function onPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending("post");
    setPostError(null);
    setPostNote(null);
    const result = await createPost(new FormData(form));
    setPending(null);
    if (!result.ok) {
      setPostError(result.error);
      return;
    }
    form.reset();
    previews.forEach((url) => URL.revokeObjectURL(url));
    setPreviews([]);
    setPostNote("Opslaget ligger øverst.");
    router.refresh();
  }

  async function onAppeal(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending("appeal");
    setAppealError(null);
    setAppealNote(null);
    const result = await createAppeal(new FormData(form));
    setPending(null);
    if (!result.ok) {
      setAppealError(result.error);
      return;
    }
    form.reset();
    const count = result.donorCount ?? 0;
    setAppealNote(
      count > 0
        ? `Beskeden er synlig for ${count} ${count === 1 ? "fadder" : "faddere"}.`
        : "Beskeden er gemt. Der er ingen faddere endnu, så den venter til nogen støtter barnet.",
    );
    router.refresh();
  }

  return (
    <div className="form-stack" id={part === "appeal" ? undefined : "skriv"}>
      {canAppeal && part !== "post" && (
        <form id="besked" className="composer" onSubmit={onAppeal} style={{ background: "var(--gold-soft)", boxShadow: "none" }}>
          <p className="kicker">Kun til dette barns faddere</p>
          <h2>Skriv til faddere</h2>
          <p className="quiet">
            Brug den, når der er brug for mere støtte, for eksempel ved sygdom. Den vises under Beskeder, fra foreningen.
          </p>
          <div className="form-stack">
            <input type="hidden" name="slug" value={slug} />
            <label className="field">
              <span>Overskrift</span>
              <input name="title" required />
            </label>
            <label className="field">
              <span>Besked</span>
              <textarea name="body" required />
            </label>
            <label className="field">
              <span>Ekstra beløb, hvis I beder om det (valgfrit)</span>
              <input name="extraAmount" inputMode="numeric" />
            </label>
            {appealError && <p className="error">{appealError}</p>}
            {appealNote && <p className="success">{appealNote}</p>}
            <button className="btn btn-gold" type="submit" disabled={pending != null}>
              {pending === "appeal" ? "Sender…" : "Send til faddere"}
            </button>
          </div>
        </form>
      )}

      {part !== "appeal" && <form id="opslag" className="composer" onSubmit={onPost}>
        <p className="kicker">Dagbog</p>
        <h2>Nyt opslag</h2>
        <p className="quiet">Historier og billeder kan læses af barnets faddere. Det nyeste ligger øverst under Om.</p>
        <div className="form-stack">
          <input type="hidden" name="slug" value={slug} />
          <label className="field">
            <span>Overskrift</span>
            <input name="title" required />
          </label>
          <label className="field">
            <span>Historie</span>
            <textarea name="body" required />
          </label>
          <label className="field">
            <span>Billeder, højst fire</span>
            <input
              name="images"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={(event) => chooseFiles(event.target.files)}
            />
            <small className="field-hint">Forslag: 1600 × 1200 px.</small>
          </label>
          {previews.length > 0 && (
            <div className="previews">
              {previews.map((url) => (
                <img key={url} src={url} alt="" />
              ))}
            </div>
          )}
          {postError && <p className="error">{postError}</p>}
          {postNote && <p className="success">{postNote}</p>}
          <button className="btn btn-primary" type="submit" disabled={pending != null}>
            {pending === "post" ? "Gemmer…" : "Gem opslag"}
          </button>
        </div>
      </form>}
    </div>
  );
}
