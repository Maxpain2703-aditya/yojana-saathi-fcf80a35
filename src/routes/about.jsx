import { createFileRoute } from "@tanstack/react-router";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { DISCLAIMER } from "@/lib/constants";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About Yojana Saathi — an independent benefits discovery platform" },
      {
        name: "description",
        content:
          "Yojana Saathi helps Indian citizens discover government schemes they may be eligible for. Independent, free and not affiliated with any government department.",
      },
      { property: "og:title", content: "About Yojana Saathi" },
      {
        property: "og:description",
        content: "Why we built an independent government-benefits discovery platform for India.",
      },
    ],
  }),
  component: AboutPage,
});

function AboutPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">About Yojana Saathi</h1>
        <div className="mt-6 space-y-5 text-muted-foreground">
          <p>
            India runs thousands of welfare schemes across central, state and union territory
            governments — scholarships, pensions, housing grants, crop credit, health cover, skilling
            programmes. The support exists. The problem is discovery.
          </p>
          <p>
            Most people never learn that a scheme applies to them, or they abandon the process
            because the eligibility language is impenetrable. Yojana Saathi exists to close that gap:
            tell us about your situation once, and we&apos;ll show you what you may qualify for, why,
            what documents you&apos;ll need and where to apply.
          </p>
          <h2 className="pt-4 text-xl font-bold text-foreground">Our principles</h2>
          <ul className="list-inside list-disc space-y-2">
            <li>Explain every result — never a bare &ldquo;eligible / not eligible&rdquo;.</li>
            <li>Always link to the official government source.</li>
            <li>Collect only the information needed to match schemes.</li>
            <li>Never ask for PINs, passwords, CVV or card details.</li>
            <li>
              Mark unverified catalogue entries as <strong>DEMO DATA</strong> and show a
              &ldquo;last verified&rdquo; date on every scheme.
            </li>
          </ul>
          <h2 className="pt-4 text-xl font-bold text-foreground">Important disclaimer</h2>
          <p className="rounded-xl bg-primary-soft p-4 text-sm text-foreground">{DISCLAIMER}</p>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}
