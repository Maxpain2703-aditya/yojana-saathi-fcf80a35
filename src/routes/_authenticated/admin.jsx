import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";

import { AppShell, EmptyState, PageHeading } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { adminFetchAllSchemes, adminUpsertScheme, fetchIsAdmin } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { CATEGORY_META } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/admin")({
  head: () => ({
    meta: [
      { title: "Scheme administration — Yojana Saathi" },
      {
        name: "description",
        content: "Internal tools to review and manage the government schemes listed on Yojana Saathi.",
      },
      { property: "og:title", content: "Scheme administration — Yojana Saathi" },
      { property: "og:description", content: "Manage the scheme catalogue." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [query, setQuery] = useState("");
  const [busyId, setBusyId] = useState(null);

  const adminQuery = useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: () => fetchIsAdmin(user.id),
    enabled: Boolean(user),
  });
  const schemesQuery = useQuery({
    queryKey: ["admin-schemes"],
    queryFn: adminFetchAllSchemes,
    enabled: adminQuery.data === true,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = schemesQuery.data ?? [];
    if (!q) return list;
    return list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        (s.short_description ?? "").toLowerCase().includes(q) ||
        (s.category_slug ?? "").includes(q),
    );
  }, [schemesQuery.data, query]);

  async function toggleActive(scheme) {
    setBusyId(scheme.id);
    try {
      await adminUpsertScheme({ id: scheme.id, active: !scheme.active });
      await queryClient.invalidateQueries({ queryKey: ["admin-schemes"] });
      toast.success(scheme.active ? "Scheme hidden" : "Scheme published");
    } catch {
      toast.error("Only admins can change schemes.");
    } finally {
      setBusyId(null);
    }
  }

  if (adminQuery.isLoading) {
    return (
      <AppShell>
        <Skeleton className="h-40 rounded-2xl" />
      </AppShell>
    );
  }

  if (!adminQuery.data) {
    return (
      <AppShell>
        <EmptyState
          icon={ShieldAlert}
          title="Admins only"
          description="This area is limited to Yojana Saathi administrators."
        />
      </AppShell>
    );
  }

  const total = schemesQuery.data?.length ?? 0;
  const active = (schemesQuery.data ?? []).filter((s) => s.active).length;

  return (
    <AppShell isAdmin>
      <PageHeading
        title="Scheme administration"
        description={`${total} schemes in the catalogue · ${active} live`}
      />

      <div className="mb-5 max-w-md space-y-1.5">
        <Label htmlFor="admin-search">Search schemes</Label>
        <Input
          id="admin-search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by name or category"
        />
      </div>

      {schemesQuery.isLoading ? (
        <Skeleton className="h-64 rounded-2xl" />
      ) : (
        <ul className="surface-card divide-y divide-border">
          {filtered.map((scheme) => (
            <li key={scheme.id} className="flex flex-wrap items-center justify-between gap-3 p-4">
              <div className="min-w-0">
                <p className="truncate font-semibold">{scheme.name}</p>
                <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                  <Badge variant="secondary" className="rounded-full">
                    {CATEGORY_META[scheme.category_slug]?.label ?? scheme.category_slug}
                  </Badge>
                  <span>{scheme.level === "state" ? scheme.state : "Central"}</span>
                </p>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-xs text-muted-foreground">
                  {scheme.active ? "Live" : "Hidden"}
                </span>
                <Switch
                  checked={scheme.active}
                  disabled={busyId === scheme.id}
                  onCheckedChange={() => toggleActive(scheme)}
                  aria-label={`Toggle ${scheme.name}`}
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </AppShell>
  );
}
