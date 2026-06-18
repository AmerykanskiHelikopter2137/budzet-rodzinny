import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../lib/supabase-server';

export async function GET(request) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const month = searchParams.get('month');

  let query = supabase
    .from('transactions')
    .select('*, categories(name, icon)')
    .order('occurred_on', { ascending: false });

  if (month) {
    const start = `${month}-01`;
    const end = new Date(new Date(start).getFullYear(), new Date(start).getMonth() + 1, 0)
      .toISOString().slice(0, 10);
    query = query.gte('occurred_on', start).lte('occurred_on', end);
  }

  const { data, error } = await query;
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ transactions: data });
}

export async function POST(request) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });

  const body = await request.json();
  let categoryId = body.category_id;

  if (!categoryId && body.category_name) {
    const { data: newCat, error: catError } = await supabase
      .from('categories')
      .insert({
        name: body.category_name,
        kind: body.type === 'przychod' ? 'przychod' : 'wydatek',
        created_by_ai: true,
      })
      .select()
      .single();
    if (catError) return NextResponse.json({ error: catError.message }, { status: 500 });
    categoryId = newCat.id;
  }

  const { data, error } = await supabase
    .from('transactions')
    .insert({
      user_id: user.id,
      category_id: categoryId,
      type: body.type,
      amount: body.amount,
      occurred_on: body.occurred_on,
      merchant: body.merchant || null,
      description: body.description || null,
      source: body.source || 'manual',
      receipt_image_path: body.receipt_image_path || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ transaction: data });
}
