"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChildActions } from "./ChildActions";
import { Facts } from "./Facts";
import { Photo } from "./Portrait";
import { kr } from "@/lib/format";
import type { Viewer } from "@/lib/child-actions";
import type { ChildView } from "@/lib/types";

type Filter = "alle" | "mangler" | "daekket";

export function ChildrenBrowser({ children, viewer }: { children: ChildView[]; viewer: Viewer | null }) {
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("alle");

  const shown = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return children.filter((child) => {
      if (needle && !child.name.toLowerCase().includes(needle)) return false;
      if (filter === "mangler") return (child.remaining ?? 0) > 0;
      if (filter === "daekket") return child.remaining === 0;
      return true;
    });
  }, [children, query, filter]);

  return (
    <>
      <div className="tools">
        <label className="field search">
          <span>Søg på navn</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Fx Kingsley eller Liane"
          />
        </label>
        <div className="filters" role="group" aria-label="Filtrér børn">
          {(
            [
              ["alle", "Alle"],
              ["mangler", "Mangler støtte"],
              ["daekket", "Dækket"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              className="filter"
              aria-pressed={filter === id}
              onClick={() => setFilter(id)}
            >
              {label}
            </button>
          ))}
        </div>
        <p className="result-count">
          {shown.length} {shown.length === 1 ? "barn" : "børn"}
        </p>
      </div>

      {shown.length === 0 ? (
        <p className="empty">Ingen børn matcher søgningen.</p>
      ) : (
        <div className="grid">
          {shown.map((child) => (
            <article key={child.slug} className="child-card">
              <Link href={`/barn/${child.slug}/dagbog`} className="shot" tabIndex={-1} aria-hidden="true">
                <Photo src={child.photo} alt="" />
                {child.remaining != null && child.remaining > 0 && (
                  <span className="badge">Mangler {kr(child.remaining)}</span>
                )}
              </Link>
              <div className="card-body">
                <h2>
                  <Link href={`/barn/${child.slug}/dagbog`} style={{ color: "inherit", textDecoration: "none" }}>
                    {child.name}
                  </Link>
                </h2>
                <Facts child={child} />
                <ChildActions viewer={viewer} slug={child.slug} place="card" />
              </div>
            </article>
          ))}
        </div>
      )}
    </>
  );
}
