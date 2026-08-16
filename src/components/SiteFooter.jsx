import { Link } from "@tanstack/react-router";

import { BrandMark } from "@/components/Logo";
import { DISCLAIMER } from "@/lib/constants";

const LINKS = [
  { to: "/about", label: "About" },
  { to: "/how-it-works", label: "How It Works" },
  { to: "/schemes", label: "Explore Schemes" },
  { to: "/privacy", label: "Privacy Policy" },
  { to: "/terms", label: "Terms" },
  { to: "/simulator", label: "Quick Check" },
];

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card/60">
      <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-12 md:grid-cols-[1.4fr_1fr]">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-md text-sm text-muted-foreground">
            Your Benefits. Your Rights. Your Saathi. Discover the government schemes, subsidies and
            support programmes you may be eligible for.
          </p>
        </div>
        <nav aria-label="Footer">
          <h2 className="text-sm font-semibold">Explore</h2>
          <ul className="mt-4 grid grid-cols-2 gap-2 text-sm">
            {LINKS.map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-muted-foreground hover:text-foreground">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border px-4 py-6">
        <p className="mx-auto max-w-6xl text-xs leading-relaxed text-muted-foreground">
          <span className="font-semibold text-foreground">Not an official government website.</span>{" "}
          {DISCLAIMER}
        </p>
      </div>
    </footer>
  );
}
