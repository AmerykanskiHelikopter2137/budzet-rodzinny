'use client';

import { useState, useRef } from 'react';
import { getSupabaseBrowser } from '../lib/supabase-browser';

function fileToBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(',')[1]);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export default function AddExpenseForm({ categories, onSaved, onClose }) {
  const [mode, setMode] = useState('text');
  const [textInput, setTextInput] = useState('');
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [parsing, setParsing] = useState(false);
  const [parsed, setParsed] = useState(null);
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const fileInputRef = useRef(null);

  function handleFileSelect(e) {
    const file = e.target.files[0];
    if (!file) return;
    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  }

  async function handleParse() {
    setError('');
    setParsing(true);
    try {
      let body;
      if (mode === 'text') {
        if (!textInput.trim()) {
          setError('Wpisz opis wydatku.');
          setParsing(false);
          return;
        }
        body = { mode: 'text', text: textInput };
      } else {
        if (!imageFile) {
          setError('Wybierz zdjęcie.');
          setParsing(false);
          return;
        }
        const base64 = await fileToBase64(imageFile);
        body = { mode: 'image', imageBase64: base64, mimeType: imageFile.type };
      }

      const res = await fetch('/api/parse-receipt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Błąd przetwarzania');
      setParsed(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setParsing(false);
    }
  }

  async function handleSave() {
    setSaving(true);
    setError('');
    try {
      let receiptPath = null;
      if (mode === 'image' && imageFile) {
        const supabase = getSupabaseBrowser();
        const path = `${Date.now()}_${imageFile.name}`;
        const { data: uploadData, error: uploadError } = await supabase.storage
          .from('receipts')
          .upload(path, imageFile);
        if (!uploadError) receiptPath = uploadData.path;
      }

      const res = await fetch('/api/transactions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: parsed.type,
          amount: parseFloat(parsed.amount),
          occurred_on: parsed.occurred_on,
          merchant: parsed.merchant,
          description: parsed.description,
          category_id: parsed.category_id,
          category_name: parsed.category_id ? null : parsed.category_name,
          source: mode === 'image' ? 'photo' : 'text',
          receipt_image_path: receiptPath,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Nie udało się zapisać');
      onSaved(data.transaction);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  function updateParsed(field, value) {
    setParsed({ ...parsed, [field]: value });
  }

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'flex-end', justifyContent: 'center', zIndex: 50 }}>
      <div style={{ background: '#f4f3ef', borderRadius: '16px 16px 0 0', padding: '1.5rem', width: '100%', maxWidth: '480px', maxHeight: '90vh', overflowY: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 500 }}>Nowy wydatek</h2>
          <button onClick={onClose} style={{ border: 'none', background: 'none', padding: 4 }} aria-label="Zamknij">
            <i className="ti ti-x" style={{ fontSize: 18 }}></i>
          </button>
        </div>

        {!parsed && (
          <>
            <div className="row" style={{ marginBottom: '1rem' }}>
              <button
                onClick={() => setMode('text')}
                style={mode === 'text' ? { borderColor: '#534ab7', color: '#534ab7' } : {}}
              >
                Opisz
              </button>
              <button
                onClick={() => setMode('image')}
                style={mode === 'image' ? { borderColor: '#534ab7', color: '#534ab7' } : {}}
              >
                Zdjęcie
              </button>
            </div>

            {mode === 'text' ? (
              <div className="field">
                <textarea
                  rows={3}
                  placeholder='np. "taxi wczoraj, 45 zł" albo "wypłata 9500 zł"'
                  value={textInput}
                  onChange={(e) => setTextInput(e.target.value)}
                />
              </div>
            ) : (
              <div className="field">
                <input ref={fileInputRef} type="file" accept="image/*" capture="environment" onChange={handleFileSelect} />
                {imagePreview && (
                  <img src={imagePreview} alt="Podgląd paragonu" style={{ width: '100%', borderRadius: 8, marginTop: 8 }} />
                )}
              </div>
            )}

            {error && <p style={{ color: '#a32d2d', fontSize: '13px', marginBottom: 12 }}>{error}</p>}

            <button className="primary" style={{ width: '100%' }} onClick={handleParse} disabled={parsing}>
              {parsing ? 'Analizuję...' : 'Dalej'}
            </button>
          </>
        )}

        {parsed && (
          <>
            <div className="card" style={{ background: '#E6F1FB', borderColor: '#85B7EB', marginBottom: 12 }}>
              <p style={{ fontSize: 12, color: '#0C447C' }}>
                <i className="ti ti-sparkles" style={{ marginRight: 6 }}></i>
                AI rozpoznało to jako <strong>{parsed.category_name}</strong>
                {parsed.confidence === 'low' && ' — sprawdź dokładnie, niska pewność odczytu'}
              </p>
            </div>

            {parsed.category_is_new && (
              <div className="card" style={{ background: '#FAEEDA', borderColor: '#EF9F27', marginBottom: 12 }}>
                <p style={{ fontSize: 12, color: '#633806' }}>
                  Kategoria &quot;{parsed.category_name}&quot; jeszcze nie istnieje — zostanie utworzona automatycznie po zapisaniu.
                </p>
              </div>
            )}

            <div className="row field">
              <div>
                <label className="label">Kwota (zł)</label>
                <input type="number" step="0.01" value={parsed.amount} onChange={(e) => updateParsed('amount', e.target.value)} />
              </div>
              <div>
                <label className="label">Data</label>
                <input type="date" value={parsed.occurred_on} onChange={(e) => updateParsed('occurred_on', e.target.value)} />
              </div>
            </div>

            <div className="field">
              <label className="label">Kategoria</label>
              <select
                value={parsed.category_id || '__new__'}
                onChange={(e) => {
                  if (e.target.value === '__new__') {
                    updateParsed('category_id', null);
                  } else {
                    const cat = categories.find((c) => c.id === e.target.value);
                    setParsed({ ...parsed, category_id: cat.id, category_name: cat.name, category_is_new: false });
                  }
                }}
              >
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
                <option value="__new__">+ Nowa: {parsed.category_name}</option>
              </select>
            </div>

            <div className="field">
              <label className="label">Sprzedawca / opis</label>
              <input type="text" value={parsed.merchant || ''} onChange={(e) => updateParsed('merchant', e.target.value)} />
            </div>

            <div className="field">
              <label className="label">Typ</label>
              <select value={parsed.type} onChange={(e) => updateParsed('type', e.target.value)}>
                <option value="wydatek">Wydatek</option>
                <option value="przychod">Przychód</option>
              </select>
            </div>

            {error && <p style={{ color: '#a32d2d', fontSize: '13px', marginBottom: 12 }}>{error}</p>}

            <div className="row">
              <button onClick={() => setParsed(null)} disabled={saving}>Wróć</button>
              <button className="primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Zapisuję...' : 'Zapisz wydatek'}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
