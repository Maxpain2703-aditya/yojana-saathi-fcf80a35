import { supabase } from "@/integrations/supabase/client";

export async function fetchSchemes() {
  const { data, error } = await supabase
    .from("schemes")
    .select("*")
    .eq("active", true)
    .order("name");
  if (error) throw error;
  return data ?? [];
}

export async function fetchSchemeBySlug(slug) {
  const { data, error } = await supabase
    .from("schemes")
    .select("*")
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw error;
  return data;
}

export async function fetchCategories() {
  const { data, error } = await supabase.from("categories").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase.from("profiles").select("*").eq("id", userId).maybeSingle();
  if (error) throw error;
  return data;
}

export async function saveProfile(userId, patch) {
  const { data, error } = await supabase
    .from("profiles")
    .upsert({ id: userId, ...patch })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function fetchSavedSchemes(userId) {
  const { data, error } = await supabase
    .from("saved_schemes")
    .select("id, created_at, scheme:schemes(*)")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function toggleSaveScheme(userId, schemeId, saved) {
  if (saved) {
    const { error } = await supabase
      .from("saved_schemes")
      .delete()
      .eq("user_id", userId)
      .eq("scheme_id", schemeId);
    if (error) throw error;
    return false;
  }
  const { error } = await supabase
    .from("saved_schemes")
    .insert({ user_id: userId, scheme_id: schemeId });
  if (error) throw error;
  return true;
}

export async function fetchApplications(userId) {
  const { data, error } = await supabase
    .from("applications")
    .select("*, scheme:schemes(*)")
    .eq("user_id", userId)
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function upsertApplication(payload) {
  const { data, error } = await supabase
    .from("applications")
    .upsert(payload)
    .select("*, scheme:schemes(*)")
    .single();
  if (error) throw error;
  return data;
}

export async function deleteApplication(id) {
  const { error } = await supabase.from("applications").delete().eq("id", id);
  if (error) throw error;
}

export async function fetchIsAdmin(userId) {
  const { data, error } = await supabase
    .from("user_roles")
    .select("role")
    .eq("user_id", userId)
    .eq("role", "admin")
    .maybeSingle();
  if (error) return false;
  return Boolean(data);
}

export async function adminUpsertScheme(payload) {
  const { data, error } = await supabase.from("schemes").upsert(payload).select().single();
  if (error) throw error;
  return data;
}

export async function adminFetchAllSchemes() {
  const { data, error } = await supabase.from("schemes").select("*").order("name");
  if (error) throw error;
  return data ?? [];
}

export async function fetchDocuments(userId) {
  const { data, error } = await supabase
    .from("citizen_documents")
    .select("*")
    .eq("user_id", userId)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data ?? [];
}

export async function uploadDocument(userId, file) {
  const id = crypto.randomUUID();
  const ext = (file.name.split(".").pop() || "bin").toLowerCase();
  const path = `${userId}/${id}/original.${ext}`;
  const { error: uploadError } = await supabase.storage
    .from("citizen-documents")
    .upload(path, file, { contentType: file.type, upsert: false });
  if (uploadError) throw uploadError;

  const { data, error } = await supabase
    .from("citizen_documents")
    .insert({
      id,
      user_id: userId,
      file_path: path,
      file_name: file.name,
      mime_type: file.type,
      file_size: file.size,
      status: "uploaded",
    })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateDocument(id, patch) {
  const { data, error } = await supabase
    .from("citizen_documents")
    .update(patch)
    .eq("id", id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteDocument(doc) {
  await supabase.storage.from("citizen-documents").remove([doc.file_path]);
  const { error } = await supabase.from("citizen_documents").delete().eq("id", doc.id);
  if (error) throw error;
}
