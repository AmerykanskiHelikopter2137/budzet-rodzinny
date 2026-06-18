import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../../lib/supabase-server';

export async function PATCH(request, { params }) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const body = await request.json();
  const { data, error } = await supabase
    .from('categories')
    .update({ name: body.name })
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ category: data });
}

export async function DELETE(request, { params }) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const { error } = await supabase.from('categories').delete().eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
