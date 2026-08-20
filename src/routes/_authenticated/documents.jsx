import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { FileText, Loader2, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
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
import {
  deleteDocument,
  fetchDocuments,
  fetchIsAdmin,
  fetchProfile,
  saveProfile,
  updateDocument,
  uploadDocument,
} from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  ACCEPTED_MIME,
  DOC_TYPES,
  DOC_TYPE_LABEL,
  EXTRACTION_FIELDS,
  FIELD_LABEL,
  MAX_FILE_BYTES,
  STATUS_LABEL,
  buildProfileProposals,
} from "@/lib/documents";
import { extractDocument } from "@/lib/documents.functions";
import { formatINR } from "@/lib/matching";

export const Route = createFileRoute("/_authenticated/documents")({
  head: () => ({
    meta: [
      { title: "Your documents — Yojana Saathi" },
      {
        name: "description",
        content:
          "Upload certificates and let Saathi read them to fill your profile and find schemes you may be eligible for.",
      },
      { property: "og:title", content: "Your documents — Yojana Saathi" },
      {
        property: "og:description",
        content: "Upload a document and Saathi fills your profile for you.",
      },
    ],
  }),
  component: DocumentsPage,
});

const ERROR_COPY = {
  ai_unavailable: "Document analysis is temporarily unavailable.",
  rate_limited: "Too many documents right now. Please try again shortly.",
  unreadable: "Saathi couldn't confidently understand this document.",
  ai_error: "Saathi couldn't read this document just now.",
  unknown_document: "Saathi couldn't identify this document. Please pick the type yourself.",
};

function displayValue(key, value) {
  if (key === "annualIncome") return formatINR(value);
  if (typeof value === "boolean") return value ? "Yes" : "No";
  return String(value);
}

function DocumentsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const fileRef = useRef(null);
  const runExtract = useServerFn(extractDocument);

  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(null); // { doc, fields, docType }
  const [saving, setSaving] = useState(false);

  const docsQuery = useQuery({
    queryKey: ["documents", user?.id],
    queryFn: () => fetchDocuments(user.id),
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

  function openReview(doc) {
    setActive({
      doc,
      docType: doc.doc_type,
      fields: { ...(doc.extracted_data ?? {}) },
    });
  }

  async function handleFile(event) {
    const file = event.target.files?.[0];
    if (fileRef.current) fileRef.current.value = "";
    if (!file) return;

    if (!ACCEPTED_MIME.includes(file.type)) {
      toast.error("Please upload a PDF, PNG or JPG file.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      toast.error("That file is larger than 10 MB. Please upload a smaller file.");
      return;
    }

    setBusy(true);
    let doc;
    try {
      doc = await uploadDocument(user.id, file);
      queryClient.invalidateQueries({ queryKey: ["documents", user.id] });
    } catch {
      setBusy(false);
      toast.error("We couldn't upload this document. Please try again.");
      return;
    }

    await analyse(doc, /^income_certificate_demo\./i.test(file.name));
    setBusy(false);
  }

  async function analyse(doc, demo = false) {
    setBusy(true);
    try {
      const result = await runExtract({ data: { documentId: doc.id, demo } });
      queryClient.invalidateQueries({ queryKey: ["documents", user.id] });
      if (result.ok) {
        toast.success("Document understood. Please review the details.");
        openReview({
          ...doc,
          doc_type: result.docType,
          extracted_data: result.data,
          is_demo: result.isDemo,
          warnings: result.warnings,
          status: "needs_review",
        });
      } else {
        toast.error(ERROR_COPY[result.code] ?? ERROR_COPY.ai_error);
        if (result.code === "unknown_document") {
          openReview({ ...doc, doc_type: "unknown", extracted_data: {}, status: "needs_review" });
        }
      }
    } catch {
      toast.error(ERROR_COPY.ai_unavailable);
    } finally {
      setBusy(false);
    }
  }

  async function confirmReview() {
    if (!active) return;
    const { doc, docType, fields } = active;
    if (docType === "unknown") {
      toast.error("Please choose the document type first.");
      return;
    }
    setSaving(true);
    try {
      const proposals = buildProfileProposals(fields, profileQuery.data);
      const patch = {};
      for (const row of proposals) patch[row.field] = row.value;

      if (Object.keys(patch).length) await saveProfile(user.id, patch);
      await updateDocument(doc.id, {
        status: "confirmed",
        doc_type: docType,
        extracted_data: fields,
      });

      await queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      queryClient.invalidateQueries({ queryKey: ["documents", user.id] });
      setActive(null);
      toast.success("Your profile has been updated. Saathi is re-checking your benefits.");
      navigate({ to: "/benefits" });
    } catch {
      toast.error("We couldn't save these details. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function removeDoc(doc) {
    try {
      await deleteDocument(doc);
      queryClient.invalidateQueries({ queryKey: ["documents", user.id] });
      if (active?.doc?.id === doc.id) setActive(null);
      toast.success("Document deleted");
    } catch {
      toast.error("We couldn't delete this document. Please try again.");
    }
  }

  const docs = docsQuery.data ?? [];
  const reviewFields = active
    ? (EXTRACTION_FIELDS[active.docType] ?? []).filter(
        (key) => active.fields[key] !== undefined || active.docType !== "unknown",
      )
    : [];
  const proposals = active ? buildProfileProposals(active.fields, profileQuery.data) : [];

  return (
    <AppShell isAdmin={adminQuery.data}>
      <PageHeading
        title="Your documents"
        description="Upload a certificate and Saathi will read it, fill your profile and re-check your benefits."
        action={
          <Button onClick={() => fileRef.current?.click()} disabled={busy}>
            {busy ? (
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            ) : (
              <Upload className="h-4 w-4" aria-hidden="true" />
            )}
            Upload document
          </Button>
        }
      />

      <input
        ref={fileRef}
        type="file"
        accept=".pdf,.png,.jpg,.jpeg"
        className="sr-only"
        onChange={handleFile}
        aria-label="Upload a document"
      />

      {active && (
        <section className="surface-card mb-5 p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-base font-bold">Document understood</h2>
            <div className="flex items-center gap-2">
              {active.doc.is_demo && <Badge variant="secondary">DEMO DATA</Badge>}
              <Badge variant="outline">{DOC_TYPE_LABEL[active.docType]}</Badge>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label htmlFor="doc-type">Document type</Label>
              <Select
                value={active.docType}
                onValueChange={(value) => setActive((s) => ({ ...s, docType: value }))}
              >
                <SelectTrigger id="doc-type" className="mt-1.5">
                  <SelectValue placeholder="Choose type" />
                </SelectTrigger>
                <SelectContent>
                  {DOC_TYPES.filter((t) => t.value !== "unknown").map((t) => (
                    <SelectItem key={t.value} value={t.value}>
                      {t.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            {reviewFields.map((key) => (
              <div key={key}>
                <Label htmlFor={`f-${key}`}>{FIELD_LABEL[key] ?? key}</Label>
                <Input
                  id={`f-${key}`}
                  className="mt-1.5"
                  value={active.fields[key] ?? ""}
                  onChange={(e) =>
                    setActive((s) => ({ ...s, fields: { ...s.fields, [key]: e.target.value } }))
                  }
                />
              </div>
            ))}
          </div>

          {(active.doc.warnings ?? []).length > 0 && (
            <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
              {active.doc.warnings.map((w) => (
                <li key={w}>• {w}</li>
              ))}
            </ul>
          )}

          {proposals.some((p) => p.conflict) && (
            <div className="mt-4 rounded-xl bg-muted p-4 text-sm">
              <p className="font-semibold">Your document contains different values</p>
              <ul className="mt-2 space-y-1 text-muted-foreground">
                {proposals
                  .filter((p) => p.conflict)
                  .map((p) => (
                    <li key={p.field}>
                      {p.label}: currently {displayValue(p.key, p.current)} → document says{" "}
                      {displayValue(p.key, p.value)}. Edit the field above to keep your value.
                    </li>
                  ))}
              </ul>
            </div>
          )}

          <p className="mt-4 text-sm text-muted-foreground">
            Please confirm that this information is correct. Confirming updates your profile and
            re-runs the eligibility engine — results are a potential profile match, not a guarantee.
          </p>

          <div className="mt-4 flex flex-wrap gap-2">
            <Button onClick={confirmReview} disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />}
              Confirm
            </Button>
            <Button variant="outline" onClick={() => analyse(active.doc)} disabled={busy}>
              Try again
            </Button>
            <Button variant="ghost" asChild>
              <Link to="/onboarding">Enter information manually</Link>
            </Button>
            <Button variant="ghost" onClick={() => setActive(null)}>
              Cancel
            </Button>
          </div>
        </section>
      )}

      {docsQuery.isLoading ? (
        <div className="grid gap-4 sm:grid-cols-2">
          {[0, 1].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <EmptyState
          icon={FileText}
          title="No documents yet"
          description="Upload an income certificate, marksheet or residence certificate — PDF, PNG or JPG up to 10 MB."
          action={
            <Button onClick={() => fileRef.current?.click()} disabled={busy}>
              Upload document
            </Button>
          }
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {docs.map((doc) => (
            <article key={doc.id} className="surface-card flex flex-col gap-3 p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold">{doc.file_name}</p>
                  <p className="mt-1 text-xs text-muted-foreground">
                    {DOC_TYPE_LABEL[doc.doc_type] ?? doc.doc_type} ·{" "}
                    {STATUS_LABEL[doc.status] ?? doc.status}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  {doc.is_demo && <Badge variant="secondary">DEMO DATA</Badge>}
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => removeDoc(doc)}
                    aria-label={`Delete ${doc.file_name}`}
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </Button>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {doc.status === "needs_review" && (
                  <Button size="sm" onClick={() => openReview(doc)}>
                    Review details
                  </Button>
                )}
                {(doc.status === "failed" || doc.status === "uploaded") && (
                  <Button size="sm" variant="outline" onClick={() => analyse(doc)} disabled={busy}>
                    Analyse document
                  </Button>
                )}
                {doc.status === "failed" && (
                  <Button size="sm" variant="ghost" onClick={() => analyse(doc, true)}>
                    Use demo mode
                  </Button>
                )}
                {doc.status === "confirmed" && (
                  <Button size="sm" variant="ghost" asChild>
                    <Link to="/benefits">See matched benefits</Link>
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <p className="mt-6 text-xs text-muted-foreground">
        Documents are stored privately and only you can open them. We never extract or store
        Aadhaar, PAN, bank, card or PIN details.
      </p>
    </AppShell>
  );
}
