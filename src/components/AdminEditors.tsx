"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteAppeal, deletePost, updateAppeal, updatePost } from "@/lib/actions";

export function PostEditor({
  slug,
  id,
  title,
  body,
  images,
}: {
  slug: string;
  id: string;
  title: string;
  body: string;
  images: string[];
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    const result = await updatePost(new FormData(form));
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  async function onDelete() {
    if (!window.confirm("Slet opslaget? Billederne i opslaget fjernes fra dagbogen.")) return;
    setPending(true);
    setError(null);
    const result = await deletePost(slug, id);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  if (!open) {
    return (
      <button className="admin-link admin-button" type="button" onClick={() => setOpen(true)}>
        Ret tekst og billeder
      </button>
    );
  }

  return (
    <form className="form-stack editor-inline" onSubmit={onSave}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="id" value={id} />
      <label className="field">
        <span>Overskrift</span>
        <input name="title" defaultValue={title} required />
      </label>
      <label className="field">
        <span>Tekst</span>
        <textarea name="body" defaultValue={body} required />
      </label>
      {images.length > 0 && (
        <fieldset className="image-keep">
          <legend>Billeder</legend>
          {images.map((src) => (
            <label key={src} className="check">
              <input type="checkbox" name="keepImage" value={src} defaultChecked />
              <img src={src} alt="" />
              <span>Behold</span>
            </label>
          ))}
        </fieldset>
      )}
      <label className="field">
        <span>Tilføj billeder</span>
        <input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple />
        <small className="field-hint">Forslag: 1600 × 1200 px.</small>
      </label>
      {error && <p className="error">{error}</p>}
      <div className="editor-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Gemmer…" : "Gem opslag"}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onDelete} disabled={pending}>
          Slet opslag
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)} disabled={pending}>
          Luk
        </button>
      </div>
    </form>
  );
}

export function AppealEditor({
  slug,
  id,
  title,
  body,
  extraAmount,
}: {
  slug: string;
  id: string;
  title: string;
  body: string;
  extraAmount: number | null;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    const result = await updateAppeal(new FormData(form));
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    setOpen(false);
    router.refresh();
  }

  async function onDelete() {
    if (!window.confirm("Slet beskeden til fadderne?")) return;
    setPending(true);
    setError(null);
    const result = await deleteAppeal(slug, id);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.refresh();
  }

  if (!open) {
    return (
      <button className="admin-link admin-button" type="button" onClick={() => setOpen(true)}>
        Ret besked
      </button>
    );
  }

  return (
    <form className="form-stack editor-inline" onSubmit={onSave}>
      <input type="hidden" name="slug" value={slug} />
      <input type="hidden" name="id" value={id} />
      <label className="field">
        <span>Overskrift</span>
        <input name="title" defaultValue={title} required />
      </label>
      <label className="field">
        <span>Besked</span>
        <textarea name="body" defaultValue={body} required />
      </label>
      <label className="field">
        <span>Ekstra beløb</span>
        <input name="extraAmount" inputMode="numeric" defaultValue={extraAmount ?? ""} />
      </label>
      {error && <p className="error">{error}</p>}
      <div className="editor-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Gemmer…" : "Gem besked"}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onDelete} disabled={pending}>
          Slet besked
        </button>
        <button className="btn btn-ghost" type="button" onClick={() => setOpen(false)} disabled={pending}>
          Luk
        </button>
      </div>
    </form>
  );
}
