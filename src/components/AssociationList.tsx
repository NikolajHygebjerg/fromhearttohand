"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Photo } from "./Portrait";

export function AssociationList({
  children,
}: {
  children: { slug: string; name: string; photo: string | null; line: string }[];
}) {
  const [query, setQuery] = useState("");
  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return children.filter((child) => !needle || child.name.toLowerCase().includes(needle));
  }, [children, query]);

  return (
    <div className="form-stack">
      <label className="field search">
        <span>Find et barn</span>
        <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Skriv et navn" />
      </label>
      <div className="person-grid">
        {shown.map((child) => (
          <Link key={child.slug} href={`/barn/${child.slug}/dagbog#skriv`} className="person-card">
            <Photo src={child.photo} alt="" />
            <div>
              <h3>{child.name}</h3>
              <p>{child.line}</p>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}
