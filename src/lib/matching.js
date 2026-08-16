import { EDUCATION_ORDER } from "./constants";

export function ageFromDob(dob) {
  if (!dob) return null;
  const birth = new Date(dob);
  if (Number.isNaN(birth.getTime())) return null;
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age -= 1;
  return age;
}

export function formatINR(value) {
  if (value === null || value === undefined || value === "") return "—";
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(Number(value));
}

const WEIGHTS = {
  income: 20,
  age: 15,
  state: 15,
  occupation: 15,
  education: 10,
  gender: 5,
  area: 5,
  special: 15,
};

function meetsEducation(userLevel, required) {
  if (!required) return true;
  if (!userLevel) return null;
  const a = EDUCATION_ORDER.indexOf(userLevel);
  const b = EDUCATION_ORDER.indexOf(required);
  if (a === -1 || b === -1) return null;
  return a >= b;
}

/**
 * Transparent eligibility engine.
 * Hard requirements (age, gender, income ceiling, state, farmer/student/disability)
 * override the weighted score. Returns an explainable result.
 */
export function evaluateScheme(scheme, profile) {
  const reasons = [];
  const gaps = [];
  const unknowns = [];
  let earned = 0;
  let possible = 0;
  let hardFail = false;

  const age = ageFromDob(profile?.date_of_birth);
  const award = (weight, ok, okText, failText, unknownText) => {
    possible += weight;
    if (ok === true) {
      earned += weight;
      if (okText) reasons.push(okText);
    } else if (ok === false) {
      if (failText) gaps.push(failText);
    } else {
      earned += weight * 0.4;
      if (unknownText) unknowns.push(unknownText);
    }
  };

  // Age
  if (scheme.min_age !== null || scheme.max_age !== null) {
    if (age === null) {
      award(WEIGHTS.age, null, null, null, "Add your date of birth to confirm the age criteria");
    } else {
      const okMin = scheme.min_age === null || age >= scheme.min_age;
      const okMax = scheme.max_age === null || age <= scheme.max_age;
      const ok = okMin && okMax;
      if (!ok) hardFail = true;
      const range =
        scheme.min_age !== null && scheme.max_age !== null
          ? `${scheme.min_age}–${scheme.max_age} years`
          : scheme.min_age !== null
            ? `${scheme.min_age} years and above`
            : `up to ${scheme.max_age} years`;
      award(
        WEIGHTS.age,
        ok,
        `Your age (${age}) falls within the required range of ${range}`,
        `This scheme is for applicants aged ${range}; you are ${age}`,
      );
    }
  }

  // Income ceiling
  if (scheme.income_limit !== null && scheme.income_limit !== undefined) {
    const income = profile?.annual_income;
    if (income === null || income === undefined || income === "") {
      award(
        WEIGHTS.income,
        null,
        null,
        null,
        "Add your annual household income to confirm the income criteria",
      );
    } else {
      const ok = Number(income) <= Number(scheme.income_limit);
      if (!ok) hardFail = true;
      award(
        WEIGHTS.income,
        ok,
        `Your household income is below the ${formatINR(scheme.income_limit)} threshold`,
        `Household income must be under ${formatINR(scheme.income_limit)} per year`,
      );
    }
  }

  // Gender
  if (scheme.gender) {
    const g = profile?.gender;
    if (!g) {
      award(WEIGHTS.gender, null, null, null, "Add your gender to confirm this criteria");
    } else {
      const ok = g.toLowerCase() === scheme.gender.toLowerCase();
      if (!ok) hardFail = true;
      award(
        WEIGHTS.gender,
        ok,
        `This scheme is for ${scheme.gender} applicants and matches your profile`,
        `This scheme is only for ${scheme.gender} applicants`,
      );
    }
  }

  // State / government level
  if (scheme.government_level !== "central" && scheme.state) {
    const s = profile?.state;
    if (!s) {
      award(WEIGHTS.state, null, null, null, "Add your state to confirm state-scheme eligibility");
    } else {
      const ok = s === scheme.state;
      if (!ok) hardFail = true;
      award(
        WEIGHTS.state,
        ok,
        `You live in ${scheme.state}, where this scheme is offered`,
        `This is a ${scheme.state} state scheme and you live in ${s}`,
      );
    }
  } else {
    possible += WEIGHTS.state;
    earned += WEIGHTS.state;
    reasons.push("This is a central scheme available across India");
  }

  // Rural / urban
  if (scheme.area_requirement) {
    const area = profile?.area_type;
    if (!area) {
      award(WEIGHTS.area, null, null, null, "Tell us whether you live in a rural or urban area");
    } else {
      const ok = area === scheme.area_requirement;
      if (!ok) hardFail = true;
      award(
        WEIGHTS.area,
        ok,
        `You live in a ${scheme.area_requirement} area as required`,
        `This scheme is only for ${scheme.area_requirement} households`,
      );
    }
  }

  // Occupation
  if (scheme.occupation && scheme.occupation.length) {
    const occ = profile?.occupation;
    if (!occ) {
      award(WEIGHTS.occupation, null, null, null, "Add your occupation for a sharper match");
    } else {
      const ok = scheme.occupation.includes(occ);
      award(
        WEIGHTS.occupation,
        ok,
        `Your occupation matches this scheme's target group`,
        `Usually meant for: ${scheme.occupation.join(", ")}`,
      );
    }
  }

  // Education
  if (scheme.education_requirement) {
    const res = meetsEducation(profile?.highest_qualification, scheme.education_requirement);
    if (res === null) {
      award(
        WEIGHTS.education,
        null,
        null,
        null,
        "Add your highest qualification to confirm the education criteria",
      );
    } else {
      if (!res) hardFail = true;
      award(
        WEIGHTS.education,
        res,
        "You meet the minimum education requirement",
        `Minimum qualification required: ${scheme.education_requirement.replace("-", " ")}`,
      );
    }
  }

  // Social category
  if (scheme.category_requirement && scheme.category_requirement.length) {
    const cat = profile?.social_category;
    if (!cat) {
      award(
        WEIGHTS.special,
        null,
        null,
        null,
        "Add your social category to confirm reserved-category eligibility",
      );
    } else {
      const ok = scheme.category_requirement.includes(cat);
      if (!ok) hardFail = true;
      award(
        WEIGHTS.special,
        ok,
        "Your social category is covered by this scheme",
        `Reserved for applicants in: ${scheme.category_requirement.join(", ").toUpperCase()}`,
      );
    }
  }

  // Hard flags
  const flag = (needed, value, okText, failText) => {
    if (!needed) return;
    possible += WEIGHTS.special;
    if (value === true) {
      earned += WEIGHTS.special;
      reasons.push(okText);
    } else {
      hardFail = true;
      gaps.push(failText);
    }
  };

  flag(
    scheme.farmer_required,
    profile?.occupation === "farmer" || profile?.land_ownership === true,
    "You are registered as a farming household",
    "Meant for farming households with land records",
  );
  flag(
    scheme.student_required,
    profile?.is_student === true,
    "You are currently studying, as this scheme requires",
    "Meant for students currently enrolled in an institution",
  );
  flag(
    scheme.disability_required,
    profile?.disability === true,
    "You have indicated a disability, which this scheme supports",
    "Requires a valid disability certificate",
  );

  if (scheme.employment_requirement) {
    possible += WEIGHTS.special;
    const ok = profile?.employment_status === scheme.employment_requirement;
    if (ok) {
      earned += WEIGHTS.special;
      reasons.push(`Your employment status matches (${scheme.employment_requirement})`);
    } else {
      gaps.push(`Prioritised for applicants who are ${scheme.employment_requirement}`);
    }
  }

  const percent = possible === 0 ? 70 : Math.round((earned / possible) * 100);

  let status = "possibly_eligible";
  if (hardFail) status = "not_eligible";
  else if (percent >= 80 && unknowns.length === 0) status = "eligible";

  return {
    status,
    percent: hardFail ? Math.min(percent, 45) : percent,
    reasons,
    gaps,
    unknowns,
    documents: scheme.documents_required || [],
  };
}

