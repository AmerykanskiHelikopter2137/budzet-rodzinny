import { GoogleGenerativeAI } from '@google/generative-ai';

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

const RESPONSE_SCHEMA_HINT = `
Odpowiedz WYLACZNIE w formacie JSON (bez markdown, bez backtickow, bez komentarzy), o tej strukturze:
{
  "type": "wydatek" albo "przychod",
  "amount": liczba (np. 84.50),
  "occurred_on": "RRRR-MM-DD" (jesli nie podano daty, uzyj dzisiejszej: TODAY_PLACEHOLDER),
  "merchant": "nazwa sprzedawcy albo null",
  "description": "krotki opis po polsku",
  "category_name": "nazwa kategorii — wybierz najlepiej pasujaca z listy istniejacych, JESLI ZADNA NIE PASUJE dobrze, zaproponuj nowa, krotka nazwe (1-2 slowa, po polsku, z wielkiej litery)",
  "category_is_new": true albo false,
  "confidence": "high" albo "medium" albo "low"
}
Jesli czegos nie da sie ustalic z pewnoscia, zwroc najlepsza rozsadna ocene a confidence ustaw na "low" lub "medium".
Kwota zawsze jako liczba dodatnia, bez symbolu waluty.
`;

function buildPrompt(existingCategories, today) {
  const catList = existingCategories.map((c) => c.name).join(', ');
  return `Jestes asystentem finansowym rodziny. Przeanalizuj ponizsze wejscie (zdjecie paragonu/przelewu albo opis tekstowy wydatku lub przychodu) i wyciagnij dane.

Istniejace kategorie w systemie: ${catList}

${RESPONSE_SCHEMA_HINT.replace('TODAY_PLACEHOLDER', today)}`;
}

function cleanJsonResponse(text) {
  const cleaned = text.replace(/```json|```/g, '').trim();
  return JSON.parse(cleaned);
}

export async function parseExpenseFromText(text, existingCategories) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const today = new Date().toISOString().slice(0, 10);
  const prompt = buildPrompt(existingCategories, today) + `\n\nOpis od uzytkownika: "${text}"`;

  const result = await model.generateContent(prompt);
  const responseText = result.response.text();
  return cleanJsonResponse(responseText);
}

export async function parseExpenseFromImage(base64Image, mimeType, existingCategories) {
  const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
  const today = new Date().toISOString().slice(0, 10);
  const prompt = buildPrompt(existingCategories, today) +
    `\n\nTo jest zdjecie paragonu albo screenshot z aplikacji bankowej. Odczytaj kwote, date i sprzedawce.`;

  const result = await model.generateContent([
    prompt,
    { inlineData: { data: base64Image, mimeType } },
  ]);
  const responseText = result.response.text();
  return cleanJsonResponse(responseText);
}
