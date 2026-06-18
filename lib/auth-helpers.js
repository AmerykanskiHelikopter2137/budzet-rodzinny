import { getSupabaseServer } from './supabase-server';

export async function getCurrentProfile() {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('id, display_name, role')
    .eq('id', user.id)
    .single();

  return profile;
}

export function isAdmin(profile) {
  return profile?.role === 'admin';
}
