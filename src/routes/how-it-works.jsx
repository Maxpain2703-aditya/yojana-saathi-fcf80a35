import { Link, createFileRoute } from "@tanstack/react-router";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How eligibility matching works — Yojana Saathi" },
      {
        name: "description",
        content:
          "See exactly how Yojana Saathi compares your profile against structured government scheme criteria and explains every eligibility result.",
      },
      { property: "og:title", content: "How Yojana Saathi matches you to schemes" },
      {
        property: "og:description",
        content: "A transparent, explainable scoring system with hard eligibility rules.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const SCORING = [
  ["Income within the scheme ceiling", "20 points"],
  ["Age inside the eligible range", "15 points"],
  ["State / government level match", "15 points"],
  ["Occupation match", "15 points"],
  ["Education requirement met", "10 points"],
  ["Gender condition", "5 points"],
  ["Rural / urban condition", "5 points"],
  ["Special conditions (category, farmer, student, disability)", "15 points"],
];

function HowItWorksPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">How it works</h1>
        <p className="mt-3 text-muted-foreground">
          Yojana Saathi doesn&apos;t guess. Every scheme in our catalogue stores structured
          eligibility criteria, and your profile is compared field by field against them.
        </p>

        <section className="surface-card mt-8 p-6">
          <h2 className="text-xl font-bold">1. A profile, not a form dump</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Onboarding is a seven-step wizard that adapts to you. Say you&apos;re a farmer and we
            ask about land and irrigation. Say you&apos;re a student and we ask about your course
            instead. You can save and continue later at any point.
          </p>
        </section>

        <section className="surface-card mt-5 p-6">
          <h2 className="text-xl font-bold">2. Transparent scoring</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            Each criterion carries a weight. The points you earn are normalised into a match
            percentage.
          </p>
          <ul className="mt-4 divide-y divide-border">
            {SCORING.map(([label, points]) => (
              <li key={label} className="flex items-center justify-between gap-4 py-2.5 text-sm">
                <span className="text-muted-foreground">{label}</span>
                <span className="font-semibold">{points}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="surface-card mt-5 p-6">
          <h2 className="text-xl font-bold">3. Hard rules always win</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            A high score can never make you eligible for something you clearly don&apos;t qualify
            for. If a pension scheme requires age 60 and you are 25, the result is{" "}
            <strong>Not currently eligible</strong> no matter how well everything else matches.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            <Tone tone="accent" title="🟢 Highly eligible" text="Strong match on every criterion." />
            <Tone
              tone="primary"
              title="🟡 Possibly eligible"
              text="You appear to qualify, but documents or extra conditions apply."
            />
            <Tone
              tone="muted"
              title="🔴 Not currently eligible"
              text="A hard requirement isn't met — and we tell you which one."
            />
          </div>
        </section>

        <section className="surface-card mt-5 p-6">
          <h2 className="text-xl font-bold">4. Every result is explained</h2>
          <p className="mt-2 text-sm text-muted-foreground">
            You always see a &ldquo;Why you may qualify&rdquo; list and a &ldquo;What may be
            missing&rdquo; list, plus the exact documents you&apos;ll need and a link to the
            official government source.
          </p>
        </section>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button asChild size="lg">
            <Link to="/auth" search={{ mode: "register" }}>
              Find my schemes
            </Link>
          </Button>
          <Button asChild size="lg" variant="outline">
            <Link to="/simulator">Try the quick check</Link>
          </Button>
        </div>
      </main>
      <SiteFooter />
    </div>
  );
}

function Tone({ tone, title, text }) {
  const bg =
    tone === "accent" ? "bg-accent-soft" : tone === "primary" ? "bg-primary-soft" : "bg-muted";
  return (
    <div className={`rounded-xl p-4 ${bg}`}>
      <p className="text-sm font-bold">{title}</p>
      <p className="mt-1 text-xs text-muted-foreground">{text}</p>
    </div>
  );
}
