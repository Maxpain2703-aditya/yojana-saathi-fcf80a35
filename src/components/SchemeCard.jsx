import { Link } from "@tanstack/react-router";
import { Bookmark, BookmarkCheck, CalendarClock, Landmark } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CATEGORY_META } from "@/lib/constants";
import { STATUS_META } from "@/lib/matching";

export function MatchPill({ match }) {
  if (!match) return null;
  const meta = STATUS_META[match.status];
  const tone =
    meta.tone === "success"
      ? "bg-accent-soft text-accent"
      : meta.tone === "warning"
        ? "bg-primary-soft text-primary"
        : "bg-muted text-muted-foreground";
  return (
    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${tone}`}>
      {meta.dot} {match.percent}% · {meta.label}
    </span>
  );
}

export function SchemeCard({ scheme, match, saved, onToggleSave, saving }) {
  const cat = CATEGORY_META[scheme.category_slug] ?? { label: scheme.category_slug, emoji: "📄" };

  return (
    <article className="surface-card group flex h-full flex-col p-5 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]">
      <div className="flex items-start justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="rounded-full">
            <span aria-hidden="true">{cat.emoji}</span> {cat.label}
          </Badge>
          <Badge variant="outline" className="rounded-full capitalize">
            <Landmark className="mr-1 h-3 w-3" aria-hidden="true" />
            {scheme.government_level === "central" ? "Central" : (scheme.state ?? "State")}
          </Badge>
        </div>
        {onToggleSave && (
          <button
            type="button"
            onClick={onToggleSave}
            disabled={saving}
            aria-pressed={Boolean(saved)}
            aria-label={saved ? "Remove from saved schemes" : "Save scheme"}
            className="rounded-lg p-1.5 text-muted-foreground transition-colors hover:bg-muted hover:text-primary disabled:opacity-50"
          >
            {saved ? (
              <BookmarkCheck className="h-5 w-5 text-primary" />
            ) : (
              <Bookmark className="h-5 w-5" />
            )}
          </button>
        )}
      </div>

      <h3 className="mt-3 text-lg font-bold leading-snug">{scheme.name}</h3>
      <p className="mt-1.5 line-clamp-3 text-sm text-muted-foreground">{scheme.description}</p>

      <div className="mt-4 rounded-xl bg-muted/60 p-3">
        <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
          Potential benefit
        </p>
        <p className="text-base font-bold text-accent">{scheme.benefit_amount ?? "See details"}</p>
      </div>

      {match && (
        <div className="mt-3">
          <MatchPill match={match} />
        </div>
      )}

      {scheme.deadline && (
        <p className="mt-3 flex items-center gap-1.5 text-xs font-medium text-primary">
          <CalendarClock className="h-3.5 w-3.5" aria-hidden="true" />
          Closes {new Date(scheme.deadline).toLocaleDateString("en-IN", { dateStyle: "medium" })}
        </p>
      )}

      <div className="mt-5 flex gap-2 pt-1">
        <Button asChild size="sm" className="flex-1">
          <Link to="/schemes/$slug" params={{ slug: scheme.slug }}>
            View details
          </Link>
        </Button>
        {onToggleSave && (
          <Button size="sm" variant="outline" onClick={onToggleSave} disabled={saving}>
            {saved ? "Saved" : "Save"}
          </Button>
        )}
      </div>
    </article>
  );
}
