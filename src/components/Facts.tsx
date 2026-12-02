import { kr } from "@/lib/format";
import type { ChildView } from "@/lib/types";

export function Facts({
  child,
}: {
  child: Pick<ChildView, "born" | "monthly" | "remaining" | "goesTo" | "coveredPct" | "inAppSupport" | "sponsors">;
}) {
  return (
    <>
      <dl className="facts">
        <div>
          <dt>Født</dt>
          <dd>{child.born}</dd>
        </div>
        {child.monthly != null && (
          <div>
            <dt>Pr. måned</dt>
            <dd>{kr(child.monthly)}</dd>
          </div>
        )}
        {child.remaining != null && (
          <div>
            <dt>Mangler</dt>
            <dd>{child.remaining === 0 ? "Dækket" : kr(child.remaining)}</dd>
          </div>
        )}
        <div>
          <dt>Går til</dt>
          <dd>{child.goesTo}</dd>
        </div>
        <div>
          <dt>Faddere</dt>
          <dd>
            {child.sponsors.length === 0 ? (
              "Ingen endnu"
            ) : (
              <ul className="sponsor-list">
                {child.sponsors.map((sponsor) => (
                  <li key={`${sponsor.name}-${sponsor.amount}`}>
                    {sponsor.name}
                    <span> {kr(sponsor.amount)}</span>
                  </li>
                ))}
              </ul>
            )}
          </dd>
        </div>
      </dl>
      {child.coveredPct != null && (
        <div className="meter" aria-hidden="true">
          <span style={{ width: `${child.coveredPct}%` }} />
        </div>
      )}
      {child.inAppSupport > 0 && (
        <p className="meter-note">{kr(child.inAppSupport)} er tegnet her i appen.</p>
      )}
    </>
  );
}
