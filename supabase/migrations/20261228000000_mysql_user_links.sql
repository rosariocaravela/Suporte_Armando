CREATE TABLE IF NOT EXISTS public.mysql_user_links (
  auth_user_id UUID PRIMARY KEY REFERENCES auth.users (id) ON DELETE CASCADE,
  mysql_user_id BIGINT NOT NULL UNIQUE
    CHECK (mysql_user_id BETWEEN 1 AND 4294967295),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

ALTER TABLE public.mysql_user_links ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.mysql_user_links FROM anon, authenticated;
GRANT SELECT ON TABLE public.mysql_user_links TO authenticated;
GRANT ALL ON TABLE public.mysql_user_links TO service_role;

DROP POLICY IF EXISTS "Users can read their own MySQL profile link"
  ON public.mysql_user_links;

CREATE POLICY "Users can read their own MySQL profile link"
  ON public.mysql_user_links
  FOR SELECT
  TO authenticated
  USING ((SELECT auth.uid()) = auth_user_id);
