import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Sparkles } from "lucide-react";
import { useMemo } from "react";
import { RadialBar, RadialBarChart, PolarAngleAxis, ResponsiveContainer } from "recharts";

import { AppShell, EmptyState } from "@/components/AppShell";
import { SchemeCard } from "@/components/SchemeCard";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchIsAdmin, fetchProfile, fetchSavedSchemes, fetchSchemes } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CATEGORY_META } from "@/lib/constants";
import { matchSchemes, profileCompletion } from "@/lib/matching";

export const Route = createFileRoute("/_authenticated/dashboard")({
  head: () => ({
    meta: [
      { title: "Your dashboard — Yojana Saathi" },
      {
        name: "description",
        content:
          "Your personalised government benefits dashboard: eligible schemes, deadlines, saved benefits and profile completion.",
      },
      { property: "og:title", content: "Your benefits dashboard — Yojana Saathi" },
      {
        property: "og:description",
        content: "See the schemes you may be eligible for, with reasons and deadlines.",
      },
    ],
  }),
  component: DashboardPage,
});

function greeting() {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}

function DashboardPage() {
  const { user } = useAuth();

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user.id),
    enabled: Boolean(user),
  });
  const schemesQuery = useQuery({ queryKey: ["schemes"], queryFn: fetchSchemes });
  const savedQuery = useQuery({
    queryKey: ["saved", user?.id],
    queryFn: () => fetchSavedSchemes(user.id),
    enabled: Boolean(user),
  });
  const adminQuery = useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: () => fetchIsAdmin(user.id),
    enabled: Boolean(user),
  });

  const profile = profileQuery.data;
  const matches = useMemo(
    () => (profile ? matchSchemes(schemesQuery.data ?? [], profile) : []),
    [schemesQuery.data, profile],
  );

  const potential = matches.filter((m) => m.match.status !== "not_eligible");
  const completion = profileCompletion(profile);

  const byCategory = useMemo(() => {
    const counts = {};
    potential.forEach(({ scheme }) => {
      counts[scheme.category_slug] = (counts[scheme.category_slug] ?? 0) + 1;
    });
    return Object.entries(counts).sort((a, b) => b[1] - a[1]);
  }, [potential]);

  const deadlines = useMemo(
    () =>
      potential
        .filter((m) => m.scheme.deadline)
        .sort((a, b) => new Date(a.scheme.deadline) - new Date(b.scheme.deadline))
        .slice(0, 4),
    [potential],
  );

  const loading = profileQuery.isLoading || schemesQuery.isLoading;
  const firstName = (profile?.full_name ?? user?.email ?? "there").split(" ")[0];

  return (
    <AppShell isAdmin={adminQuery.data}>
      <header>
        <p className="text-sm text-muted-foreground">Your Yojana Saathi</p>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">
          {greeting()}, {firstName} 👋
        </h1>
      </header>

      {loading ? (
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          <Skeleton className="h-56 rounded-2xl lg:col-span-1" />
          <Skeleton className="h-56 rounded-2xl lg:col-span-2" />
        </div>
      ) : !profile?.onboarding_complete ? (
        <div className="hero-glow surface-card mt-6 p-6">
          <h2 className="text-xl font-bold">Finish your profile to unlock your matches</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            You&apos;re {completion}% done. The more we know, the more accurate your eligibility
            results.
          </p>
          <Progress value={completion} className="mt-4 h-2" />
          <Button asChild className="mt-5">
            <Link to="/onboarding">Continue onboarding</Link>
          </Button>
        </div>
      ) : (
        <>
          <section className="mt-6 grid gap-5 lg:grid-cols-3">
            <div className="surface-card flex flex-col items-center p-6">
              <h2 className="self-start text-sm font-semibold text-muted-foreground">
                Your eligibility
              </h2>
              <div className="relative mt-2 h-44 w-44">
                <ResponsiveContainer width="100%" height="100%">
                  <RadialBarChart
                    innerRadius="76%"
                    outerRadius="100%"
                    data={[
                      {
                        name: "matches",
                        value: Math.min(100, (potential.length / Math.max(matches.length, 1)) * 100),
                      },
                    ]}
                    startAngle={90}
                    endAngle={-270}
                  >
                    <PolarAngleAxis type="number" domain={[0, 100]} tick={false} />
                    <RadialBar
                      dataKey="value"
                      cornerRadius={20}
                      fill="var(--color-chart-1)"
                      background={{ fill: "var(--color-muted)" }}
                    />
                  </RadialBarChart>
                </ResponsiveContainer>
                <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-extrabold">{potential.length}</span>
                  <span className="text-xs text-muted-foreground">potential schemes</span>
                </div>
              </div>
              <p className="mt-2 text-center text-sm text-muted-foreground">
                out of {matches.length} schemes checked
              </p>
              <Button asChild variant="outline" className="mt-4 w-full">
                <Link to="/benefits">See all matches</Link>
              </Button>
            </div>

            <div className="surface-card p-6 lg:col-span-2">
              <h2 className="text-sm font-semibold text-muted-foreground">By category</h2>
              {byCategory.length === 0 ? (
                <p className="mt-4 text-sm text-muted-foreground">
                  No matches yet — try completing more of your profile.
                </p>
              ) : (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                  {byCategory.map(([slug, count]) => {
                    const meta = CATEGORY_META[slug] ?? { label: slug, emoji: "📄" };
                    return (
                      <Link
                        key={slug}
                        to="/schemes"
                        search={{ category: slug }}
                        className="rounded-xl border border-border p-3 transition-colors hover:bg-muted/60"
                      >
                        <span className="text-xl" aria-hidden="true">
                          {meta.emoji}
                        </span>
                        <p className="mt-1 text-sm font-semibold leading-tight">{meta.label}</p>
                        <p className="text-xs text-muted-foreground">{count} schemes</p>
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="mt-6 rounded-xl bg-muted/60 p-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="font-semibold">Profile {completion}% complete</span>
                  <Link to="/profile" className="font-medium text-primary hover:underline">
                    Update
                  </Link>
                </div>
                <Progress value={completion} className="mt-2 h-2" />
                {completion < 100 && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    Complete your profile to discover more benefits.
                  </p>
                )}
              </div>
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-xl font-bold">
                <Sparkles className="h-5 w-5 text-primary" aria-hidden="true" /> Recommended for you
              </h2>
              <Link to="/benefits" className="text-sm font-medium text-primary hover:underline">
                View all
              </Link>
            </div>
            {potential.length === 0 ? (
              <EmptyState
                title="No strong matches yet"
                description="Add more detail to your profile — income, education and occupation unlock the most schemes."
                action={
                  <Button asChild>
                    <Link to="/onboarding">Update my profile</Link>
                  </Button>
                }
              />
            ) : (
              <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
                {potential.slice(0, 6).map(({ scheme, match }) => (
                  <SchemeCard
                    key={scheme.id}
                    scheme={scheme}
                    match={match}
                    saved={Boolean((savedQuery.data ?? []).find((s) => s.scheme?.id === scheme.id))}
                  />
                ))}
              </div>
            )}
          </section>

          {deadlines.length > 0 && (
            <section className="mt-8">
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <CalendarClock className="h-5 w-5 text-primary" aria-hidden="true" /> Important
                deadlines
              </h2>
              <ol className="surface-card divide-y divide-border">
                {deadlines.map(({ scheme }) => (
                  <li key={scheme.id} className="flex items-center justify-between gap-3 p-4">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold">{scheme.name}</p>
                      <p className="text-xs text-muted-foreground">
                        Closes{" "}
                        {new Date(scheme.deadline).toLocaleDateString("en-IN", {
                          dateStyle: "medium",
                        })}
                      </p>
                    </div>
                    <Button asChild size="sm" variant="outline">
                      <Link to="/schemes/$slug" params={{ slug: scheme.slug }}>
                        Open
                      </Link>
                    </Button>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </>
      )}
    </AppShell>
  );
}
