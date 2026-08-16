import { Link, createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { BrandMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { lovable } from "@/integrations/lovable/index";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/lib/auth-context";
import { STATES, TAGLINE } from "@/lib/constants";

export const Route = createFileRoute("/auth")({
  validateSearch: (search) => ({
    mode: search.mode === "register" ? "register" : "login",
  }),
  head: () => ({
    meta: [
      { title: "Sign in or create your account — Yojana Saathi" },
      {
        name: "description",
        content:
          "Create your free Yojana Saathi profile to discover the Indian government schemes and benefits you may be eligible for.",
      },
      { property: "og:title", content: "Sign in to Yojana Saathi" },
      {
        property: "og:description",
        content: "Your Benefits. Your Rights. Your Saathi.",
      },
    ],
  }),
  component: AuthPage,
});

const registerSchema = z
  .object({
    fullName: z.string().trim().min(2, "Please enter your full name").max(100),
    email: z.string().trim().email("Enter a valid email address").max(255),
    password: z.string().min(8, "Password must be at least 8 characters").max(72),
    confirm: z.string(),
    phone: z
      .string()
      .trim()
      .regex(/^[0-9]{10}$/, "Enter a 10-digit mobile number"),
    state: z.string().min(1, "Select your state"),
    district: z.string().trim().min(2, "Enter your city or district").max(80),
  })
  .refine((v) => v.password === v.confirm, {
    message: "Passwords do not match",
    path: ["confirm"],
  });

const loginSchema = z.object({
  email: z.string().trim().email("Enter a valid email address"),
  password: z.string().min(1, "Enter your password"),
});

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const { user, loading } = useAuth();
  const [busy, setBusy] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!loading && user) navigate({ to: "/dashboard", replace: true });
  }, [user, loading, navigate]);

  function setMode(next) {
    setErrors({});
    navigate({ to: "/auth", search: { mode: next }, replace: true });
  }

  async function handleGoogle() {
    setBusy(true);
    try {
      const result = await lovable.auth.signInWithOAuth("google", {
        redirect_uri: window.location.origin,
      });
      if (result.error) {
        toast.error("Google sign-in didn't work. Please try again.");
        setBusy(false);
        return;
      }
      if (result.redirected) return;
      navigate({ to: "/dashboard" });
    } catch {
      toast.error("Google sign-in didn't work. Please try again.");
      setBusy(false);
    }
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setErrors({});
    setBusy(true);

    try {
      if (mode === "register") {
        const parsed = registerSchema.safeParse({
          fullName: form.get("fullName") ?? "",
          email: form.get("email") ?? "",
          password: form.get("password") ?? "",
          confirm: form.get("confirm") ?? "",
          phone: form.get("phone") ?? "",
          state: form.get("state") ?? "",
          district: form.get("district") ?? "",
        });
        if (!parsed.success) {
          setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
          return;
        }
        const v = parsed.data;
        const { error } = await supabase.auth.signUp({
          email: v.email,
          password: v.password,
          options: {
            emailRedirectTo: `${window.location.origin}/dashboard`,
            data: {
              full_name: v.fullName,
              phone: v.phone,
              state: v.state,
              district: v.district,
            },
          },
        });
        if (error) {
          toast.error(
            error.message.includes("already registered")
              ? "This email is already registered. Please log in instead."
              : "We couldn't create your account. Please try again.",
          );
          return;
        }
        toast.success("Welcome to Yojana Saathi! Let's build your profile.");
        navigate({ to: "/onboarding" });
      } else {
        const parsed = loginSchema.safeParse({
          email: form.get("email") ?? "",
          password: form.get("password") ?? "",
        });
        if (!parsed.success) {
          setErrors(Object.fromEntries(parsed.error.issues.map((i) => [i.path[0], i.message])));
          return;
        }
        const { error } = await supabase.auth.signInWithPassword(parsed.data);
        if (error) {
          toast.error("Email or password is incorrect. Please try again.");
          return;
        }
        toast.success("Welcome back!");
        navigate({ to: "/dashboard" });
      }
    } finally {
      setBusy(false);
    }
  }

  async function handleForgotPassword() {
    const email = document.getElementById("email")?.value;
    if (!email) {
      toast.error("Enter your email address first, then tap Forgot password.");
      return;
    }
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth`,
    });
    if (error) toast.error("We couldn't send the reset link. Please try again.");
    else toast.success("If that email exists, a reset link is on its way.");
  }

  return (
    <div className="hero-glow flex min-h-screen flex-col bg-background">
      <div className="tiranga-bar h-1 w-full" />
      <div className="mx-auto flex w-full max-w-md flex-1 flex-col justify-center px-4 py-10">
        <Link to="/" className="mx-auto rounded-lg">
          <BrandMark />
        </Link>
        <p className="mt-3 text-center text-sm text-muted-foreground">{TAGLINE}</p>

        <div className="surface-card mt-7 p-6">
          <Tabs value={mode} onValueChange={setMode}>
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="login">Log in</TabsTrigger>
              <TabsTrigger value="register">Create account</TabsTrigger>
            </TabsList>
          </Tabs>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
            {mode === "register" && (
              <Field id="fullName" label="Full name" error={errors.fullName}>
                <Input id="fullName" name="fullName" autoComplete="name" placeholder="Your name" />
              </Field>
            )}

            <Field id="email" label="Email" error={errors.email}>
              <Input
                id="email"
                name="email"
                type="email"
                autoComplete="email"
                placeholder="you@example.com"
              />
            </Field>

            <Field id="password" label="Password" error={errors.password}>
              <Input
                id="password"
                name="password"
                type="password"
                autoComplete={mode === "register" ? "new-password" : "current-password"}
                placeholder="••••••••"
              />
            </Field>

            {mode === "register" && (
              <>
                <Field id="confirm" label="Confirm password" error={errors.confirm}>
                  <Input
                    id="confirm"
                    name="confirm"
                    type="password"
                    autoComplete="new-password"
                    placeholder="••••••••"
                  />
                </Field>
                <Field id="phone" label="Phone number" error={errors.phone}>
                  <Input
                    id="phone"
                    name="phone"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    placeholder="10-digit mobile number"
                  />
                </Field>
                <Field id="state" label="State" error={errors.state}>
                  <Select name="state">
                    <SelectTrigger id="state">
                      <SelectValue placeholder="Select your state" />
                    </SelectTrigger>
                    <SelectContent className="max-h-64">
                      {STATES.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </Field>
                <Field id="district" label="City / District" error={errors.district}>
                  <Input id="district" name="district" placeholder="e.g. Nadia" />
                </Field>
              </>
            )}

            {mode === "login" && (
              <div className="flex items-center justify-between">
                <label className="flex items-center gap-2 text-sm text-muted-foreground">
                  <Checkbox name="remember" defaultChecked /> Remember me
                </label>
                <button
                  type="button"
                  onClick={handleForgotPassword}
                  className="text-sm font-medium text-primary hover:underline"
                >
                  Forgot password?
                </button>
              </div>
            )}

            <Button type="submit" className="h-11 w-full text-base" disabled={busy}>
              {busy && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
              {mode === "register" ? "Create my account" : "Log in"}
            </Button>
          </form>

          <div className="my-5 flex items-center gap-3">
            <span className="h-px flex-1 bg-border" />
            <span className="text-xs text-muted-foreground">or</span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <Button
            type="button"
            variant="outline"
            className="h-11 w-full text-base"
            onClick={handleGoogle}
            disabled={busy}
          >
            Continue with Google
          </Button>
        </div>

        <p className="mt-6 text-center text-xs leading-relaxed text-muted-foreground">
          We never ask for your ATM PIN, UPI PIN, CVV or card details. Read our{" "}
          <Link to="/privacy" className="font-medium text-primary hover:underline">
            privacy policy
          </Link>
          .
        </p>
      </div>
    </div>
  );
}

function Field({ id, label, error, children }) {
  return (
    <div className="space-y-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && (
        <p role="alert" className="text-xs font-medium text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
