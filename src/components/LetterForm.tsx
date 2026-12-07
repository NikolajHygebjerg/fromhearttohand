"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { createLetter, deleteLetter } from "@/lib/actions";

export function LetterForm({
  slug,
  childName,
  mode,
}: {
  slug: string;
  childName: string;
  mode: "sponsor" | "family";
}) {
  const router = useRouter();
  const [createId, setCreateId] = useState(() => crypto.randomUUID());
  const [error, setError] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [previews, setPreviews] = useState<string[]>([]);

  function chooseFiles(list: FileList | null) {
    previews.forEach((url) => URL.revokeObjectURL(url));
    setPreviews(
      Array.from(list ?? [])
        .slice(0, 4)
        .map((file) => URL.createObjectURL(file)),
    );
  }

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    setNote(null);
    const data = new FormData(form);
    data.set("createId", createId);
    const result = await createLetter(data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    form.reset();
    previews.forEach((url) => URL.revokeObjectURL(url));
    setPreviews([]);
    setCreateId(crypto.randomUUID());
    setNote(mode === "sponsor" ? `Beskeden er sendt til ${childName}.` : "Svaret ligger i beskederne.");
    router.refresh();
  }

  const reply = mode === "family";

  return (
    <form id="til-barnet" className={`composer${reply ? " letter-reply" : ""}`} onSubmit={onSubmit}>
      <p className="kicker">{reply ? "Svar" : "Til barnet og familien"}</p>
      <h2>{reply ? `Svar sammen med ${childName}` : `Skriv til ${childName}`}</h2>
      <p className="quiet">
        {reply
          ? "Beskeden vises som et svar fra barnet og familien. De kan ikke selv skrive."
          : "Beskeden og billederne går til barnet og familien. De ligger for sig selv, ved siden af historikken."}
      </p>
      <div className="form-stack">
        <input type="hidden" name="slug" value={slug} />
        <label className="field">
          <span>Besked</span>
          <textarea name="body" />
        </label>
        <label className="field">
          <span>Billeder, højst fire</span>
          <input name="images" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => chooseFiles(event.target.files)} />
        </label>
        {previews.length > 0 && (
          <div className="previews">
            {previews.map((url) => (
              <img key={url} src={url} alt="" />
            ))}
          </div>
        )}
        {error && <p className="error">{error}</p>}
        {note && <p className="success">{note}</p>}
        <button className={`btn ${reply ? "btn-primary" : "btn-gold"}`} type="submit" disabled={pending}>
          {pending ? "Sender…" : reply ? "Send svar" : `Send til ${childName}`}
        </button>
      </div>
    </form>
  );
}

export function DeleteLetter({ slug, id }: { slug: string; id: string }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);

  async function onDelete() {
    if (!window.confirm("Slet beskeden?")) return;
    setPending(true);
    await deleteLetter(slug, id);
    setPending(false);
    router.refresh();
  }

  return (
    <button className="admin-button" type="button" onClick={onDelete} disabled={pending}>
      {pending ? "Sletter…" : "Slet besked"}
    </button>
  );
}
