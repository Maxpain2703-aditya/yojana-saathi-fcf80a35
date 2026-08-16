import { Link, createFileRoute } from "@tanstack/react-router";
import {
  ArrowRight,
  BellRing,
  BookmarkCheck,
  FileText,
  Languages,
  ListChecks,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";

import heroImage from "@/assets/hero-illustration.png";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { CATEGORY_META, DISCLAIMER } from "@/lib/constants";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Yojana Saathi — Find the government benefits you're eligible for" },
      {
        name: "description",
        content:
          "Tell Yojana Saathi a little about yourself and discover Indian government schemes, subsidies, scholarships and support programmes that may match your situation.",
      },
      { property: "og:title", content: "Yojana Saathi — Your Benefits. Your Rights. Your Saathi." },
      {
        property: "og:description",
        content:
          "Discover central and state government schemes you may be eligible for, with clear explanations of why you qualify.",
      },
    ],
  }),
  component: LandingPage,
});

const STEPS = [
  {
    icon: UserPlus,
    title: "Create your profile",
    text: "Sign up free in under a minute. Your data stays private to you.",
  },
  {
    icon: ListChecks,
    title: "Tell us about your situation",
    text: "A short guided wizard asks only what is relevant to you.",
  },
  {
    icon: Sparkles,
    title: "Saathi analyses eligibility",
    text: "Your profile is compared against structured scheme criteria.",
  },
  {
    icon: FileText,
    title: "Discover your benefits",
    text: "See matches, reasons, documents needed and how to apply.",
  },
];

const WHY = [
  {
    icon: Sparkles,
    title: "Personalised recommendations",
    text: "Matches ranked for your age, income, work, education and location.",
  },
  {
    icon: ListChecks,
    title: "Explainable eligibility",
    text: "Every result tells you exactly why you may or may not qualify.",
  },
  {
    icon: Languages,
    title: "Central + State schemes",
    text: "Architecture supports central, state and union territory programmes.",
  },
  {
    icon: FileText,
    title: "Application guidance",
    text: "Step-by-step instructions and a link to the official portal.",
  },
  {
    icon: BookmarkCheck,
    title: "Saved schemes & tracker",
    text: "Keep a personal benefits wallet and track every application.",
  },
  {
    icon: BellRing,
    title: "Deadline awareness",
    text: "See closing dates upfront so you never miss a window.",
  },
];

const STATS = [
  { value: "18+", label: "Schemes in the catalogue" },
  { value: "12", label: "Benefit categories" },
  { value: "36", label: "States & UTs supported" },
  { value: "100%", label: "Explainable results" },
];

const FAQS = [
  {
    q: "What is Yojana Saathi?",
    a: "Yojana Saathi is a free discovery platform that compares what you tell us about yourself against the published eligibility criteria of government schemes, so you can find support you may be entitled to.",
  },
  {
    q: "Is Yojana Saathi a government website?",
    a: "No. Yojana Saathi is an independent information and discovery platform. It is not a government department and is not affiliated with the Government of India. We always link to the official source.",
  },
  {
    q: "How does eligibility matching work?",
    a: "Each scheme stores structured criteria — age range, income ceiling, occupation, education, location and special conditions. We score your profile against them. Hard requirements always override the score, so a high score can never make you 'eligible' for something you clearly do not qualify for.",
  },
  {
    q: "Is my information safe?",
    a: "Your profile is stored against your account with row-level security, so only you can read or change it. We never ask for passwords, ATM PINs, UPI PINs, CVV or full card details.",
  },
  {
    q: "Can I apply directly through Yojana Saathi?",
    a: "No. Applications always happen on the official government portal. We give you the checklist, the steps and a direct link, and you can track your application here.",
  },
  {
    q: "Are state government schemes included?",
    a: "Yes. Schemes are tagged as central, state or union territory, and you can filter by your state. The catalogue is designed to be expanded with verified data.",
  },
];

function LandingPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      <main>
        {/* Hero */}
        <section className="hero-glow relative overflow-hidden">
          <div className="mx-auto grid w-full max-w-6xl items-center gap-10 px-4 py-14 md:py-20 lg:grid-cols-2">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-semibold text-muted-foreground shadow-[var(--shadow-soft)]">
                <span className="h-2 w-2 rounded-full bg-accent" aria-hidden="true" />
                Independent · Free · Built for India
              </span>
              <h1 className="mt-5 text-4xl font-extrabold leading-[1.08] tracking-tight sm:text-5xl">
                Find the Government Benefits{" "}
                <span className="text-primary">You&apos;re Eligible For.</span>
              </h1>
              <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                Tell Yojana Saathi a little about yourself. We&apos;ll help you discover government
                schemes, subsidies, scholarships and support programmes that may match your
                situation.
              </p>
              <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="lg" className="h-12 px-6 text-base">
                  <Link to="/auth" search={{ mode: "register" }}>
                    Find My Schemes
                    <ArrowRight className="ml-1 h-4 w-4" aria-hidden="true" />
                  </Link>
                </Button>
                <Button asChild size="lg" variant="outline" className="h-12 px-6 text-base">
                  <Link to="/schemes">Explore Schemes</Link>
                </Button>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">
                In a hurry?{" "}
                <Link to="/simulator" className="font-semibold text-primary hover:underline">
                  Try the 60-second eligibility check
                </Link>{" "}
                — no account needed.
              </p>
            </div>

            <div className="relative">
              <img
                src={heroImage}
                alt="Indian citizens discovering government benefits on a mobile app"
                width={1280}
                height={960}
                className="mx-auto w-full max-w-xl drop-shadow-xl"
              />
            </div>
          </div>
        </section>

        {/* Stats */}
        <section aria-label="Platform statistics" className="border-y border-border bg-card/60">
          <div className="mx-auto grid w-full max-w-6xl grid-cols-2 gap-6 px-4 py-10 md:grid-cols-4">
            {STATS.map((s) => (
              <div key={s.label} className="text-center">
                <p className="text-3xl font-extrabold tracking-tight text-primary sm:text-4xl">
                  {s.value}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{s.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it works */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16" id="how-it-works">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">How it works</h2>
          <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
            Four simple steps from &ldquo;I don&apos;t know what I qualify for&rdquo; to a clear,
            personal list of benefits.
          </p>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <li key={s.title} className="surface-card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary">
                  <s.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <p className="mt-4 text-xs font-bold uppercase tracking-wide text-muted-foreground">
                  Step {i + 1}
                </p>
                <h3 className="mt-1 text-lg font-bold">{s.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>

        {/* Categories */}
        <section className="bg-muted/40 py-16">
          <div className="mx-auto w-full max-w-6xl px-4">
            <h2 className="text-center text-3xl font-extrabold tracking-tight">
              Benefits across every part of life
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-center text-muted-foreground">
              Browse by category or let Saathi surface what fits you.
            </p>
            <div className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {Object.entries(CATEGORY_META).map(([slug, meta]) => (
                <Link
                  key={slug}
                  to="/schemes"
                  search={{ category: slug }}
                  className="surface-card group flex items-center gap-3 p-4 transition-all hover:-translate-y-0.5 hover:shadow-[var(--shadow-lift)]"
                >
                  <span className="text-2xl" aria-hidden="true">
                    {meta.emoji}
                  </span>
                  <span className="text-sm font-semibold leading-tight">{meta.label}</span>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Why */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">Why Yojana Saathi?</h2>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {WHY.map((w) => (
              <div key={w.title} className="surface-card p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent">
                  <w.icon className="h-5 w-5" aria-hidden="true" />
                </span>
                <h3 className="mt-4 text-lg font-bold">{w.title}</h3>
                <p className="mt-1.5 text-sm text-muted-foreground">{w.text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* FAQ */}
        <section className="mx-auto w-full max-w-3xl px-4 pb-16">
          <h2 className="text-center text-3xl font-extrabold tracking-tight">
            Frequently asked questions
          </h2>
          <Accordion type="single" collapsible className="mt-8">
            {FAQS.map((f) => (
              <AccordionItem key={f.q} value={f.q}>
                <AccordionTrigger className="text-left text-base font-semibold">
                  {f.q}
                </AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-muted-foreground">
                  {f.a}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* CTA */}
        <section className="mx-auto w-full max-w-6xl px-4 pb-4">
          <div className="hero-glow surface-card flex flex-col items-center px-6 py-12 text-center">
            <ShieldCheck className="h-10 w-10 text-accent" aria-hidden="true" />
            <h2 className="mt-4 text-3xl font-extrabold tracking-tight">
              Your benefits are waiting to be claimed
            </h2>
            <p className="mt-2 max-w-xl text-muted-foreground">
              Thousands of crores in government support go unclaimed each year simply because people
              don&apos;t know a scheme exists. Let&apos;s change that.
            </p>
            <Button asChild size="lg" className="mt-6 h-12 px-7 text-base">
              <Link to="/auth" search={{ mode: "register" }}>
                Create your free profile
              </Link>
            </Button>
            <p className="mt-6 max-w-2xl text-xs text-muted-foreground">{DISCLAIMER}</p>
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
