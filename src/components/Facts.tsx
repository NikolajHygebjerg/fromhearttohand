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
      <FundingBar
        monthly={child.monthly}
        remaining={child.remaining}
        coveredPct={child.coveredPct}
        inAppSupport={child.inAppSupport}
      />
    </>
  );
}

function FundingBar({
  monthly,
  remaining,
  coveredPct,
  inAppSupport,
}: {
  monthly: number | null;
  remaining: number | null;
  coveredPct: number | null;
  inAppSupport: number;
}) {
  if (monthly == null || remaining == null || coveredPct == null) {
    return <p className="funding-gap">Beløb til fadderstøtte er ikke oplyst.</p>;
  }

  const covered = Math.max(0, monthly - remaining);
  const width = Math.min(100, Math.max(0, coveredPct));

  return (
    <div className="funding">
      <p className="funding-summary">
        <span>
          Dækket <strong>{kr(covered)}</strong>
        </span>
        <span>
          Behov <strong>{kr(monthly)}</strong>
        </span>
      </p>
      <div
        className="funding-bar"
        role="meter"
        aria-valuemin={0}
        aria-valuemax={monthly}
        aria-valuenow={covered}
        aria-label={`Fadderstøtte: ${kr(covered)} dækket af ${kr(monthly)}`}
      >
        <span style={{ width: `${width}%` }} />
      </div>
      <p className="funding-gap">
        {remaining === 0 ? "Hele beløbet er dækket" : `Mangler ${kr(remaining)}`}
        {inAppSupport > 0 ? ` · ${kr(inAppSupport)} er tegnet her i appen` : ""}
      </p>
    </div>
  );
}
