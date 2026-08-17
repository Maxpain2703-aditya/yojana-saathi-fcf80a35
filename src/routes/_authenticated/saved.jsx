import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Bookmark } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell, EmptyState, PageHeading } from "@/components/AppShell";
import { SchemeCard } from "@/components/SchemeCard";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { fetchIsAdmin, fetchProfile, fetchSavedSchemes, toggleSaveScheme } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { evaluateScheme } from "@/lib/matching";

export const Route = createFileRoute("/_authenticated/saved")({
  head: () => ({
    meta: [
      { title: "Saved schemes — Yojana Saathi" },
      {
        name: "description",
        content: "Your saved government schemes, kept in one place for quick access and tracking.",
      },
      { property: "og:title", content: "Saved schemes — Yojana Saathi" },
      { property: "og:description", content: "Quick access to the benefits you bookmarked." },
    ],
  }),
  component: SavedPage,
});

function SavedPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [busyId, setBusyId] = useState(null);

  const savedQuery = useQuery({
    queryKey: ["saved", user?.id],
    queryFn: () => fetchSavedSchemes(user.id),
    enabled: Boolean(user),
  });
  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user.id),
    enabled: Boolean(user),
  });
  const adminQuery = useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: () => fetchIsAdmin(user.id),
    enabled: Boolean(user),
  });

  const items = useMemo(
    () =>
      (savedQuery.data ?? [])
        .filter((row) => row.scheme)
        .map((row) => ({
          scheme: row.scheme,
          match: profileQuery.data ? evaluateScheme(row.scheme, profileQuery.data) : null,
        })),
    [savedQuery.data, profileQuery.data],
  );

  async function remove(schemeId) {
    setBusyId(schemeId);
    try {
      await toggleSaveScheme(user.id, schemeId, true);
      queryClient.invalidateQueries({ queryKey: ["saved", user.id] });
      toast.success("Removed from saved");
    } catch {
      toast.error("We couldn't remove this scheme. Please try again.");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <AppShell isAdmin={adminQuery.data}>
      <PageHeading title="Saved schemes" description="Benefits you bookmarked to revisit." />

      {savedQuery.isLoading ? (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-72 rounded-2xl" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Bookmark}
          title="No saved schemes yet"
          description="Explore schemes and save the ones you want to revisit."
          action={
            <Button asChild>
              <Link to="/schemes">Explore schemes</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {items.map(({ scheme, match }) => (
            <SchemeCard
              key={scheme.id}
              scheme={scheme}
              match={match}
              saved
              saving={busyId === scheme.id}
              onToggleSave={() => remove(scheme.id)}
            />
          ))}
        </div>
      )}
    </AppShell>
  );
}
