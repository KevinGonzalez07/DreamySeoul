-- is_admin() solo la necesitan las políticas de usuarios autenticados
revoke execute on function public.is_admin() from public, anon;
grant execute on function public.is_admin() to authenticated;

-- Funciones de trigger: nadie debe poder llamarlas directamente
revoke execute on function public.handle_new_user() from public, anon, authenticated;
revoke execute on function public.set_updated_at() from public, anon, authenticated;