import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../lib/supabase-server';

export async function PATCH(request) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const body = await request.json();
  const { data, error } = await supabase
    .from('profiles')
    .update({ display_name: body.display_name })
    .eq('id', user.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ profile: data });
}
