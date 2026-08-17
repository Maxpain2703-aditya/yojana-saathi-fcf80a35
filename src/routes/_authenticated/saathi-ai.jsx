import { useQuery } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { Loader2, Send, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

import { AppShell, PageHeading } from "@/components/AppShell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { fetchIsAdmin, fetchProfile } from "@/lib/api";
import { useAuth } from "@/lib/auth-context";
import { DISCLAIMER } from "@/lib/constants";
import { ageFromDob } from "@/lib/matching";
import { askSaathi } from "@/lib/saathi.functions";

export const Route = createFileRoute("/_authenticated/saathi-ai")({
  head: () => ({
    meta: [
      { title: "Saathi AI — ask anything about government schemes" },
      {
        name: "description",
        content:
          "Ask Saathi AI about eligibility, documents and how to apply for Indian government schemes, in simple language.",
      },
      { property: "og:title", content: "Saathi AI — Yojana Saathi" },
      {
        property: "og:description",
        content: "A friendly AI guide for Indian government welfare schemes.",
      },
    ],
  }),
  component: SaathiAiPage,
});

const SUGGESTIONS = [
  "Which schemes can help me start a small business?",
  "What documents do I need for PM-Kisan?",
  "मुझे बेटी की पढ़ाई के लिए कौन सी योजना मिल सकती है?",
  "How do I check my application status?",
];

function SaathiAiPage() {
  const { user } = useAuth();
  const ask = useServerFn(askSaathi);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [pending, setPending] = useState(false);
  const endRef = useRef(null);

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

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, pending]);

  async function send(text) {
    const content = text.trim();
    if (!content || pending) return;
    const next = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setPending(true);
    try {
      const p = profileQuery.data;
      const context = p
        ? [
            p.state && `State: ${p.state}`,
            ageFromDob(p.date_of_birth) && `Age: ${ageFromDob(p.date_of_birth)}`,
            p.gender && `Gender: ${p.gender}`,
            p.occupation && `Occupation: ${p.occupation}`,
            p.annual_income && `Annual household income: Rs ${p.annual_income}`,
            p.social_category && `Social category: ${p.social_category}`,
            p.area_type && `Area: ${p.area_type}`,
          ]
            .filter(Boolean)
            .join(", ")
        : undefined;

      const result = await ask({ data: { messages: next.slice(-10), context } });
      setMessages([...next, { role: "assistant", content: result.reply }]);
    } catch (error) {
      toast.error(error?.message ?? "Saathi AI could not answer just now.");
      setMessages(next);
    } finally {
      setPending(false);
    }
  }

  return (
    <AppShell isAdmin={adminQuery.data}>
      <PageHeading
        title="Saathi AI"
        description="Ask about eligibility, documents or how to apply — in English, Hindi or Hinglish."
      />

      <div className="surface-card flex h-[62vh] min-h-[420px] flex-col">
        <div className="flex-1 space-y-4 overflow-y-auto p-5">
          {messages.length === 0 && (
            <div className="mx-auto max-w-md py-8 text-center">
              <Sparkles className="mx-auto h-8 w-8 text-primary" aria-hidden="true" />
              <h2 className="mt-3 text-lg font-bold">Namaste! How can I help?</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                I explain schemes in simple language. Try one of these:
              </p>
              <div className="mt-4 grid gap-2">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => send(s)}
                    className="rounded-xl border border-border px-4 py-2.5 text-left text-sm transition-colors hover:bg-muted/60"
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          )}

          {messages.map((m, i) => (
            <div
              key={i}
              className={m.role === "user" ? "flex justify-end" : "flex justify-start"}
            >
              <div
                className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm ${
                  m.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground"
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {pending && (
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> Saathi is thinking…
            </div>
          )}
          <div ref={endRef} />
        </div>

        <form
          className="flex items-end gap-2 border-t border-border p-4"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                send(input);
              }
            }}
            rows={1}
            maxLength={2000}
            placeholder="Ask about any scheme…"
            aria-label="Message Saathi AI"
            className="max-h-32 min-h-11 resize-none"
          />
          <Button type="submit" size="icon" disabled={pending || !input.trim()} aria-label="Send">
            <Send className="h-4 w-4" />
          </Button>
        </form>
      </div>

      <p className="mt-4 text-xs text-muted-foreground">{DISCLAIMER}</p>
    </AppShell>
  );
}
