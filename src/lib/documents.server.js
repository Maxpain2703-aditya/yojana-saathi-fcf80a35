// Server-only helpers for document intelligence. Never imported by components.
import {
  DEMO_EXTRACTION,
  EXTRACTION_FIELDS,
  sanitizeExtraction,
  validateExtraction,
} from "./documents";

const GATEWAY = "https://ai.gateway.lovable.dev/v1/chat/completions";
const MODEL = "google/gemini-3.5-flash";

export function buildSystemPrompt() {
  const schemaHint = Object.entries(EXTRACTION_FIELDS)
    .filter(([type]) => type !== "unknown")
    .map(([type, fields]) => `${type}: ${fields.join(", ")}`)
    .join("\n");

  return [
    "You read Indian government/citizen documents and return STRICT JSON only.",
    "First identify the document type from this list:",
    Object.keys(EXTRACTION_FIELDS).join(", "),
    "If you are not reasonably sure of the type, use \"unknown\".",
    "Then extract ONLY the fields listed for that type:",
    schemaHint,
    "PRIVACY RULE: never output Aadhaar, PAN, bank account, card, CVV, PIN, OTP, UPI or password data, even if visible.",
    "Amounts must be plain numbers (no currency symbols or commas). Dates must be YYYY-MM-DD.",
    'Respond with exactly this JSON shape and nothing else: {"documentType":"","confidence":0,"data":{},"warnings":[]}',
  ].join("\n");
}

function contentBlock(mimeType, base64) {
  const dataUrl = `data:${mimeType};base64,${base64}`;
  if (mimeType === "application/pdf") {
    return { type: "file", file: { filename: "document.pdf", file_data: dataUrl } };
  }
  return { type: "image_url", image_url: { url: dataUrl } };
}

function parseJson(text) {
  const cleaned = String(text ?? "")
    .replace(/```json/gi, "")
    .replace(/```/g, "")
    .trim();
  const start = cleaned.indexOf("{");
  const end = cleaned.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("unparseable");
  return JSON.parse(cleaned.slice(start, end + 1));
}

export function normalise(result, isDemo) {
  const docType = EXTRACTION_FIELDS[result?.documentType] ? result.documentType : "unknown";
  const data = docType === "unknown" ? {} : sanitizeExtraction(docType, result?.data ?? {});
  const confidence = Number(result?.confidence);
  const warnings = [
    ...(Array.isArray(result?.warnings) ? result.warnings.slice(0, 5).map(String) : []),
    ...validateExtraction(data),
  ];
  const lowConfidence = !Number.isFinite(confidence) || confidence < 0.45;
  return {
    docType: docType === "unknown" || lowConfidence ? docType : docType,
    unknown: docType === "unknown" || lowConfidence || Object.keys(data).length === 0,
    data,
    confidence: Number.isFinite(confidence) ? Math.max(0, Math.min(1, confidence)) : null,
    warnings,
    isDemo: Boolean(isDemo),
  };
}

export function demoResult() {
  return normalise(
    {
      documentType: DEMO_EXTRACTION.documentType,
      confidence: DEMO_EXTRACTION.confidence,
      data: DEMO_EXTRACTION.data,
      warnings: DEMO_EXTRACTION.warnings,
    },
    true,
  );
}

/** Calls the AI gateway. Throws an object with a `code` for friendly handling. */
export async function extractWithAi({ mimeType, base64 }) {
  const apiKey = process.env["LOVABLE_API_KEY"];
  if (!apiKey) {
    const err = new Error("AI unavailable");
    err.code = "ai_unavailable";
    throw err;
  }

  const response = await fetch(GATEWAY, {
    method: "POST",
    headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: MODEL,
      messages: [
        { role: "system", content: buildSystemPrompt() },
        {
          role: "user",
          content: [
            { type: "text", text: "Identify and extract this document." },
            contentBlock(mimeType, base64),
          ],
        },
      ],
    }),
  });

  if (!response.ok) {
    const err = new Error(`gateway ${response.status}`);
    err.code =
      response.status === 429
        ? "rate_limited"
        : response.status === 402 || response.status === 403
          ? "ai_unavailable"
          : "ai_error";
    throw err;
  }

  const json = await response.json();
  try {
    return normalise(parseJson(json.choices?.[0]?.message?.content), false);
  } catch {
    const err = new Error("unparseable");
    err.code = "unreadable";
    throw err;
  }
}
