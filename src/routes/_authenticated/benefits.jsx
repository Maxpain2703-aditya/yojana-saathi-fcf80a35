import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";

import { AppShell, EmptyState, PageHeading } from "@/components/AppShell";
import { EligibilityExplainer } from "@/components/EligibilityExplainer";
import { SchemeCard } from "@/components/SchemeCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { fetchIsAdmin, fetchProfile, fetchSavedSchemes, fetchSchemes } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { matchSchemes } from "@/lib/matching";

export const Route = createFileRoute("/_authenticated/benefits")({
  head: () => ({
    meta: [
      { title: "My benefits — your personalised scheme matches | Yojana Saathi" },
      {
        name: "description",
        content:
          "Every government scheme matched to your profile, grouped into highly eligible, possibly eligible and not currently eligible, with reasons.",
      },
      { property: "og:title", content: "My benefits — Yojana Saathi" },
      {
        property: "og:description",
        content: "Your personalised list of government schemes with explained eligibility.",
      },
    ],
  }),
  component: BenefitsPage,
});

const GROUPS = [
  { key: "eligible", label: "🟢 Highly eligible" },
  { key: "possibly_eligible", label: "🟡 Possibly eligible" },
  { key: "not_eligible", label: "🔴 Not currently eligible" },
];

function BenefitsPage() {
  const { user } = useAuth();
  const [tab, setTab] = useState("eligible");
  const [openId, setOpenId] = useState(null);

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

  const matches = useMemo(
    () => (profileQuery.data ? matchSchemes(schemesQuery.data ?? [], profileQuery.data) : []),
    [schemesQuery.data, profileQuery.data],
  );
  const grouped = useMemo(() => matches.filter((m) => m.match.status === tab), [matches, tab]);
  const eligibleCount = matches.filter((m) => m.match.status !== "not_eligible").length;
  const loading = profileQuery.isLoading || schemesQuery.isLoading;

  return (
    <AppShell isAdmin={adminQuery.data}>
      <PageHeading
        title="Your personalised benefits"
        description={
          loading
            ? "Checking every scheme against your profile…"
            : `You may be eligible for ${eligibleCount} scheme${eligibleCount === 1 ? "" : "s"}`
        }
      />

      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="grid w-full grid-cols-3">
          {GROUPS.map((g) => (
            <TabsTrigger key={g.key} value={g.key} className="text-xs sm:text-sm">
              {g.label} ({matches.filter((m) => m.match.status === g.key).length})
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {loading ? (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {[0, 1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="mt-6">
          <EmptyState
            title="Nothing in this group yet"
            description="Complete more of your profile so we can check every criterion accurately."
            action={
              <Button asChild>
                <Link to="/onboarding">Update my profile</Link>
              </Button>
            }
          />
        </div>
      ) : (
        <div className="mt-6 grid gap-5 sm:grid-cols-2">
          {grouped.map(({ scheme, match }) => (
            <div key={scheme.id} className="space-y-3">
              <SchemeCard
                scheme={scheme}
                match={match}
                saved={Boolean((savedQuery.data ?? []).find((s) => s.scheme?.id === scheme.id))}
              />
              <Button
                variant="ghost"
                size="sm"
                className="w-full"
                onClick={() => setOpenId(openId === scheme.id ? null : scheme.id)}
                aria-expanded={openId === scheme.id}
              >
                {openId === scheme.id ? "Hide reasons" : "Why this result?"}
              </Button>
              {openId === scheme.id && <EligibilityExplainer match={match} compact />}
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
