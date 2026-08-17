import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const schema = z.object({
  messages: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().trim().min(1).max(2000),
      }),
    )
    .min(1)
    .max(20),
  context: z.string().max(4000).optional(),
});

export const askSaathi = createServerFn({ method: "POST" })
  .inputValidator((data) => schema.parse(data))
  .handler(async ({ data }) => {
    const apiKey = process.env["LOVABLE_API_KEY"];
    if (!apiKey) throw new Error("AI is not configured right now.");

    const system = [
      "You are Saathi AI, a warm, simple-spoken guide to Indian government welfare schemes.",
      "Answer in short, plain sentences. Avoid jargon. Use rupee amounts and Indian context.",
      "If the user writes in Hindi or Hinglish, reply in the same language.",
      "Never ask for Aadhaar numbers, bank details, OTPs or passwords.",
      "Always remind users to verify details on the official government portal before applying.",
      data.context ? `Here is the user's profile context: ${data.context}` : "",
    ]
      .filter(Boolean)
      .join(" ");

    const response = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "google/gemini-3.5-flash",
        messages: [{ role: "system", content: system }, ...data.messages],
      }),
    });

    if (response.status === 429) throw new Error("Too many questions right now. Try again shortly.");
    if (response.status === 402) throw new Error("AI credits are exhausted for this workspace.");
    if (!response.ok) throw new Error("Saathi AI could not answer just now.");

    const json = await response.json();
    return { reply: json.choices?.[0]?.message?.content ?? "Sorry, I could not answer that." };
  });
