import { AlertCircle, Check, HelpCircle } from "lucide-react";

import { STATUS_META } from "@/lib/matching";

export function EligibilityExplainer({ match, compact = false }) {
  if (!match) return null;
  const meta = STATUS_META[match.status];

  return (
    <div className="surface-card p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className={compact ? "text-base font-bold" : "text-lg font-bold"}>Your eligibility</h2>
        <span className="rounded-full bg-muted px-3 py-1 text-sm font-semibold">
          {meta.dot} {meta.label} · {match.percent}% match
        </span>
      </div>

      {match.reasons.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-accent">Why you may qualify</h3>
          <ul className="mt-2 space-y-1.5">
            {match.reasons.map((r) => (
              <li key={r} className="flex gap-2 text-sm text-muted-foreground">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                <span>{r}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {match.gaps.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-primary">What may be missing</h3>
          <ul className="mt-2 space-y-1.5">
            {match.gaps.map((g) => (
              <li key={g} className="flex gap-2 text-sm text-muted-foreground">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                <span>{g}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {match.unknowns.length > 0 && (
        <div className="mt-4">
          <h3 className="text-sm font-semibold text-navy">Complete these to be sure</h3>
          <ul className="mt-2 space-y-1.5">
            {match.unknowns.map((u) => (
              <li key={u} className="flex gap-2 text-sm text-muted-foreground">
                <HelpCircle className="mt-0.5 h-4 w-4 shrink-0 text-navy" aria-hidden="true" />
                <span>{u}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      <p className="mt-4 border-t border-border pt-3 text-xs text-muted-foreground">
        This is an informational estimate. Final eligibility is decided by the relevant government
        authority — always verify on the official source.
      </p>
    </div>
  );
}
