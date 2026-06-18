import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../lib/supabase-server';

export async function GET() {
  const supabase = getSupabaseServer();
  const { data, error } = await supabase.from('categories').select('*').order('name');
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ categories: data });
}

export async function POST(request) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const body = await request.json();
  if (!body.name || body.name.trim().length === 0) {
    return NextResponse.json({ error: 'Nazwa kategorii jest wymagana' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('categories')
    .insert({ name: body.name.trim(), kind: body.kind || 'wydatek', icon: body.icon || 'ti-tag' })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ category: data });
}
