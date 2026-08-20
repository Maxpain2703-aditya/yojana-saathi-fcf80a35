import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { demoResult, extractWithAi } from "./documents.server";

export const extractDocument = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data) =>
    z.object({ documentId: z.string().uuid(), demo: z.boolean().optional() }).parse(data),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: doc, error: docError } = await supabase
      .from("citizen_documents")
      .select("*")
      .eq("id", data.documentId)
      .eq("user_id", userId)
      .maybeSingle();
    if (docError || !doc) throw new Error("Document not found.");

    await supabase
      .from("citizen_documents")
      .update({ status: "processing", error_message: null })
      .eq("id", doc.id);

    const finish = async (result) => {
      await supabase
        .from("citizen_documents")
        .update({
          status: "needs_review",
          doc_type: result.docType,
          extracted_data: result.data,
          confidence: result.confidence,
          warnings: result.warnings,
          is_demo: result.isDemo,
          error_message: null,
        })
        .eq("id", doc.id);
      return { ok: true, ...result };
    };

    const fail = async (code) => {
      await supabase
        .from("citizen_documents")
        .update({ status: "failed", error_message: code })
        .eq("id", doc.id);
      return { ok: false, code };
    };

    if (data.demo) return finish(demoResult());

    try {
      const { data: file, error: fileError } = await supabase.storage
        .from("citizen-documents")
        .download(doc.file_path);
      if (fileError || !file) throw Object.assign(new Error("no file"), { code: "unreadable" });

      const bytes = new Uint8Array(await file.arrayBuffer());
      if (bytes.byteLength === 0 || bytes.byteLength > 10 * 1024 * 1024) {
        throw Object.assign(new Error("bad size"), { code: "unreadable" });
      }
      let binary = "";
      for (let i = 0; i < bytes.length; i += 8192) {
        binary += String.fromCharCode(...bytes.subarray(i, i + 8192));
      }
      const base64 = btoa(binary);

      const result = await extractWithAi({ mimeType: doc.mime_type, base64 });
      if (result.unknown) {
        await supabase
          .from("citizen_documents")
          .update({
            status: "needs_review",
            doc_type: "unknown",
            extracted_data: result.data,
            confidence: result.confidence,
            warnings: result.warnings,
          })
          .eq("id", doc.id);
        return { ok: false, code: "unknown_document", ...result };
      }
      return finish(result);
    } catch (error) {
      console.error("[documents] extraction failed", error?.code ?? error);
      return fail(error?.code ?? "ai_error");
    }
  });
