import { createFileRoute } from "@tanstack/react-router";

import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy policy — Yojana Saathi" },
      {
        name: "description",
        content:
          "What information Yojana Saathi collects, why each field is needed for scheme matching, and how your data is protected.",
      },
      { property: "og:title", content: "Privacy policy — Yojana Saathi" },
      {
        property: "og:description",
        content: "Your profile is private to your account and used only for eligibility matching.",
      },
    ],
  }),
  component: PrivacyPage,
});

const COLLECTED = [
  ["Name, email, phone", "To create your account and contact you about your saved schemes."],
  ["Date of birth, gender", "Many schemes have age ranges or are gender-specific."],
  ["State, district, rural/urban", "State schemes and rural-only programmes depend on location."],
  ["Household income, ration card, BPL status", "Almost every welfare scheme has an income ceiling."],
  ["Education details", "Scholarships and education support have qualification requirements."],
  ["Occupation and employment status", "Farmer, student, entrepreneur and unemployment schemes."],
  ["Housing, land and household facilities", "Housing grants and agricultural schemes need these."],
  [
    "Social category, disability, ex-serviceman status",
    "Only used to match reserved-category schemes. Always optional.",
  ],
];

function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-3xl px-4 py-12">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Privacy policy</h1>
        <p className="mt-3 text-muted-foreground">
          Your profile can include sensitive personal details, so we keep the rules simple and
          strict.
        </p>

        <h2 className="mt-8 text-xl font-bold">What we collect and why</h2>
        <ul className="mt-4 divide-y divide-border">
          {COLLECTED.map(([field, why]) => (
            <li key={field} className="py-3">
              <p className="text-sm font-semibold">{field}</p>
              <p className="text-sm text-muted-foreground">{why}</p>
            </li>
          ))}
        </ul>

        <h2 className="mt-8 text-xl font-bold">What we never ask for</h2>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>Passwords other than the one that secures your own account</li>
          <li>ATM PIN, UPI PIN, CVV or full card numbers</li>
          <li>Net-banking credentials or OTPs</li>
          <li>Aadhaar numbers — we only tell you when Aadhaar is needed as a document</li>
        </ul>

        <h2 className="mt-8 text-xl font-bold">How your data is protected</h2>
        <ul className="mt-3 list-inside list-disc space-y-1 text-sm text-muted-foreground">
          <li>Authentication is handled by a managed auth provider; we never see your password.</li>
          <li>
            Row-level security means your profile, saved schemes and applications can only be read
            or changed by your own account.
          </li>
          <li>Scheme data is public; personal data never is.</li>
          <li>You can delete any saved scheme or application at any time.</li>
        </ul>

        <h2 className="mt-8 text-xl font-bold">Sharing</h2>
        <p className="mt-3 text-sm text-muted-foreground">
          We do not sell your data and we do not submit applications on your behalf. Applications
          always happen on the official government portal, using your own details.
        </p>
      </main>
      <SiteFooter />
    </div>
  );
}
