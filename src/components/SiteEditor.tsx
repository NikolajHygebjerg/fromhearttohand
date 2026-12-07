"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { saveSite } from "@/lib/actions";
import type { SiteContent } from "@/lib/types";

const slots = ["Det store billede", "Billede 2", "Billede 3", "Billede 4"];

export function SiteEditor({ site }: { site: SiteContent }) {
  const router = useRouter();
  const [removed, setRemoved] = useState([false, false, false, false]);
  const [previews, setPreviews] = useState<(string | null)[]>([null, null, null, null]);
  const [logoRemoved, setLogoRemoved] = useState(false);
  const [logoPreview, setLogoPreview] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  function chooseSlot(index: number, file: File | undefined) {
    setPreviews((current) => {
      const previous = current[index];
      if (previous) URL.revokeObjectURL(previous);
      const next = [...current];
      next[index] = file ? URL.createObjectURL(file) : null;
      return next;
    });
    setRemoved((current) => current.map((item, itemIndex) => (itemIndex === index ? false : item)));
  }

  function chooseLogo(file: File | undefined) {
    if (logoPreview) URL.revokeObjectURL(logoPreview);
    setLogoRemoved(false);
    setLogoPreview(file ? URL.createObjectURL(file) : null);
  }

  async function onSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    setPending(true);
    setError(null);
    const data = new FormData(form);
    data.set("removeLogo", logoRemoved ? "1" : "0");
    removed.forEach((item, index) => data.set(`remove${index}`, item ? "1" : "0"));
    const result = await saveSite(data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push("/");
    router.refresh();
  }

  const shownLogo = logoRemoved ? null : logoPreview || site.logo;

  return (
    <form className="panel form-stack editor" onSubmit={onSave}>
      <p className="kicker">Forsiden</p>
      <h1 style={{ margin: 0 }}>Tekst og billeder</h1>
      <p className="quiet">Tallene på forsiden regnes ud fra børnene. Her retter du teksten under dem, billederne ved siden af teksten, logoet og sidefoden.</p>

      <label className="field">
        <span>Linje over overskriften</span>
        <input name="kicker" defaultValue={site.kicker} />
      </label>
      <label className="field">
        <span>Overskrift</span>
        <textarea name="title" defaultValue={site.title} required />
      </label>
      <label className="field">
        <span>Tekst</span>
        <textarea name="lead" defaultValue={site.lead} rows={6} />
      </label>
      <p className="quiet">En e-mailadresse i teksten bliver et link.</p>
      <div className="editor-split">
        <label className="field">
          <span>Tekst under antal børn</span>
          <input name="statChildren" defaultValue={site.statChildren} />
        </label>
        <label className="field">
          <span>Tekst under dem, der mangler støtte</span>
          <input name="statNeeding" defaultValue={site.statNeeding} />
        </label>
      </div>
      <label className="field">
        <span>Tekst under beløbet</span>
        <input name="statGap" defaultValue={site.statGap} />
      </label>

      <div className="form-stack">
        <span className="field-label">Billeder ved siden af teksten</span>
        <div className="site-photos">
          {slots.map((label, index) => {
            const current = removed[index] ? null : previews[index] || site.heroPhotos[index];
            return (
              <div className="site-slot" key={label}>
                {current ? <img src={current} alt="" /> : <div className="editor-photo editor-photo-empty">Intet billede</div>}
                <input type="hidden" name={`current${index}`} value={site.heroPhotos[index] ?? ""} />
                <label className="field">
                  <span>{current ? `Skift ${label.toLowerCase()}` : label}</span>
                  <input
                    name={`photo${index}`}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={(event) => chooseSlot(index, event.target.files?.[0])}
                  />
                </label>
                {site.heroPhotos[index] && !removed[index] && !previews[index] && (
                  <button className="btn btn-ghost" type="button" onClick={() => setRemoved(removed.map((item, itemIndex) => (itemIndex === index ? true : item)))}>
                    Fjern billede
                  </button>
                )}
                {removed[index] && <p className="quiet">Billedet fjernes, når du gemmer.</p>}
              </div>
            );
          })}
        </div>
      </div>

      <label className="field">
        <span>Overskrift over børnene</span>
        <input name="sectionTitle" defaultValue={site.sectionTitle} required />
      </label>
      <label className="field">
        <span>Tekst over børnene</span>
        <textarea name="sectionIntro" defaultValue={site.sectionIntro} rows={4} />
      </label>

      <div className="editor-photo-row">
        {shownLogo ? <img className="editor-logo" src={shownLogo} alt="" /> : <div className="editor-photo editor-photo-empty">Intet logo</div>}
        <div className="form-stack">
          <input type="hidden" name="currentLogo" value={site.logo ?? ""} />
          <label className="field">
            <span>{shownLogo ? "Skift logo" : "Vælg logo"}</span>
            <input name="logo" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => chooseLogo(event.target.files?.[0])} />
          </label>
          {site.logo && !logoRemoved && !logoPreview && (
            <button className="btn btn-ghost" type="button" onClick={() => setLogoRemoved(true)}>
              Fjern logo
            </button>
          )}
          {logoRemoved && <p className="quiet">Logoet fjernes, når du gemmer. Navnet står i stedet.</p>}
        </div>
      </div>

      <label className="field">
        <span>Navn i sidefoden</span>
        <input name="footerTitle" defaultValue={site.footerTitle} />
      </label>
      <label className="field">
        <span>Adresse</span>
        <textarea name="footerAddress" defaultValue={site.footerAddress} rows={2} />
      </label>
      <label className="field">
        <span>E-mail</span>
        <input name="footerEmail" type="email" defaultValue={site.footerEmail} />
      </label>
      <label className="field">
        <span>Note i sidefoden</span>
        <textarea name="footerNote" defaultValue={site.footerNote} rows={2} />
      </label>

      {error && <p className="error">{error}</p>}
      <div className="editor-actions">
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Gemmer…" : "Gem"}
        </button>
      </div>
    </form>
  );
}
