"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createSupport } from "@/lib/actions";
import { kr } from "@/lib/format";
import type { SupportResult } from "@/lib/types";

type ChildBits = {
  slug: string;
  name: string;
  monthly: number | null;
  remaining: number | null;
};

export function SupportFlow({
  child,
  preset,
  existingAmount,
}: {
  child: ChildBits;
  preset: { name: string; email: string } | null;
  existingAmount: number;
}) {
  const router = useRouter();
  const rest = child.remaining && child.remaining > 0 ? Math.max(50, child.remaining) : null;
  const suggestions = [
    rest ? { label: `Dæk resten · ${kr(rest)}`, value: rest } : null,
    child.monthly && child.monthly >= 50 ? { label: `Hele beløbet · ${kr(child.monthly)}`, value: child.monthly } : null,
    { label: "100 kr.", value: 100 },
    { label: "150 kr.", value: 150 },
  ].filter((item): item is { label: string; value: number } => item != null);
  const unique = suggestions.filter((item, index) => suggestions.findIndex((other) => other.value === item.value) === index);

  const [step, setStep] = useState<"form" | "pay" | "done">("form");
  const [already] = useState(existingAmount);
  const [amount, setAmount] = useState(rest ?? 100);
  const [name, setName] = useState(preset?.name ?? "");
  const [email, setEmail] = useState(preset?.email ?? "");
  const [phone, setPhone] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [result, setResult] = useState<Extract<SupportResult, { ok: true }> | null>(null);

  function continueToPay(event: FormEvent) {
    event.preventDefault();
    setError(null);
    if (name.trim().length < 2) return setError("Skriv dit navn.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      return setError("Skriv en gyldig e-mail. Den bliver dit login.");
    }
    if (!/^\d{8}$/.test(phone.replace(/\s+/g, ""))) return setError("Mobilnummeret skal være 8 cifre.");
    if (amount < 50) return setError("Det mindste beløb er 50 kr. om måneden.");
    if (!agreed) return setError("Bekræft aftalen for at gå videre.");
    setStep("pay");
  }

  async function approve() {
    setPending(true);
    setError(null);
    await new Promise((resolve) => setTimeout(resolve, 650));
    const response = await createSupport({
      slug: child.slug,
      name,
      email,
      phone,
      amount,
    });
    setPending(false);
    if (!response.ok) {
      setError(response.error);
      setStep("form");
      return;
    }
    setResult(response);
    setStep("done");
    router.refresh();
  }

  if (step === "done" && result) {
    return (
      <section className="panel receipt">
        <p className="kicker">Aftale oprettet</p>
        <h2 style={{ margin: 0 }}>Du støtter {result.childName}</h2>
        <p>
          Demonstrationen er godkendt. Der er ikke trukket penge. Din fadderkonto er klar, så du kan læse dagbogen.
        </p>
        <div className="secret">
          <div>Login: {result.email}</div>
          {result.password ? (
            <div>
              Kode: <code>{result.password}</code>
            </div>
          ) : (
            <div>Du er logget ind på den konto, der allerede bruger den e-mail.</div>
          )}
        </div>
        {result.password && <p className="demo-note">Gem koden. Den vises kun denne ene gang.</p>}
        <Link className="btn btn-primary" href={`/barn/${result.slug}/dagbog`}>
          Gå til dagbogen
        </Link>
      </section>
    );
  }

  return (
    <div className="pay-layout">
      {step === "form" ? (
        <form className="panel form-stack" onSubmit={continueToPay}>
          <div>
            <p className="kicker">Månedlig støtte</p>
            <h1 style={{ margin: "0 0 8px" }}>Støt {child.name}</h1>
            <p className="quiet" style={{ margin: 0 }}>
              Næste trin ligner en MobilePay-betalingsaftale. Det er en dummy: der oprettes en fadderkonto, og der trækkes ingen penge.
            </p>
          </div>
          {preset && (
            <p className="demo-note" style={{ margin: 0 }}>
              Du er logget ind som {preset.email}. Aftalen knyttes til den konto.
            </p>
          )}
          {already > 0 && (
            <p className="demo-note" style={{ margin: 0 }}>
              Du støtter allerede med {kr(already)} om måneden. En ny aftale lægges oveni.
            </p>
          )}
          <div>
            <span className="field">
              <span>Beløb hver måned</span>
            </span>
            <div className="chips" role="group" aria-label="Vælg beløb">
              {unique.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  className="chip"
                  aria-pressed={amount === item.value}
                  onClick={() => setAmount(item.value)}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>
          <label className="field">
            <span>Eller skriv et beløb</span>
            <input
              inputMode="numeric"
              value={amount}
              onChange={(event) => setAmount(Number(event.target.value))}
              min={50}
            />
          </label>
          <label className="field">
            <span>Dit navn</span>
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" />
          </label>
          <label className="field">
            <span>E-mail, bruges som login</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              autoComplete="email"
              readOnly={preset != null}
            />
          </label>
          <label className="field">
            <span>Mobilnummer til MobilePay</span>
            <input
              inputMode="numeric"
              autoComplete="tel"
              placeholder="8 cifre"
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>
          <label className="check">
            <input type="checkbox" checked={agreed} onChange={(event) => setAgreed(event.target.checked)} />
            <span>Jeg vil oprette en månedlig betalingsaftale på {kr(amount || 0)} til {child.name}.</span>
          </label>
          {error && <p className="error">{error}</p>}
          <button className="btn btn-primary" type="submit">
            Gå til MobilePay
          </button>
        </form>
      ) : (
        <div className="panel">
          <button type="button" className="back" onClick={() => setStep("form")} style={{ background: "none", border: 0, padding: 0 }}>
            ← Ret oplysningerne
          </button>
          <div className="pay-phone" style={{ marginTop: 16 }}>
            <div className="mp-mark">MobilePay</div>
            <p className="mp-kind">Betalingsaftale</p>
            <strong>From Heart to Hand</strong>
            <p style={{ margin: "4px 0" }}>{child.name}</p>
            <p className="mp-amount">{kr(amount)}/md.</p>
            <p style={{ marginTop: 0 }}>Fra {phone}</p>
            {error && <p className="error">{error}</p>}
            <button className="btn" type="button" onClick={approve} disabled={pending}>
              {pending ? "Godkender…" : "Godkend"}
            </button>
          </div>
          <p className="demo-note">Der åbnes ikke en rigtig MobilePay-app, og der hæves ingen penge.</p>
        </div>
      )}
      <aside className="story-box">
        <p className="kicker">Det får du</p>
        <h2>En adgang til {child.name}</h2>
        <p>
          Når aftalen er godkendt, kan du logge ind og følge dagbogen. Familien og foreningen lægger historier og billeder op.
          Nyeste opslag ligger øverst.
        </p>
        <p className="quiet">Foreningen kan også skrive direkte til dig, hvis der bliver brug for ekstra hjælp.</p>
      </aside>
    </div>
  );
}
