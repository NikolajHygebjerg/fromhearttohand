"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { deleteChild, saveChild } from "@/lib/actions";
import { kr } from "@/lib/format";
import type { Sponsor } from "@/lib/types";

type Row = { name: string; amount: string };

export function ChildEditor({
  mode,
  initial,
  inApp = [],
}: {
  mode: "create" | "edit";
  initial?: {
    slug: string;
    name: string;
    born: string;
    monthly: number | null;
    missing: number | null;
    goesTo: string;
    story: string;
    photo: string | null;
    sponsors: Sponsor[];
  };
  inApp?: Sponsor[];
}) {
  const router = useRouter();
  const [createId] = useState(() => crypto.randomUUID());
  const [rows, setRows] = useState<Row[]>(
    (initial?.sponsors ?? []).map((sponsor) => ({ name: sponsor.name, amount: String(sponsor.amount) })),
  );
  const [removePhoto, setRemovePhoto] = useState(false);
  const [preview, setPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"save" | "delete" | null>(null);

  function choosePhoto(file: File | undefined) {
    if (preview) URL.revokeObjectURL(preview);
    setRemovePhoto(false);
    setPreview(file ? URL.createObjectURL(file) : null);
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending("save");
    setError(null);
    const data = new FormData(form);
    data.set("sponsors", JSON.stringify(rows));
    data.set("removePhoto", removePhoto ? "1" : "0");
    if (mode === "create") data.set("createId", createId);
    const result = await saveChild(data);
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(`/barn/${result.slug}`);
    router.refresh();
  }

  async function onDelete() {
    if (!initial) return;
    const confirmed = window.confirm(
      `Fjern ${initial.name} fra listen? Barnets dagbog og den støtte, der er tegnet her i appen, fjernes også.`,
    );
    if (!confirmed) return;
    setPending("delete");
    setError(null);
    const result = await deleteChild(initial.slug);
    setPending(null);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/");
    router.refresh();
  }

  const shownPhoto = removePhoto ? null : preview || initial?.photo || null;

  return (
    <form className="panel form-stack editor" onSubmit={onSave}>
      <p className="kicker">{mode === "create" ? "Nyt barn" : "Ret siden"}</p>
      <h1 style={{ margin: 0 }}>{mode === "create" ? "Tilføj et barn" : initial?.name}</h1>
      {mode === "edit" && <input type="hidden" name="slug" value={initial?.slug} />}

      <div className="editor-photo-row">
        {shownPhoto ? (
          <img className="editor-photo" src={shownPhoto} alt="" />
        ) : (
          <div className="editor-photo editor-photo-empty">Intet billede</div>
        )}
        <div className="form-stack">
          <label className="field">
            <span>{shownPhoto ? "Skift billede" : "Vælg billede"}</span>
            <input
              name="photo"
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={(event) => choosePhoto(event.target.files?.[0])}
            />
          </label>
          {mode === "edit" && initial?.photo && !removePhoto && (
            <button className="btn btn-ghost" type="button" onClick={() => setRemovePhoto(true)}>
              Fjern billede
            </button>
          )}
          {removePhoto && <p className="quiet">Billedet fjernes, når du gemmer.</p>}
        </div>
      </div>

      <label className="field">
        <span>Navn</span>
        <input name="name" defaultValue={initial?.name ?? ""} required />
      </label>
      <label className="field">
        <span>Født</span>
        <input name="born" defaultValue={initial?.born ?? ""} placeholder="Fx 22/02/08" />
      </label>
      <div className="editor-split">
        <label className="field">
          <span>Pr. måned</span>
          <input name="monthly" inputMode="numeric" defaultValue={initial?.monthly ?? ""} placeholder="Tomt, hvis ukendt" />
        </label>
        <label className="field">
          <span>Mangler pr. måned</span>
          <input name="missing" inputMode="numeric" defaultValue={initial?.missing ?? ""} placeholder="Tomt betyder hele beløbet" />
        </label>
      </div>
      <p className="quiet">Støtte, der tegnes her i appen, trækkes fra det manglende beløb. Et tomt beløb pr. måned skjuler bjælken.</p>
      <label className="field">
        <span>Går til</span>
        <input name="goesTo" defaultValue={initial?.goesTo === "Ikke oplyst" ? "" : (initial?.goesTo ?? "")} />
      </label>
      <label className="field">
        <span>Historie</span>
        <textarea name="story" defaultValue={initial?.story ?? ""} />
      </label>

      <div className="form-stack">
        <span className="field-label">Faddere på den offentlige side</span>
        {rows.map((row, index) => (
          <div className="sponsor-edit" key={index}>
            <input
              aria-label="Fadderens navn"
              value={row.name}
              onChange={(event) => setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, name: event.target.value } : item)))}
            />
            <input
              aria-label="Beløb pr. måned"
              inputMode="numeric"
              value={row.amount}
              onChange={(event) => setRows(rows.map((item, itemIndex) => (itemIndex === index ? { ...item, amount: event.target.value } : item)))}
            />
            <button
              className="btn btn-ghost"
              type="button"
              onClick={() => setRows(rows.filter((_, itemIndex) => itemIndex !== index))}
            >
              Fjern
            </button>
          </div>
        ))}
        <button className="btn btn-ghost" type="button" onClick={() => setRows([...rows, { name: "", amount: "" }])}>
          Tilføj fadder
        </button>
        {inApp.length > 0 && (
          <p className="quiet">
            Tegnet her i appen: {inApp.map((sponsor) => `${sponsor.name} ${kr(sponsor.amount)}`).join(", ")}. De kan ikke slettes her.
          </p>
        )}
      </div>

      {error && <p className="error">{error}</p>}
      <div className="editor-actions">
        <button className="btn btn-primary" type="submit" disabled={pending != null}>
          {pending === "save" ? "Gemmer…" : "Gem"}
        </button>
        {mode === "edit" && (
          <button className="btn btn-ghost" type="button" onClick={onDelete} disabled={pending != null}>
            {pending === "delete" ? "Fjerner…" : "Fjern fra listen"}
          </button>
        )}
      </div>
    </form>
  );
}
