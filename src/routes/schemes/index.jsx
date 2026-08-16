import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, SlidersHorizontal } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { EmptyState } from "@/components/AppShell";
import { SchemeCard } from "@/components/SchemeCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchProfile, fetchSavedSchemes, fetchSchemes, toggleSaveScheme } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CATEGORY_META, STATES } from "@/lib/constants";
import { evaluateScheme } from "@/lib/matching";

export const Route = createFileRoute("/schemes/")({
  validateSearch: (search) => ({
    q: typeof search.q === "string" ? search.q : "",
    category: typeof search.category === "string" ? search.category : "all",
    state: typeof search.state === "string" ? search.state : "all",
    level: typeof search.level === "string" ? search.level : "all",
    sort: typeof search.sort === "string" ? search.sort : "best",
  }),
  head: () => ({
    meta: [
      { title: "Explore government schemes — Yojana Saathi" },
      {
        name: "description",
        content:
          "Search and filter Indian government schemes by category, state, benefit type and deadline. Scholarships, farmer support, housing, healthcare and more.",
      },
      { property: "og:title", content: "Explore government schemes — Yojana Saathi" },
      {
        property: "og:description",
        content: "Search central and state schemes by category, state and eligibility.",
      },
    ],
  }),
  component: ExplorePage,
});

function ExplorePage() {
  const search = Route.useSearch();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showFilters, setShowFilters] = useState(false);
  const [savingId, setSavingId] = useState(null);

  const schemesQuery = useQuery({ queryKey: ["schemes"], queryFn: fetchSchemes });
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

  const savedIds = useMemo(
    () => new Set((savedQuery.data ?? []).map((s) => s.scheme?.id)),
    [savedQuery.data],
  );

  function update(patch) {
    navigate({ to: "/schemes", search: { ...search, ...patch }, replace: true });
  }

  const results = useMemo(() => {
    const list = schemesQuery.data ?? [];
    const q = search.q.trim().toLowerCase();
    const filtered = list.filter((s) => {
      if (search.category !== "all" && s.category_slug !== search.category) return false;
      if (search.level !== "all" && s.government_level !== search.level) return false;
      if (search.state !== "all" && s.state && s.state !== search.state) return false;
      if (q) {
        const hay =
          `${s.name} ${s.description} ${s.category_slug} ${s.benefits ?? ""} ${s.state ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const withMatch = filtered.map((s) => ({
      scheme: s,
      match: profileQuery.data ? evaluateScheme(s, profileQuery.data) : null,
    }));

    const sorted = [...withMatch];
    if (search.sort === "deadline") {
      sorted.sort((a, b) => {
        if (!a.scheme.deadline) return 1;
        if (!b.scheme.deadline) return -1;
        return new Date(a.scheme.deadline) - new Date(b.scheme.deadline);
      });
    } else if (search.sort === "recent") {
      sorted.sort((a, b) => new Date(b.scheme.created_at) - new Date(a.scheme.created_at));
    } else if (search.sort === "name") {
      sorted.sort((a, b) => a.scheme.name.localeCompare(b.scheme.name));
    } else {
      sorted.sort((a, b) => (b.match?.percent ?? 0) - (a.match?.percent ?? 0));
    }
    return sorted;
  }, [schemesQuery.data, profileQuery.data, search]);

  async function handleToggle(schemeId) {
    if (!user) {
      toast.info("Create a free account to save schemes.");
      navigate({ to: "/auth", search: { mode: "register" } });
      return;
    }
    setSavingId(schemeId);
    try {
      const nowSaved = await toggleSaveScheme(user.id, schemeId, savedIds.has(schemeId));
      toast.success(nowSaved ? "Saved to your benefits" : "Removed from saved");
      queryClient.invalidateQueries({ queryKey: ["saved", user.id] });
    } catch {
      toast.error("We couldn't update your saved schemes. Please try again.");
    } finally {
      setSavingId(null);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl px-4 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Explore schemes</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Search central and state government programmes. Sign in to see how well each one matches
          your profile.
        </p>

        <div className="surface-card mt-7 p-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                aria-hidden="true"
              />
              <Input
                aria-label="Search schemes"
                value={search.q}
                onChange={(e) => update({ q: e.target.value })}
                placeholder="Try 'scholarship', 'farmer', 'housing', 'women'"
                className="h-11 pl-9"
              />
            </div>
            <Button
              variant="outline"
              className="h-11 sm:w-auto"
              onClick={() => setShowFilters((v) => !v)}
              aria-expanded={showFilters}
            >
              <SlidersHorizontal className="mr-2 h-4 w-4" aria-hidden="true" />
              Filters
            </Button>
          </div>

          {showFilters && (
            <div className="mt-4 grid gap-3 border-t border-border pt-4 sm:grid-cols-2 lg:grid-cols-4">
              <FilterSelect
                label="Category"
                value={search.category}
                onChange={(v) => update({ category: v })}
                options={[
                  { value: "all", label: "All categories" },
                  ...Object.entries(CATEGORY_META).map(([value, m]) => ({
                    value,
                    label: `${m.emoji} ${m.label}`,
                  })),
                ]}
              />
              <FilterSelect
                label="Government level"
                value={search.level}
                onChange={(v) => update({ level: v })}
                options={[
                  { value: "all", label: "Central & State" },
                  { value: "central", label: "Central" },
                  { value: "state", label: "State / UT" },
                ]}
              />
              <FilterSelect
                label="State"
                value={search.state}
                onChange={(v) => update({ state: v })}
                options={[
                  { value: "all", label: "All states" },
                  ...STATES.map((s) => ({ value: s, label: s })),
                ]}
              />
              <FilterSelect
                label="Sort by"
                value={search.sort}
                onChange={(v) => update({ sort: v })}
                options={[
                  { value: "best", label: "Best match" },
                  { value: "deadline", label: "Deadline soon" },
                  { value: "recent", label: "Recently added" },
                  { value: "name", label: "A–Z" },
                ]}
              />
            </div>
          )}
        </div>

        <p className="mt-6 text-sm font-medium text-muted-foreground" aria-live="polite">
          {schemesQuery.isLoading ? "Loading schemes…" : `${results.length} schemes found`}
        </p>

        {schemesQuery.isError && (
          <div className="surface-card mt-4 p-6 text-center">
            <p className="text-sm text-muted-foreground">
              Something went wrong while loading schemes.
            </p>
            <Button className="mt-3" onClick={() => schemesQuery.refetch()}>
              Try again
            </Button>
          </div>
        )}

        {schemesQuery.isLoading ? (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {[0, 1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-72 rounded-2xl" />
            ))}
          </div>
        ) : results.length === 0 ? (
          <div className="mt-4">
            <EmptyState
              title="No schemes match your filters"
              description="Try a different keyword, or clear the filters to see everything in the catalogue."
              action={
                <Button
                  onClick={() =>
                    update({ q: "", category: "all", state: "all", level: "all", sort: "best" })
                  }
                >
                  Clear filters
                </Button>
              }
            />
          </div>
        ) : (
          <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {results.map(({ scheme, match }) => (
              <SchemeCard
                key={scheme.id}
                scheme={scheme}
                match={match}
                saved={savedIds.has(scheme.id)}
                saving={savingId === scheme.id}
                onToggleSave={() => handleToggle(scheme.id)}
              />
            ))}
          </div>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function FilterSelect({ label, value, onChange, options }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
