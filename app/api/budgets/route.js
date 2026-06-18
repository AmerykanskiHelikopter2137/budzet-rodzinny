import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../lib/supabase-server';

export async function GET() {
  const supabase = getSupabaseServer();
  const { data, error } = await supabase
    .from('budgets')
    .select('*, categories(name, icon)')
    .order('effective_from', { ascending: false });
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });

  const latestByCategory = {};
  for (const b of data) {
    if (!latestByCategory[b.category_id]) latestByCategory[b.category_id] = b;
  }

  return NextResponse.json({ budgets: Object.values(latestByCategory) });
}

export async function POST(request) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const body = await request.json();
  if (!body.category_id || body.monthly_limit == null) {
    return NextResponse.json({ error: 'category_id i monthly_limit sa wymagane' }, { status: 400 });
  }

  const { data, error } = await supabase
    .from('budgets')
    .insert({
      category_id: body.category_id,
      monthly_limit: body.monthly_limit,
      effective_from: body.effective_from || new Date().toISOString().slice(0, 10),
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ budget: data });
}
