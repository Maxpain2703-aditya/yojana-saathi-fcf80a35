import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Loader2, PartyPopper } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

import { BrandMark } from "@/components/Logo";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { fetchProfile, saveProfile } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import {
  OCCUPATIONS,
  QUALIFICATIONS,
  SOCIAL_CATEGORIES,
  SPECIAL_CIRCUMSTANCES,
  STATES,
} from "@/lib/constants";
import { ageFromDob } from "@/lib/matching";

export const Route = createFileRoute("/_authenticated/onboarding")({
  head: () => ({
    meta: [
      { title: "Build your profile — Yojana Saathi" },
      {
        name: "description",
        content:
          "A short guided wizard that collects only what is needed to match you with government schemes.",
      },
      { property: "og:title", content: "Build your Yojana Saathi profile" },
      {
        property: "og:description",
        content: "Seven quick steps to your personalised benefits list.",
      },
    ],
  }),
  component: OnboardingPage,
});

const STEPS = [
  "Basic information",
  "Your household",
  "Financial profile",
  "Education",
  "Work & livelihood",
  "Housing & facilities",
  "Your situation",
];

function OnboardingPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);

  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user.id),
    enabled: Boolean(user),
  });

  useEffect(() => {
    if (profileQuery.data && !form) {
      setForm(profileQuery.data);
      setStep(Math.min(profileQuery.data.onboarding_step ?? 0, STEPS.length - 1));
    }
  }, [profileQuery.data, form]);

  if (!form) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading your profile" />
      </div>
    );
  }

  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const age = ageFromDob(form.date_of_birth);

  async function persist(nextStep, complete = false) {
    setSaving(true);
    try {
      const payload = {
        ...form,
        family_size: form.family_size === "" ? null : form.family_size,
        annual_income: form.annual_income === "" ? null : form.annual_income,
        percentage: form.percentage === "" ? null : form.percentage,
        land_size_acres: form.land_size_acres === "" ? null : form.land_size_acres,
        onboarding_step: nextStep,
        onboarding_complete: complete || form.onboarding_complete,
      };
      delete payload.created_at;
      delete payload.updated_at;
      await saveProfile(user.id, payload);
      queryClient.invalidateQueries({ queryKey: ["profile", user.id] });
      return true;
    } catch {
      toast.error("We couldn't save your answers. Please try again.");
      return false;
    } finally {
      setSaving(false);
    }
  }

  async function next() {
    const isLast = step === STEPS.length - 1;
    const ok = await persist(isLast ? STEPS.length - 1 : step + 1, isLast);
    if (!ok) return;
    if (isLast) {
      toast.success("Profile complete! Finding your schemes…");
      navigate({ to: "/dashboard" });
    } else {
      setStep(step + 1);
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  async function saveAndExit() {
    const ok = await persist(step);
    if (ok) {
      toast.success("Saved. You can continue any time.");
      navigate({ to: "/dashboard" });
    }
  }

  return (
    <div className="hero-glow min-h-screen bg-background">
      <div className="tiranga-bar h-1 w-full" />
      <div className="mx-auto w-full max-w-2xl px-4 py-8">
        <BrandMark />

        <div className="mt-7">
          <div className="flex items-center justify-between text-sm">
            <p className="font-semibold">
              Step {step + 1} of {STEPS.length}
            </p>
            <p className="text-muted-foreground">{STEPS[step]}</p>
          </div>
          <Progress value={((step + 1) / STEPS.length) * 100} className="mt-2 h-2" />
        </div>

        <div className="surface-card mt-6 p-6">
          <h1 className="text-2xl font-extrabold tracking-tight">{STEPS[step]}</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            {
              [
                "Let's start with the basics. These decide age and location based eligibility.",
                "A few household details used by welfare and family schemes.",
                "Almost every scheme has an income ceiling. Nothing here is shared with anyone.",
                "Used to match scholarships and education support.",
                "We'll ask follow-up questions based on what you do.",
                "Housing and household facility schemes depend on these.",
                "Tell us anything else that applies to you.",
              ][step]
            }
          </p>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            {step === 0 && (
              <>
                <Text
                  label="Full name"
                  value={form.full_name ?? ""}
                  onChange={(v) => set({ full_name: v })}
                  span
                />
                <Text
                  label="Date of birth"
                  type="date"
                  value={form.date_of_birth ?? ""}
                  onChange={(v) => set({ date_of_birth: v })}
                />
                <Picker
                  label="Gender"
                  value={form.gender}
                  onChange={(v) => set({ gender: v })}
                  options={[
                    { value: "female", label: "Female" },
                    { value: "male", label: "Male" },
                    { value: "other", label: "Other" },
                  ]}
                />
                <Picker
                  label="State"
                  value={form.state}
                  onChange={(v) => set({ state: v })}
                  options={STATES.map((s) => ({ value: s, label: s }))}
                />
                <Text
                  label="District"
                  value={form.district ?? ""}
                  onChange={(v) => set({ district: v })}
                />
                <Picker
                  label="You live in"
                  value={form.area_type}
                  onChange={(v) => set({ area_type: v })}
                  options={[
                    { value: "rural", label: "Rural area" },
                    { value: "urban", label: "Urban area" },
                  ]}
                />
              </>
            )}

            {step === 1 && (
              <>
                <Picker
                  label="Marital status"
                  value={form.marital_status}
                  onChange={(v) => set({ marital_status: v })}
                  options={[
                    { value: "single", label: "Single" },
                    { value: "married", label: "Married" },
                    { value: "widowed", label: "Widowed" },
                    { value: "separated", label: "Separated / divorced" },
                  ]}
                />
                <Text
                  label="Number of family members"
                  type="number"
                  value={form.family_size ?? ""}
                  onChange={(v) => set({ family_size: v === "" ? "" : Number(v) })}
                />
                <Picker
                  label="Social category (optional)"
                  hint="Only used to match reserved-category schemes."
                  value={form.social_category}
                  onChange={(v) => set({ social_category: v })}
                  options={SOCIAL_CATEGORIES}
                  span
                />
                <Toggle
                  label="I belong to a minority community"
                  checked={form.minority}
                  onChange={(v) => set({ minority: v })}
                />
                <Toggle
                  label="I am a person with disability"
                  checked={form.disability}
                  onChange={(v) => set({ disability: v })}
                />
                <Toggle
                  label="Ex-serviceman / veteran household"
                  checked={form.ex_serviceman}
                  onChange={(v) => set({ ex_serviceman: v })}
                />
              </>
            )}

            {step === 2 && (
              <>
                <Text
                  label="Annual household income (₹)"
                  type="number"
                  value={form.annual_income ?? ""}
                  onChange={(v) => set({ annual_income: v === "" ? "" : Number(v) })}
                />
                <Picker
                  label="Main income source"
                  value={form.income_source}
                  onChange={(v) => set({ income_source: v })}
                  options={[
                    { value: "salary", label: "Salary" },
                    { value: "farming", label: "Farming" },
                    { value: "business", label: "Business" },
                    { value: "daily-wage", label: "Daily wages" },
                    { value: "pension", label: "Pension" },
                    { value: "none", label: "No regular income" },
                  ]}
                />
                <Picker
                  label="Ration card type"
                  value={form.ration_card_type}
                  onChange={(v) => set({ ration_card_type: v })}
                  options={[
                    { value: "aay", label: "Antyodaya (AAY)" },
                    { value: "phh", label: "Priority household (PHH)" },
                    { value: "apl", label: "APL / general" },
                    { value: "none", label: "No ration card" },
                  ]}
                />
                <Toggle
                  label="My household is below the poverty line (BPL)"
                  checked={form.bpl}
                  onChange={(v) => set({ bpl: v })}
                />
                <Toggle
                  label="I have a bank account"
                  checked={form.has_bank_account}
                  onChange={(v) => set({ has_bank_account: v })}
                />
                <p className="text-xs text-muted-foreground sm:col-span-2">
                  We never ask for account numbers, PINs, CVV or passwords — only whether an account
                  exists, since most benefits are paid by direct transfer.
                </p>
              </>
            )}

            {step === 3 && (
              <>
                <Picker
                  label="Highest qualification"
                  value={form.highest_qualification}
                  onChange={(v) => set({ highest_qualification: v })}
                  options={QUALIFICATIONS}
                />
                <Picker
                  label="Current education status"
                  value={form.education_status}
                  onChange={(v) =>
                    set({ education_status: v, is_student: v === "studying" ? true : form.is_student })
                  }
                  options={[
                    { value: "studying", label: "Currently studying" },
                    { value: "completed", label: "Completed studies" },
                    { value: "dropped", label: "Discontinued" },
                    { value: "exam-prep", label: "Preparing for competitive exams" },
                  ]}
                />
                {(form.education_status === "studying" || form.is_student) && (
                  <>
                    <Text
                      label="Course / class"
                      value={form.course ?? ""}
                      onChange={(v) => set({ course: v })}
                    />
                    <Picker
                      label="Academic level"
                      value={form.academic_level}
                      onChange={(v) => set({ academic_level: v })}
                      options={[
                        { value: "school", label: "School" },
                        { value: "iti", label: "ITI / Vocational" },
                        { value: "diploma", label: "Diploma" },
                        { value: "undergraduate", label: "Undergraduate" },
                        { value: "postgraduate", label: "Postgraduate" },
                        { value: "phd", label: "PhD" },
                      ]}
                    />
                    <Text
                      label="Last exam percentage"
                      type="number"
                      value={form.percentage ?? ""}
                      onChange={(v) => set({ percentage: v === "" ? "" : Number(v) })}
                    />
                  </>
                )}
                <Toggle
                  label="I am currently a student"
                  checked={form.is_student}
                  onChange={(v) => set({ is_student: v })}
                />
              </>
            )}

            {step === 4 && (
              <>
                <Picker
                  label="What best describes you?"
                  value={form.occupation}
                  onChange={(v) =>
                    set({
                      occupation: v,
                      is_student: v === "student" ? true : form.is_student,
                      employment_status: v === "unemployed" ? "unemployed" : form.employment_status,
                    })
                  }
                  options={OCCUPATIONS}
                />
                <Picker
                  label="Employment status"
                  value={form.employment_status}
                  onChange={(v) => set({ employment_status: v })}
                  options={[
                    { value: "employed", label: "Employed" },
                    { value: "self-employed", label: "Self employed" },
                    { value: "unemployed", label: "Unemployed" },
                    { value: "student", label: "Student" },
                    { value: "retired", label: "Retired" },
                    { value: "homemaker", label: "Homemaker" },
                  ]}
                />
                {["salaried", "self-employed"].includes(form.occupation) && (
                  <Picker
                    label="Type of work"
                    value={form.job_type}
                    onChange={(v) => set({ job_type: v })}
                    options={[
                      { value: "government", label: "Government" },
                      { value: "private", label: "Private" },
                      { value: "contract", label: "Contract / temporary" },
                    ]}
                  />
                )}
                {form.occupation === "entrepreneur" && (
                  <Picker
                    label="Business stage"
                    value={form.business_status}
                    onChange={(v) => set({ business_status: v })}
                    options={[
                      { value: "idea", label: "Idea stage" },
                      { value: "new", label: "Recently started" },
                      { value: "running", label: "Running business" },
                      { value: "expanding", label: "Looking to expand" },
                    ]}
                  />
                )}
                {form.occupation === "farmer" && (
                  <>
                    <Toggle
                      label="I own agricultural land"
                      checked={form.land_ownership}
                      onChange={(v) => set({ land_ownership: v })}
                    />
                    <Text
                      label="Approximate land size (acres)"
                      type="number"
                      value={form.land_size_acres ?? ""}
                      onChange={(v) => set({ land_size_acres: v === "" ? "" : Number(v) })}
                    />
                    <Picker
                      label="Farmer category"
                      value={form.farmer_category}
                      onChange={(v) => set({ farmer_category: v })}
                      options={[
                        { value: "marginal", label: "Marginal (under 1 ha)" },
                        { value: "small", label: "Small (1–2 ha)" },
                        { value: "medium", label: "Medium" },
                        { value: "large", label: "Large" },
                        { value: "landless", label: "Landless / tenant" },
                      ]}
                    />
                    <Picker
                      label="Irrigation"
                      value={form.irrigation}
                      onChange={(v) => set({ irrigation: v })}
                      options={[
                        { value: "rainfed", label: "Rain-fed" },
                        { value: "canal", label: "Canal" },
                        { value: "borewell", label: "Borewell / tubewell" },
                        { value: "drip", label: "Drip / sprinkler" },
                      ]}
                    />
                    <Text
                      label="Main crop"
                      value={form.crop_type ?? ""}
                      onChange={(v) => set({ crop_type: v })}
                    />
                    <Toggle
                      label="I keep livestock"
                      checked={form.livestock}
                      onChange={(v) => set({ livestock: v })}
                    />
                  </>
                )}
              </>
            )}

            {step === 5 && (
              <>
                <Picker
                  label="Housing"
                  value={form.housing_status}
                  onChange={(v) => set({ housing_status: v })}
                  options={[
                    { value: "own", label: "Own house" },
                    { value: "rent", label: "Rented" },
                    { value: "family", label: "Live with family" },
                    { value: "kutcha", label: "Kutcha / temporary house" },
                    { value: "none", label: "No permanent house" },
                  ]}
                  span
                />
                <Toggle
                  label="Electricity connection"
                  checked={form.has_electricity}
                  onChange={(v) => set({ has_electricity: v })}
                />
                <Toggle
                  label="Toilet at home"
                  checked={form.has_toilet}
                  onChange={(v) => set({ has_toilet: v })}
                />
                <Toggle
                  label="Piped / safe water access"
                  checked={form.has_water}
                  onChange={(v) => set({ has_water: v })}
                />
                <Toggle
                  label="LPG gas connection"
                  checked={form.has_lpg}
                  onChange={(v) => set({ has_lpg: v })}
                />
                {!form.occupation && (
                  <Toggle
                    label="My household owns land"
                    checked={form.land_ownership}
                    onChange={(v) => set({ land_ownership: v })}
                  />
                )}
              </>
            )}

            {step === 6 && (
              <div className="sm:col-span-2">
                <p className="text-sm font-medium">Select everything that applies to you</p>
                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {SPECIAL_CIRCUMSTANCES.map((item) => {
                    const list = form.special_circumstances ?? [];
                    const checked = list.includes(item);
                    return (
                      <label
                        key={item}
                        className="flex cursor-pointer items-center gap-3 rounded-xl border border-border p-3 text-sm hover:bg-muted/60"
                      >
                        <Checkbox
                          checked={checked}
                          onCheckedChange={(v) =>
                            set({
                              special_circumstances: v
                                ? [...list, item]
                                : list.filter((x) => x !== item),
                            })
                          }
                        />
                        {item}
                      </label>
                    );
                  })}
                </div>
                {age !== null && age >= 60 && (
                  <p className="mt-4 rounded-xl bg-accent-soft p-3 text-sm">
                    You&apos;re {age} — we&apos;ll include senior citizen pension and healthcare
                    schemes in your matches.
                  </p>
                )}
                <p className="mt-4 text-xs text-muted-foreground">
                  Selecting a circumstance does not by itself confirm eligibility — each scheme has
                  its own criteria, and we&apos;ll explain them for you.
                </p>
              </div>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-5">
            <Button
              variant="ghost"
              onClick={() => setStep((s) => Math.max(0, s - 1))}
              disabled={step === 0 || saving}
            >
              <ArrowLeft className="mr-2 h-4 w-4" aria-hidden="true" /> Back
            </Button>
            <div className="flex gap-2">
              <Button variant="outline" onClick={saveAndExit} disabled={saving}>
                Save &amp; continue later
              </Button>
              <Button onClick={next} disabled={saving}>
                {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" aria-hidden="true" />}
                {step === STEPS.length - 1 ? (
                  <>
                    Finish <PartyPopper className="ml-2 h-4 w-4" aria-hidden="true" />
                  </>
                ) : (
                  <>
                    Next <ArrowRight className="ml-2 h-4 w-4" aria-hidden="true" />
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function Text({ label, value, onChange, type = "text", span }) {
  const id = label.toLowerCase().replace(/[^a-z]+/g, "-");
  return (
    <div className={`space-y-1.5 ${span ? "sm:col-span-2" : ""}`}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} type={type} value={value} onChange={(e) => onChange(e.target.value)} />
    </div>
  );
}

function Picker({ label, value, onChange, options, hint, span }) {
  return (
    <div className={`space-y-1.5 ${span ? "sm:col-span-2" : ""}`}>
      <Label>{label}</Label>
      <Select value={value ?? undefined} onValueChange={onChange}>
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
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

function Toggle({ label, checked, onChange }) {
  return (
    <label className="flex items-center justify-between gap-3 rounded-xl border border-border p-3 text-sm">
      <span>{label}</span>
      <Switch checked={Boolean(checked)} onCheckedChange={onChange} />
    </label>
  );
}
