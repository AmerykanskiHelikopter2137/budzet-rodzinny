'use client';

import { useEffect, useState } from 'react';
import { getSupabaseBrowser } from './supabase-browser';

export function useProfile() {
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const supabase = getSupabaseBrowser();
    let active = true;

    async function load() {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        if (active) { setProfile(null); setLoading(false); }
        return;
      }
      const { data } = await supabase
        .from('profiles')
        .select('id, display_name, role')
        .eq('id', user.id)
        .single();
      if (active) { setProfile(data); setLoading(false); }
    }

    load();
    return () => { active = false; };
  }, []);

  return { profile, loading, isAdmin: profile?.role === 'admin' };
}
