import { createFileRoute } from "@tanstack/react-router";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DISCLAIMER } from "@/lib/constants";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of use — Yojana Saathi" },
      {
        name: "description",
        content:
          "The terms that apply when you use Yojana Saathi to discover and track government scheme eligibility.",
      },
      { property: "og:title", content: "Terms of use — Yojana Saathi" },
      {
        property: "og:description",
        content: "Informational use only; final eligibility rests with the government authority.",
      },
    ],
  }),
  component: TermsPage,
});

function TermsPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Terms of use</h1>
        <div className="mt-6 space-y-4 text-sm leading-relaxed text-muted-foreground">
          <p className="rounded-xl bg-primary-soft p-4 text-foreground">{DISCLAIMER}</p>
          <p>
            <strong className="text-foreground">Informational service.</strong> Eligibility results
            produced by Yojana Saathi are indicative and based on the information you provide plus
            published scheme criteria. They do not create any entitlement.
          </p>
          <p>
            <strong className="text-foreground">Accuracy.</strong> Scheme details change frequently.
            Entries marked DEMO DATA are illustrative. Always confirm details, deadlines and forms on
            the official government website linked on each scheme page.
          </p>
          <p>
            <strong className="text-foreground">Your account.</strong> You are responsible for the
            accuracy of the information in your profile and for keeping your login credentials safe.
          </p>
          <p>
            <strong className="text-foreground">No fees.</strong> Yojana Saathi never charges for
            discovering schemes and never collects application fees. If anyone asks you to pay us to
            &ldquo;approve&rdquo; a benefit, it is a scam.
          </p>
          <p>
            <strong className="text-foreground">Accessibility.</strong> If any part of the service is
            difficult to use with a screen reader or keyboard, tell us and we will fix it.
          </p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
