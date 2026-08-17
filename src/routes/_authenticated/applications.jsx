import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { ClipboardList, ExternalLink, Trash2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { AppShell, EmptyState, PageHeading } from "@/components/AppShell";
import { Badge } from "@/components/ui/badge";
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
import { Textarea } from "@/components/ui/textarea";
import { deleteApplication, fetchApplications, fetchIsAdmin, upsertApplication } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { APPLICATION_STATUSES } from "@/lib/constants";

export const Route = createFileRoute("/_authenticated/applications")({
  head: () => ({
    meta: [
      { title: "Application tracker — Yojana Saathi" },
      {
        name: "description",
        content:
          "Track every government scheme application you make: status, reference number, documents and expected result date.",
      },
      { property: "og:title", content: "Application tracker — Yojana Saathi" },
      {
        property: "og:description",
        content: "A personal tracker for your government benefit applications.",
      },
    ],
  }),
  component: ApplicationsPage,
});

const STATUS_TONE = {
  planning: "bg-muted text-muted-foreground",
  documents: "bg-primary-soft text-primary",
  applied: "bg-navy-soft text-navy",
  review: "bg-navy-soft text-navy",
  approved: "bg-accent-soft text-accent",
  rejected: "bg-muted text-destructive",
  received: "bg-accent-soft text-accent",
};

function ApplicationsPage() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [openId, setOpenId] = useState(null);
  const [busy, setBusy] = useState(false);

  const appsQuery = useQuery({
    queryKey: ["applications", user?.id],
    queryFn: () => fetchApplications(user.id),
    enabled: Boolean(user),
  });
  const adminQuery = useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: () => fetchIsAdmin(user.id),
    enabled: Boolean(user),
  });

  async function update(app, patch) {
    setBusy(true);
    try {
      await upsertApplication({
        id: app.id,
        user_id: user.id,
        scheme_id: app.scheme_id,
        status: app.status,
        application_date: app.application_date,
        application_number: app.application_number,
        expected_result_date: app.expected_result_date,
        notes: app.notes,
        documents: app.documents,
        ...patch,
      });
      queryClient.invalidateQueries({ queryKey: ["applications", user.id] });
    } catch {
      toast.error("We couldn't save that change. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function remove(id) {
    setBusy(true);
    try {
      await deleteApplication(id);
      queryClient.invalidateQueries({ queryKey: ["applications", user.id] });
      toast.success("Removed from your tracker");
    } catch {
      toast.error("We couldn't remove this application. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const apps = appsQuery.data ?? [];

  return (
    <AppShell isAdmin={adminQuery.data}>
      <PageHeading
        title="Application tracker"
        description="Track each application from planning to benefit received."
        action={
          <Button asChild variant="outline">
            <Link to="/schemes">Add from Explore</Link>
          </Button>
        }
      />

      {appsQuery.isLoading ? (
        <div className="space-y-4">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-32 rounded-2xl" />
          ))}
        </div>
      ) : apps.length === 0 ? (
        <EmptyState
          icon={ClipboardList}
          title="No applications tracked yet"
          description="Open any scheme and tap 'Track application' to start a timeline here."
          action={
            <Button asChild>
              <Link to="/schemes">Explore schemes</Link>
            </Button>
          }
        />
      ) : (
        <ol className="space-y-4">
          {apps.map((app) => {
            const expanded = openId === app.id;
            const docs = app.documents ?? {};
            const required = app.scheme?.documents_required ?? [];
            const done = required.filter((d) => docs[d] === "available" || docs[d] === "uploaded");
            return (
              <li key={app.id} className="surface-card p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <h2 className="text-lg font-bold leading-snug">{app.scheme?.name}</h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Updated{" "}
                      {new Date(app.updated_at).toLocaleDateString("en-IN", { dateStyle: "medium" })}
                      {" · "}
                      {done.length}/{required.length} documents ready
                    </p>
                  </div>
                  <Badge className={`rounded-full border-0 ${STATUS_TONE[app.status] ?? ""}`}>
                    {APPLICATION_STATUSES.find((s) => s.value === app.status)?.label ?? app.status}
                  </Badge>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <Select
                    value={app.status}
                    onValueChange={(v) => update(app, { status: v })}
                    disabled={busy}
                  >
                    <SelectTrigger className="w-56">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {APPLICATION_STATUSES.map((s) => (
                        <SelectItem key={s.value} value={s.value}>
                          {s.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setOpenId(expanded ? null : app.id)}
                    aria-expanded={expanded}
                  >
                    {expanded ? "Hide details" : "Details & documents"}
                  </Button>
                  {app.scheme?.official_url && (
                    <Button size="sm" variant="ghost" asChild>
                      <a href={app.scheme.official_url} target="_blank" rel="noopener noreferrer">
                        Official portal
                        <ExternalLink className="ml-1.5 h-3.5 w-3.5" aria-hidden="true" />
                      </a>
                    </Button>
                  )}
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => remove(app.id)}
                    disabled={busy}
                    aria-label="Remove application"
                  >
                    <Trash2 className="h-4 w-4 text-destructive" />
                  </Button>
                </div>

                <Timeline status={app.status} />

                {expanded && (
                  <div className="mt-5 space-y-4 border-t border-border pt-5">
                    <div className="grid gap-3 sm:grid-cols-3">
                      <Field label="Application date">
                        <Input
                          type="date"
                          defaultValue={app.application_date ?? ""}
                          onBlur={(e) => update(app, { application_date: e.target.value || null })}
                        />
                      </Field>
                      <Field label="Application number">
                        <Input
                          defaultValue={app.application_number ?? ""}
                          placeholder="Reference number"
                          onBlur={(e) =>
                            update(app, { application_number: e.target.value || null })
                          }
                        />
                      </Field>
                      <Field label="Expected result date">
                        <Input
                          type="date"
                          defaultValue={app.expected_result_date ?? ""}
                          onBlur={(e) =>
                            update(app, { expected_result_date: e.target.value || null })
                          }
                        />
                      </Field>
                    </div>
                    <Field label="Notes">
                      <Textarea
                        defaultValue={app.notes ?? ""}
                        placeholder="Anything you want to remember about this application"
                        onBlur={(e) => update(app, { notes: e.target.value || null })}
                      />
                    </Field>

                    <div>
                      <h3 className="text-sm font-semibold">Your application checklist</h3>
                      <ul className="mt-2 space-y-2">
                        {required.map((doc) => (
                          <li
                            key={doc}
                            className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-border p-3"
                          >
                            <span className="text-sm">{doc}</span>
                            <Select
                              value={docs[doc] ?? "needed"}
                              onValueChange={(v) =>
                                update(app, { documents: { ...docs, [doc]: v } })
                              }
                            >
                              <SelectTrigger className="w-44">
                                <SelectValue />
                              </SelectTrigger>
                              <SelectContent>
                                <SelectItem value="needed">Need to obtain</SelectItem>
                                <SelectItem value="available">Available</SelectItem>
                                <SelectItem value="uploaded">Submitted</SelectItem>
                              </SelectContent>
                            </Select>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </AppShell>
  );
}

function Timeline({ status }) {
  const order = ["planning", "documents", "applied", "review", "approved", "received"];
  const current = order.indexOf(status);
  return (
    <ol className="mt-5 flex items-center gap-1" aria-label="Application progress">
      {order.map((s, i) => (
        <li key={s} className="flex flex-1 flex-col items-center gap-1.5">
          <span
            className={`h-1.5 w-full rounded-full ${
              status === "rejected"
                ? "bg-muted"
                : i <= current
                  ? "bg-accent"
                  : "bg-muted"
            }`}
          />
          <span className="hidden text-[10px] text-muted-foreground sm:block">
            {APPLICATION_STATUSES.find((x) => x.value === s)?.label}
          </span>
        </li>
      ))}
    </ol>
  );
}

function Field({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