export function matchSchemes(schemes, profile) {
  return (schemes || [])
    .map((scheme) => ({ scheme, match: evaluateScheme(scheme, profile) }))
    .sort((a, b) => {
      const rank = { eligible: 0, possibly_eligible: 1, not_eligible: 2 };
      if (rank[a.match.status] !== rank[b.match.status])
        return rank[a.match.status] - rank[b.match.status];
      return b.match.percent - a.match.percent;
    });
}

export const STATUS_META = {
  eligible: { label: "Highly Eligible", tone: "success", dot: "🟢" },
  possibly_eligible: { label: "Possibly Eligible", tone: "warning", dot: "🟡" },
  not_eligible: { label: "Not Currently Eligible", tone: "destructive", dot: "🔴" },
};

const PROFILE_FIELDS = [
  "full_name",
  "date_of_birth",
  "gender",
  "state",
  "district",
  "area_type",
  "marital_status",
  "family_size",
  "social_category",
  "annual_income",
  "income_source",
  "ration_card_type",
  "highest_qualification",
  "education_status",
  "employment_status",
  "occupation",
  "housing_status",
  "has_electricity",
  "special_circumstances",
];

export function profileCompletion(profile) {
  if (!profile) return 0;
  const filled = PROFILE_FIELDS.filter((f) => {
    const v = profile[f];
    if (Array.isArray(v)) return v.length > 0;
    return v !== null && v !== undefined && v !== "";
  }).length;
  return Math.round((filled / PROFILE_FIELDS.length) * 100);
}
