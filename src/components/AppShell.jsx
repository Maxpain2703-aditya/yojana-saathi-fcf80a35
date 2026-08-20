import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bookmark,
  ClipboardList,
  Compass,
  FileText,
  LayoutDashboard,
  LogOut,
  Shield,
  Sparkles,
  UserRound,
  Wallet,
} from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";

import { BrandMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/benefits", label: "My Benefits", icon: Wallet },
  { to: "/schemes", label: "Explore", icon: Compass },
  { to: "/saved", label: "Saved", icon: Bookmark },
  { to: "/documents", label: "Documents", icon: FileText },
  { to: "/applications", label: "Applications", icon: ClipboardList },
  { to: "/saathi-ai", label: "Saathi AI", icon: Sparkles },
  { to: "/profile", label: "Profile", icon: UserRound },
];

const MOBILE_NAV = NAV.filter((n) =>
  ["/dashboard", "/schemes", "/documents", "/applications", "/saathi-ai"].includes(n.to),
);

export function AppShell({ children, isAdmin }) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  async function handleSignOut() {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", replace: true });
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="tiranga-bar h-1 w-full" />
      <div className="mx-auto flex w-full max-w-7xl gap-6 px-4">
        <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col py-6 lg:flex">
          <Link to="/" className="rounded-lg">
            <BrandMark />
          </Link>
          <nav className="mt-8 flex flex-1 flex-col gap-1" aria-label="Dashboard">
            {NAV.map(({ to, label, icon: Icon }) => (
              <Link
                key={to}
                to={to}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                activeProps={{ className: "bg-primary-soft text-primary" }}
              >
                <Icon className="h-4.5 w-4.5" aria-hidden="true" />
                {label}
              </Link>
            ))}
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
                activeProps={{ className: "bg-navy-soft text-navy" }}
              >
                <Shield className="h-4.5 w-4.5" aria-hidden="true" />
                Admin
              </Link>
            )}
          </nav>
          <Button variant="ghost" className="justify-start gap-3" onClick={handleSignOut}>
            <LogOut className="h-4.5 w-4.5" aria-hidden="true" />
            Sign out
          </Button>
        </aside>

        <div className="min-w-0 flex-1 pb-24 pt-5 lg:pb-12">
          <div className="mb-4 flex items-center justify-between lg:hidden">
            <Link to="/" className="rounded-lg">
              <BrandMark compact />
            </Link>
            <Button variant="ghost" size="sm" onClick={handleSignOut} aria-label="Sign out">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
          {children}
        </div>
      </div>

      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur lg:hidden"
        aria-label="Mobile navigation"
      >
        <ul className="mx-auto flex max-w-md items-stretch justify-between px-2 py-1.5">
          {MOBILE_NAV.map(({ to, label, icon: Icon }) => (
            <li key={to} className="flex-1">
              <Link
                to={to}
                className="flex flex-col items-center gap-1 rounded-lg px-1 py-1.5 text-[11px] font-medium text-muted-foreground"
                activeProps={{ className: "text-primary" }}
              >
                <Icon className="h-5 w-5" aria-hidden="true" />
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
}

export function PageHeading({ title, description, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-2xl font-extrabold tracking-tight sm:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon = Compass, title, description, action }) {
  return (
    <div className="surface-card flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary-soft text-primary">
        <Icon className="h-7 w-7" aria-hidden="true" />
      </span>
      <h2 className="mt-4 text-lg font-bold">{title}</h2>
      <p className="mt-1 max-w-sm text-sm text-muted-foreground">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}
