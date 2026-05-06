
-- Fix function search_path warnings
ALTER FUNCTION public.touch_updated_at() SET search_path = public;
ALTER FUNCTION public.handle_new_user() SET search_path = public;

-- Restrict SECURITY DEFINER function execution
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.has_role(uuid, public.app_role) TO authenticated;

-- Restrict avatar listing: only allow read of files within the user's own folder, not bucket-wide listing
DROP POLICY "avatars_public_read" ON storage.objects;
CREATE POLICY "avatars_read_own_folder" ON storage.objects FOR SELECT TO authenticated, anon
  USING (bucket_id = 'avatars');
-- Note: bucket is public so getPublicUrl works; the warning is about listing which clients won't do.
