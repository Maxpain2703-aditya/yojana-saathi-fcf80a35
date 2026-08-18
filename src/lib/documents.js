// Shared, client-safe document-intelligence helpers: types, schemas, validation
// and mapping of extracted fields onto the EXISTING citizen profile model.

export const DOC_TYPES = [
  { value: "income_certificate", label: "Income certificate" },
  { value: "marksheet", label: "Marksheet" },
  { value: "residence_certificate", label: "Residence / domicile certificate" },
  { value: "caste_certificate", label: "Caste / category certificate" },
  { value: "disability_certificate", label: "Disability certificate" },
  { value: "employment_certificate", label: "Employment certificate" },
  { value: "land_document", label: "Land / farmer document" },
  { value: "education_certificate", label: "Education certificate" },
  { value: "identity_document", label: "Identity document" },
  { value: "other", label: "Other supporting document" },
  { value: "unknown", label: "Not identified" },
];

export const DOC_TYPE_LABEL = Object.fromEntries(DOC_TYPES.map((d) => [d.value, d.label]));

export const ACCEPTED_MIME = ["application/pdf", "image/png", "image/jpeg", "image/jpg"];
export const MAX_FILE_BYTES = 10 * 1024 * 1024;

export const STATUS_LABEL = {
  uploaded: "Uploaded",
  processing: "Reading document",
  needs_review: "Needs your review",
  confirmed: "Confirmed",
  failed: "Could not read",
};

// Fields we are willing to keep, per document type. Anything else the model
// returns (Aadhaar, PAN, bank details, card numbers, OTPs) is dropped.
export const EXTRACTION_FIELDS = {
  income_certificate: ["fullName", "annualIncome", "state", "district", "issueDate", "expiryDate"],
  marksheet: [
    "fullName",
    "institution",
    "course",
    "academicYear",
    "percentage",
    "grade",
    "state",
    "academicLevel",
  ],
  residence_certificate: ["fullName", "state", "district", "issueDate", "areaType"],
  caste_certificate: ["fullName", "category", "state", "district", "issueDate"],
  disability_certificate: ["fullName", "state", "district", "issueDate", "disability"],
  employment_certificate: ["fullName", "employer", "occupation", "employmentStatus", "state"],
  land_document: ["fullName", "state", "district", "landSizeAcres", "landOwnership"],
  education_certificate: ["fullName", "institution", "course", "highestQualification", "state"],
  identity_document: ["fullName", "state", "district", "dateOfBirth", "gender"],
  other: ["fullName", "state", "district"],
  unknown: [],
};

const BLOCKED_KEY = /(aadhaar|aadhar|uid|pan|bank|account|ifsc|card|cvv|pin|otp|password|upi)/i;

export const FIELD_LABEL = {
  fullName: "Name",
  annualIncome: "Annual income",
  state: "State",
  district: "District",
  issueDate: "Issue date",
  expiryDate: "Valid until",
  institution: "Institution",
  course: "Course",
  academicYear: "Academic year",
  percentage: "Percentage",
  grade: "Grade",
  academicLevel: "Academic level",
  areaType: "Area",
  category: "Social category",
  disability: "Disability",
  employer: "Employer",
  occupation: "Occupation",
  employmentStatus: "Employment status",
  landSizeAcres: "Land size (acres)",
  landOwnership: "Owns land",
  highestQualification: "Highest qualification",
  dateOfBirth: "Date of birth",
  gender: "Gender",
};

/** Strip anything unnecessary or sensitive; keep only schema fields with values. */
export function sanitizeExtraction(docType, raw) {
  const allowed = EXTRACTION_FIELDS[docType] ?? EXTRACTION_FIELDS.other;
  const out = {};
  for (const key of allowed) {
    if (BLOCKED_KEY.test(key)) continue;
    const value = raw?.[key];
    if (value === null || value === undefined || value === "") continue;
    out[key] = typeof value === "string" ? value.trim().slice(0, 200) : value;
  }
  return out;
}

/** Basic sanity validation; returns a list of friendly warnings. */
export function validateExtraction(data) {
  const warnings = [];
  if (data.annualIncome !== undefined) {
    const n = Number(data.annualIncome);
    if (!Number.isFinite(n) || n < 0 || n > 100000000) {
      warnings.push("The income value looks unusual — please check it.");
    }
  }
  if (data.percentage !== undefined) {
    const n = Number(data.percentage);
    if (!Number.isFinite(n) || n < 0 || n > 100) {
      warnings.push("The percentage value looks unusual — please check it.");
    }
  }
  for (const key of ["issueDate", "expiryDate", "dateOfBirth"]) {
    if (data[key] && Number.isNaN(new Date(data[key]).getTime())) {
      warnings.push(`The ${FIELD_LABEL[key].toLowerCase()} could not be read clearly.`);
    }
  }
  return warnings;
}

const PROFILE_MAP = {
  fullName: "full_name",
  annualIncome: "annual_income",
  state: "state",
  district: "district",
  areaType: "area_type",
  category: "social_category",
  percentage: "percentage",
  course: "course",
  academicLevel: "academic_level",
  highestQualification: "highest_qualification",
  occupation: "occupation",
  employmentStatus: "employment_status",
  landSizeAcres: "land_size_acres",
  landOwnership: "land_ownership",
  disability: "disability",
  dateOfBirth: "date_of_birth",
  gender: "gender",
};

const NUMERIC = new Set(["annual_income", "percentage", "land_size_acres", "family_size"]);
const BOOLEAN = new Set(["land_ownership", "disability"]);

function coerce(field, value) {
  if (NUMERIC.has(field)) {
    const n = Number(String(value).replace(/[^0-9.]/g, ""));
    return Number.isFinite(n) ? n : null;
  }
  if (BOOLEAN.has(field)) {
    if (typeof value === "boolean") return value;
    return /^(yes|true|1)$/i.test(String(value));
  }
  return typeof value === "string" ? value.trim() : value;
}

/**
 * Build the list of proposed profile changes. Never overwrites silently:
 * each row carries the current value so the user can choose.
 */
export function buildProfileProposals(extracted, profile) {
  const rows = [];
  for (const [key, value] of Object.entries(extracted ?? {})) {
    const field = PROFILE_MAP[key];
    if (!field) continue;
    const next = coerce(field, value);
    if (next === null || next === undefined || next === "") continue;
    const current = profile?.[field];
    const same = String(current ?? "") === String(next);
    if (same) continue;
    rows.push({
      key,
      field,
      label: FIELD_LABEL[key] ?? key,
      current: current ?? null,
      value: next,
      conflict: current !== null && current !== undefined && current !== "",
    });
  }
  return rows;
}

export const DEMO_EXTRACTION = {
  documentType: "income_certificate",
  data: {
    fullName: "Rahul Sharma",
    annualIncome: 420000,
    state: "West Bengal",
    district: "Kolkata",
    issueDate: "2026-06-12",
  },
  confidence: 0.95,
  warnings: ["DEMO DATA — this extraction is a fixed sample, not read from your file."],
};
