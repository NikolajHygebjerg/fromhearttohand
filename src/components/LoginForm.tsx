"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { loginAction } from "@/lib/actions";

const demos = [
  {
    title: "Fadder",
    text: "Anna støtter allerede Fredrick og kan læse hans dagbog og beskeder.",
    email: "anna@example.dk",
    password: "fadder",
  },
  {
    title: "Familie",
    text: "Familien Obinim kan lægge historier og billeder op om Henry og Louis.",
    email: "familie.obinim@example.dk",
    password: "familie",
  },
  {
    title: "Forening",
    text: "Kan skrive opslag og sende en direkte besked til et barns faddere.",
    email: "forening@fromhearttohand.dk",
    password: "forening",
  },
];

export function LoginForm({ nextPath }: { nextPath: string }) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setError(null);
    const data = new FormData();
    data.set("email", email);
    data.set("password", password);
    const result = await loginAction(data);
    setPending(false);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(nextPath);
    router.refresh();
  }

  return (
    <div className="pay-layout">
      <form className="panel form-stack" onSubmit={onSubmit}>
        <h1 style={{ margin: 0 }}>Log ind</h1>
        <p className="quiet" style={{ margin: 0 }}>
          Log ind som fadder, som familie der får støtte, eller som foreningen. Under hvert barn ser du de muligheder, der hører til din rolle.
        </p>
        <label className="field">
          <span>E-mail</span>
          <input
            type="email"
            autoComplete="username"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label className="field">
          <span>Kode</span>
          <input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        {error && <p className="error">{error}</p>}
        <button className="btn btn-primary" type="submit" disabled={pending}>
          {pending ? "Logger ind…" : "Log ind"}
        </button>
      </form>
      <div className="form-stack">
        {demos.map((demo) => (
          <button
            key={demo.email}
            type="button"
            className="panel"
            style={{ textAlign: "left" }}
            onClick={() => {
              setEmail(demo.email);
              setPassword(demo.password);
              setError(null);
            }}
          >
            <strong>{demo.title}</strong>
            <p className="quiet" style={{ margin: "6px 0" }}>
              {demo.text}
            </p>
            <code>
              {demo.email} · {demo.password}
            </code>
          </button>
        ))}
      </div>
    </div>
  );
}
