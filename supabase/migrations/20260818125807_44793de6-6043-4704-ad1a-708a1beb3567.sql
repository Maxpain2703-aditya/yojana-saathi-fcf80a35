CREATE TABLE public.citizen_documents (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  file_path text NOT NULL,
  file_name text NOT NULL,
  mime_type text NOT NULL,
  file_size integer NOT NULL DEFAULT 0,
  doc_type text NOT NULL DEFAULT 'unknown',
  status text NOT NULL DEFAULT 'uploaded',
  extracted_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  confidence numeric,
  warnings text[] NOT NULL DEFAULT '{}',
  is_demo boolean NOT NULL DEFAULT false,
  error_message text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.citizen_documents TO authenticated;
GRANT ALL ON public.citizen_documents TO service_role;

ALTER TABLE public.citizen_documents ENABLE ROW LEVEL SECURITY;

CREATE POLICY "own documents" ON public.citizen_documents FOR ALL TO authenticated
  USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

CREATE TRIGGER citizen_documents_updated BEFORE UPDATE ON public.citizen_documents
  FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();

CREATE INDEX citizen_documents_user_idx ON public.citizen_documents(user_id, created_at DESC);

CREATE POLICY "citizen docs read own" ON storage.objects FOR SELECT TO authenticated
  USING (bucket_id = 'citizen-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "citizen docs insert own" ON storage.objects FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'citizen-documents' AND auth.uid()::text = (storage.foldername(name))[1]);
CREATE POLICY "citizen docs delete own" ON storage.objects FOR DELETE TO authenticated
  USING (bucket_id = 'citizen-documents' AND auth.uid()::text = (storage.foldername(name))[1]);