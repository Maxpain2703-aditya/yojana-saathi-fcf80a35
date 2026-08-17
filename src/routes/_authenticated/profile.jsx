import { useQuery } from "@tanstack/react-query";
import { Link, createFileRoute } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";

import { AppShell, PageHeading } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { fetchIsAdmin, fetchProfile } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { ageFromDob, formatINR, profileCompletion } from "@/lib/matching";

export const Route = createFileRoute("/_authenticated/profile")({
  head: () => ({
    meta: [
      { title: "Your profile — Yojana Saathi" },
      {
        name: "description",
        content:
          "Review the information used to match you with government schemes and update it any time.",
      },
      { property: "og:title", content: "Your profile — Yojana Saathi" },
      {
        property: "og:description",
        content: "The details behind your personalised eligibility results.",
      },
    ],
  }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const profileQuery = useQuery({
    queryKey: ["profile", user?.id],
    queryFn: () => fetchProfile(user.id),
    enabled: Boolean(user),
  });
  const adminQuery = useQuery({
    queryKey: ["is-admin", user?.id],
    queryFn: () => fetchIsAdmin(user.id),
    enabled: Boolean(user),
  });

  const p = profileQuery.data;
  const completion = profileCompletion(p);

  const groups = p
    ? [
        [
          "Basic information",
          [
            ["Full name", p.full_name],
            ["Age", ageFromDob(p.date_of_birth)],
            ["Gender", p.gender],
            ["State", p.state],
            ["District", p.district],
            ["Area", p.area_type],
            ["Marital status", p.marital_status],
            ["Family members", p.family_size],
          ],
        ],
        [
          "Financial",
          [
            ["Annual household income", p.annual_income ? formatINR(p.annual_income) : null],
            ["Income source", p.income_source],
            ["Ration card", p.ration_card_type],
            ["BPL household", p.bpl ? "Yes" : "No"],
            ["Bank account", p.has_bank_account ? "Yes" : "No"],
          ],
        ],
        [
          "Education",
          [
            ["Highest qualification", p.highest_qualification],
            ["Education status", p.education_status],
            ["Course", p.course],
            ["Academic level", p.academic_level],
            ["Currently studying", p.is_student ? "Yes" : "No"],
          ],
        ],
        [
          "Work & livelihood",
          [
            ["Occupation", p.occupation],
            ["Employment status", p.employment_status],
            ["Job type", p.job_type],
            ["Business stage", p.business_status],
            ["Land ownership", p.land_ownership ? "Yes" : "No"],
            ["Land size (acres)", p.land_size_acres],
            ["Farmer category", p.farmer_category],
          ],
        ],
        [
          "Housing & household",
          [
            ["Housing", p.housing_status],
            ["Electricity", p.has_electricity ? "Yes" : "No"],
            ["Toilet", p.has_toilet ? "Yes" : "No"],
            ["Water access", p.has_water ? "Yes" : "No"],
            ["LPG connection", p.has_lpg ? "Yes" : "No"],
          ],
        ],
        [
          "Your situation",
          [
            ["Social category", p.social_category],
            ["Disability", p.disability ? "Yes" : "No"],
            ["Ex-serviceman household", p.ex_serviceman ? "Yes" : "No"],
            ["Circumstances", (p.special_circumstances ?? []).join(", ")],
          ],
        ],
      ]
    : [];

  return (
    <AppShell isAdmin={adminQuery.data}>
      <PageHeading
        title="Your profile"
        description="This is everything we use to match you with schemes. Nothing else."
        action={
          <Button asChild>
            <Link to="/onboarding">Edit profile</Link>
          </Button>
        }
      />

      {profileQuery.isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-6 w-6 animate-spin text-primary" aria-label="Loading" />
        </div>
      ) : (
        <>
          <div className="surface-card p-5">
            <div className="flex items-center justify-between text-sm">
              <span className="font-semibold">Profile {completion}% complete</span>
              <span className="text-muted-foreground">{user?.email}</span>
            </div>
            <Progress value={completion} className="mt-3 h-2" />
          </div>

          <div className="mt-5 grid gap-5 sm:grid-cols-2">
            {groups.map(([title, rows]) => (
              <section key={title} className="surface-card p-5">
                <h2 className="text-base font-bold">{title}</h2>
                <dl className="mt-3 space-y-2">
                  {rows.map(([label, value]) => (
                    <div key={label} className="flex justify-between gap-4 text-sm">
                      <dt className="text-muted-foreground">{label}</dt>
                      <dd className="text-right font-medium capitalize">
                        {value === null || value === undefined || value === "" ? (
                          <span className="text-muted-foreground">Not added</span>
                        ) : (
                          String(value)
                        )}
                      </dd>
                    </div>
                  ))}
                </dl>
              </section>
            ))}
          </div>

          <p className="mt-6 text-xs text-muted-foreground">
            We never store PINs, passwords, CVV or card details. Read the{" "}
            <Link to="/privacy" className="font-medium text-primary hover:underline">
              privacy policy
            </Link>
            .
          </p>
        </>
      )}
    </AppShell>
  );
}
