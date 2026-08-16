import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  BookmarkCheck,
  CalendarClock,
  ExternalLink,
  FileText,
  ShieldAlert,
} from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { EligibilityExplainer } from "@/components/EligibilityExplainer";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  fetchProfile,
  fetchSavedSchemes,
  fetchSchemeBySlug,
  toggleSaveScheme,
  upsertApplication,
} from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CATEGORY_META } from "@/lib/constants";
import { evaluateScheme, formatINR } from "@/lib/matching";

export const Route = createFileRoute("/schemes/$slug")({
  head: ({ params }) => {
    const readable = params.slug.replace(/-/g, " ");
    return {
      meta: [
        { title: `${readable} — scheme details | Yojana Saathi` },
        {
          name: "description",
          content: `Eligibility, benefits, required documents and how to apply for ${readable}, with a link to the official government source.`,
        },
        { property: "og:title", content: `${readable} — Yojana Saathi` },
        {
          property: "og:description",
          content: `Check your eligibility, documents and application steps for ${readable}.`,
        },
      ],
    };
  },
  component: SchemeDetailPage,
});

function SchemeDetailPage() {
  const { slug } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [busy, setBusy] = useState(false);

  const schemeQuery = useQuery({
    queryKey: ["scheme", slug],
    queryFn: () => fetchSchemeBySlug(slug),
  });
  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user.id),
    enabled: Boolean(user),
  });
  const savedQuery = useQuery({
    queryKey: ["saved", user?.id],
    queryFn: () => fetchSavedSchemes(user.id),
    enabled: Boolean(user),
  });

  const scheme = schemeQuery.data;
  const match = useMemo(
    () => (scheme && profileQuery.data ? evaluateScheme(scheme, profileQuery.data) : null),
    [scheme, profileQuery.data],
  );
  const isSaved = Boolean((savedQuery.data ?? []).find((s) => s.scheme?.id === scheme?.id));

  async function handleSave() {
    if (!user) {
      navigate({ to: "/auth", search: { mode: "register" } });
      return;
    }
    setBusy(true);
    try {
      const nowSaved = await toggleSaveScheme(user.id, scheme.id, isSaved);
      toast.success(nowSaved ? "Saved to your benefits" : "Removed from saved");
      queryClient.invalidateQueries({ queryKey: ["saved", user.id] });
    } catch {
      toast.error("We couldn't update your saved schemes. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function handleTrack() {
    if (!user) {
      navigate({ to: "/auth", search: { mode: "register" } });
      return;
    }
    setBusy(true);
    try {
      await upsertApplication({ user_id: user.id, scheme_id: scheme.id, status: "planning" });
      queryClient.invalidateQueries({ queryKey: ["applications", user.id] });
      toast.success("Added to your application tracker");
      navigate({ to: "/applications" });
    } catch {
      toast.error("We couldn't add this to your tracker. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  if (schemeQuery.isLoading) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-4xl px-4 py-10">
          <Skeleton className="h-10 w-2/3" />
          <Skeleton className="mt-4 h-40 w-full rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!scheme) {
    return (
      <div className="min-h-screen bg-background">
        <SiteHeader />
        <div className="mx-auto max-w-2xl px-4 py-20 text-center">
          <h1 className="text-2xl font-bold">Scheme not found</h1>
          <p className="mt-2 text-muted-foreground">
            This scheme may have been deactivated or the link is incorrect.
          </p>
          <Button asChild className="mt-6">
            <Link to="/schemes">Back to all schemes</Link>
          </Button>
        </div>
        <SiteFooter />
      </div>
    );
  }

  const cat = CATEGORY_META[scheme.category_slug] ?? { label: scheme.category_slug, emoji: "📄" };

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-4 py-8">
        <Link
          to="/schemes"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All schemes
        </Link>

        <header className="hero-glow surface-card mt-4 p-6">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary" className="rounded-full">
              <span aria-hidden="true">{cat.emoji}</span> {cat.label}
            </Badge>
            <Badge variant="outline" className="rounded-full capitalize">
              {scheme.government_level === "central" ? "Central Government" : `${scheme.state}`}
            </Badge>
            {scheme.is_demo && (
              <Badge variant="outline" className="rounded-full border-primary text-primary">
                DEMO DATA
              </Badge>
            )}
          </div>
          <h1 className="mt-3 text-3xl font-extrabold tracking-tight sm:text-4xl">{scheme.name}</h1>
          <p className="mt-3 max-w-3xl text-muted-foreground">{scheme.description}</p>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Stat label="Potential benefit" value={scheme.benefit_amount ?? "See details"} />
            <Stat label="Benefit type" value={scheme.benefit_type ?? "—"} />
            <Stat
              label="Deadline"
              value={
                scheme.deadline
                  ? new Date(scheme.deadline).toLocaleDateString("en-IN", { dateStyle: "medium" })
                  : "Open / rolling"
              }
            />
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            <Button onClick={handleSave} disabled={busy} variant={isSaved ? "secondary" : "default"}>
              {isSaved ? (
                <BookmarkCheck className="mr-2 h-4 w-4" aria-hidden="true" />
              ) : (
                <Bookmark className="mr-2 h-4 w-4" aria-hidden="true" />
              )}
              {isSaved ? "Saved" : "Save scheme"}
            </Button>
            <Button variant="outline" onClick={handleTrack} disabled={busy}>
              Track application
            </Button>
            {scheme.official_url && (
              <Button asChild variant="outline">
                <a href={scheme.official_url} target="_blank" rel="noopener noreferrer">
                  Official website
                  <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                </a>
              </Button>
            )}
          </div>
        </header>

        <div className="mt-6 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            <Section title="Who can benefit?">
              <p className="text-sm leading-relaxed text-muted-foreground">
                {scheme.benefits ?? scheme.description}
              </p>
            </Section>

            <Section title="Eligibility criteria">
              <ul className="grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
                <Criterion
                  label="Age"
                  value={
                    scheme.min_age || scheme.max_age
                      ? `${scheme.min_age ?? "any"} – ${scheme.max_age ?? "no upper limit"}`
                      : "No age condition"
                  }
                />
                <Criterion
                  label="Income ceiling"
                  value={scheme.income_limit ? formatINR(scheme.income_limit) : "Not specified"}
                />
                <Criterion label="Gender" value={scheme.gender ?? "Any"} />
                <Criterion label="Area" value={scheme.area_requirement ?? "Rural or urban"} />
                <Criterion
                  label="Occupation"
                  value={scheme.occupation?.join(", ") ?? "Any occupation"}
                />
                <Criterion
                  label="Education"
                  value={scheme.education_requirement?.replace("-", " ") ?? "No requirement"}
                />
                <Criterion
                  label="Social category"
                  value={scheme.category_requirement?.join(", ").toUpperCase() ?? "All categories"}
                />
                <Criterion
                  label="Special conditions"
                  value={
                    [
                      scheme.farmer_required && "Farming household",
                      scheme.student_required && "Currently studying",
                      scheme.disability_required && "Disability certificate",
                    ]
                      .filter(Boolean)
                      .join(", ") || "None"
                  }
                />
              </ul>
            </Section>

            <Section title="How to apply">
              <ol className="space-y-3">
                {(scheme.application_process ?? []).map((step, i) => (
                  <li key={step} className="flex gap-3">
                    <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">
                      {i + 1}
                    </span>
                    <span className="pt-1 text-sm text-muted-foreground">{step}</span>
                  </li>
                ))}
              </ol>
              {scheme.official_url && (
                <Button asChild className="mt-5">
                  <a href={scheme.official_url} target="_blank" rel="noopener noreferrer">
                    Apply on the official portal
                    <ExternalLink className="ml-2 h-4 w-4" aria-hidden="true" />
                  </a>
                </Button>
              )}
            </Section>
          </div>

          <aside className="space-y-6">
            {user ? (
              match ? (
                <EligibilityExplainer match={match} compact />
              ) : (
                <div className="surface-card p-5">
                  <h2 className="text-base font-bold">Complete your profile</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Finish onboarding to see a personalised eligibility explanation for this scheme.
                  </p>
                  <Button asChild className="mt-4 w-full">
                    <Link to="/onboarding">Complete profile</Link>
                  </Button>
                </div>
              )
            ) : (
              <div className="surface-card p-5">
                <h2 className="text-base font-bold">See if you qualify</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Create a free profile to get a personalised eligibility breakdown for this scheme.
                </p>
                <Button asChild className="mt-4 w-full">
                  <Link to="/auth" search={{ mode: "register" }}>
                    Check my eligibility
                  </Link>
                </Button>
              </div>
            )}

            <Section title="Your document checklist" icon={FileText}>
              <ul className="space-y-2">
                {(scheme.documents_required ?? []).map((doc) => (
                  <li key={doc} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <BadgeCheck className="h-4 w-4 text-accent" aria-hidden="true" />
                    {doc}
                  </li>
                ))}
              </ul>
              <p className="mt-3 text-xs text-muted-foreground">
                Never share PINs, passwords or card details with anyone claiming to help you apply.
              </p>
            </Section>

            <Section title="Source & verification" icon={CalendarClock}>
              <dl className="space-y-2 text-sm text-muted-foreground">
                <div>
                  <dt className="font-medium text-foreground">Department</dt>
                  <dd>{scheme.department ?? "—"}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Official source</dt>
                  <dd>{scheme.official_source ?? "—"}</dd>
                </div>
                <div>
                  <dt className="font-medium text-foreground">Last verified</dt>
                  <dd>
                    {scheme.last_verified
                      ? new Date(scheme.last_verified).toLocaleDateString("en-IN", {
                          dateStyle: "medium",
                        })
                      : "Not verified yet"}
                  </dd>
                </div>
              </dl>
            </Section>

            <div className="surface-card border-primary/40 p-5">
              <h2 className="flex items-center gap-2 text-base font-bold">
                <ShieldAlert className="h-4 w-4 text-primary" aria-hidden="true" /> Disclaimer
              </h2>
              <p className="mt-2 text-xs leading-relaxed text-muted-foreground">
                Yojana Saathi is an independent platform, not a government body. Details may change.
                Final eligibility and approval are determined solely by the relevant government
                authority — always confirm on the official website.
              </p>
            </div>
          </aside>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Section({ title, icon: Icon, children }) {
  return (
    <section className="surface-card p-5">
      <h2 className="flex items-center gap-2 text-lg font-bold">
        {Icon && <Icon className="h-4.5 w-4.5 text-primary" aria-hidden="true" />}
        {title}
      </h2>
      <div className="mt-3">{children}</div>
    </section>
  );
}

function Stat({ label, value }) {
  return (
    <div className="rounded-xl bg-muted/60 p-3">
      <p className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </p>
      <p className="mt-0.5 text-sm font-bold">{value}</p>
    </div>
  );
}

function Criterion({ label, value }) {
  return (
    <li className="rounded-lg border border-border p-3">
      <span className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground">
        {label}
      </span>
      <span className="mt-0.5 block text-sm capitalize text-foreground">{value}</span>
    </li>
  );
}
