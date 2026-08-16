import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { useState } from "react";

import { SchemeCard } from "@/components/SchemeCard";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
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
import { fetchSchemes } from "@/lib/api";
import { OCCUPATIONS, STATES } from "@/lib/constants";
import { matchSchemes } from "@/lib/matching";

export const Route = createFileRoute("/simulator")({
  head: () => ({
    meta: [
      { title: "Could I qualify? Quick eligibility check — Yojana Saathi" },
      {
        name: "description",
        content:
          "Answer five quick questions to see which Indian government schemes you might be eligible for. No account required.",
      },
      { property: "og:title", content: "Quick eligibility check — Yojana Saathi" },
      {
        property: "og:description",
        content: "Five questions, instant preliminary scheme matches. No sign-up needed.",
      },
    ],
  }),
  component: SimulatorPage,
});

function SimulatorPage() {
  const [form, setForm] = useState({
    age: "",
    gender: "",
    state: "",
    area_type: "",
    annual_income: "",
    occupation: "",
  });
  const [submitted, setSubmitted] = useState(false);
  const schemesQuery = useQuery({ queryKey: ["schemes"], queryFn: fetchSchemes });

  const profile = {
    date_of_birth: form.age
      ? new Date(new Date().getFullYear() - Number(form.age), 0, 1).toISOString().slice(0, 10)
      : null,
    gender: form.gender || null,
    state: form.state || null,
    area_type: form.area_type || null,
    annual_income: form.annual_income === "" ? null : Number(form.annual_income),
    occupation: form.occupation || null,
    is_student: form.occupation === "student",
    land_ownership: form.occupation === "farmer",
    employment_status: form.occupation === "unemployed" ? "unemployed" : null,
  };

  const results = submitted ? matchSchemes(schemesQuery.data ?? [], profile) : [];
  const likely = results.filter((r) => r.match.status !== "not_eligible");

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <main className="mx-auto w-full max-w-4xl px-4 py-10">
        <h1 className="text-3xl font-extrabold tracking-tight sm:text-4xl">Could I qualify?</h1>
        <p className="mt-2 max-w-2xl text-muted-foreground">
          Six quick questions, no account needed. This is a preliminary check — a full profile gives
          far more accurate results.
        </p>

        <form
          className="surface-card mt-7 grid gap-4 p-6 sm:grid-cols-2"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
          }}
        >
          <div className="space-y-1.5">
            <Label htmlFor="age">Your age</Label>
            <Input
              id="age"
              inputMode="numeric"
              value={form.age}
              onChange={(e) => setForm({ ...form, age: e.target.value })}
              placeholder="e.g. 24"
            />
          </div>
          <Picker
            label="Gender"
            value={form.gender}
            onChange={(v) => setForm({ ...form, gender: v })}
            options={[
              { value: "female", label: "Female" },
              { value: "male", label: "Male" },
              { value: "other", label: "Other" },
            ]}
          />
          <Picker
            label="State"
            value={form.state}
            onChange={(v) => setForm({ ...form, state: v })}
            options={STATES.map((s) => ({ value: s, label: s }))}
          />
          <Picker
            label="You live in"
            value={form.area_type}
            onChange={(v) => setForm({ ...form, area_type: v })}
            options={[
              { value: "rural", label: "Rural area" },
              { value: "urban", label: "Urban area" },
            ]}
          />
          <div className="space-y-1.5">
            <Label htmlFor="income">Annual household income (₹)</Label>
            <Input
              id="income"
              inputMode="numeric"
              value={form.annual_income}
              onChange={(e) => setForm({ ...form, annual_income: e.target.value })}
              placeholder="e.g. 180000"
            />
          </div>
          <Picker
            label="What best describes you?"
            value={form.occupation}
            onChange={(v) => setForm({ ...form, occupation: v })}
            options={OCCUPATIONS}
          />
          <div className="sm:col-span-2">
            <Button type="submit" size="lg" className="w-full sm:w-auto">
              Show my possible matches
            </Button>
          </div>
        </form>

        {submitted && (
          <section className="mt-10" aria-live="polite">
            <h2 className="text-2xl font-extrabold tracking-tight">
              You may be eligible for {likely.length} scheme{likely.length === 1 ? "" : "s"}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Preliminary results based on six answers.
            </p>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              {likely.slice(0, 6).map(({ scheme, match }) => (
                <SchemeCard key={scheme.id} scheme={scheme} match={match} />
              ))}
            </div>
            <div className="hero-glow surface-card mt-8 p-6 text-center">
              <h3 className="text-xl font-bold">Want accurate, personalised results?</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Create your free profile for a full eligibility breakdown, document checklists and
                deadline tracking.
              </p>
              <Button asChild className="mt-4">
                <Link to="/auth" search={{ mode: "register" }}>
                  Create your free profile
                </Link>
              </Button>
            </div>
          </section>
        )}
      </main>
      <SiteFooter />
    </div>
  );
}

function Picker({ label, value, onChange, options }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger>
          <SelectValue placeholder="Select" />
        </SelectTrigger>
        <SelectContent className="max-h-64">
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
