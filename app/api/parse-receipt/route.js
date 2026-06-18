import { NextResponse } from 'next/server';
import { getSupabaseServer } from '../../../lib/supabase-server';
import { parseExpenseFromText, parseExpenseFromImage } from '../../../lib/gemini';

export async function POST(request) {
  const supabase = getSupabaseServer();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: 'Musisz byc zalogowany' }, { status: 401 });
  }

  const body = await request.json();
  const { data: categories } = await supabase.from('categories').select('id, name, kind');

  try {
    let result;
    if (body.mode === 'text') {
      if (!body.text || body.text.trim().length === 0) {
        return NextResponse.json({ error: 'Opis nie moze byc pusty' }, { status: 400 });
      }
      result = await parseExpenseFromText(body.text, categories);
    } else if (body.mode === 'image') {
      if (!body.imageBase64) {
        return NextResponse.json({ error: 'Brak obrazu' }, { status: 400 });
      }
      result = await parseExpenseFromImage(body.imageBase64, body.mimeType || 'image/jpeg', categories);
    } else {
      return NextResponse.json({ error: 'Nieznany mode' }, { status: 400 });
    }

    const matched = categories.find(
      (c) => c.name.toLowerCase() === (result.category_name || '').toLowerCase()
    );

    return NextResponse.json({
      ...result,
      category_id: matched ? matched.id : null,
      category_is_new: !matched,
    });
  } catch (err) {
    console.error('Gemini parse error:', err);
    return NextResponse.json(
      { error: 'Nie udalo sie przetworzyc danych. Sprobuj wpisac recznie.' },
      { status: 500 }
    );
  }
}
