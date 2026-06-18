import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../../lib/supabase-server';

export async function PATCH(request, { params }) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const body = await request.json();
  const updatable = {};
  for (const field of ['amount', 'occurred_on', 'merchant', 'description', 'category_id', 'type']) {
    if (body[field] !== undefined) updatable[field] = body[field];
  }

  // RLS w bazie i tak wymusi: wlasciciel lub admin. Tu tylko przekazujemy dalej.
  const { data, error } = await supabase
    .from('transactions')
    .update(updatable)
    .eq('id', params.id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ transaction: data });
}

export async function DELETE(request, { params }) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const { error } = await supabase.from('transactions').delete().eq('id', params.id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ success: true });
}
