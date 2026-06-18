'use client';

import { useState, useMemo } from 'react';
import Link from 'next/link';
import { Line, Doughnut } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
} from 'chart.js';
import AddExpenseForm from '../../components/AddExpenseForm';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, ArcElement, Tooltip);

const PALETTE = ['#534AB7', '#0F6E56', '#993C1D', '#993556', '#5F5E5A', '#185FA5', '#3B6D11', '#854F0B', '#D4537E', '#7F77DD'];

function fmt(n) {
  return Math.round(n).toLocaleString('pl-PL') + ' zł';
}

function monthKey(dateStr) {
  return dateStr.slice(0, 7);
}

export default function DashboardClient({ initialCategories, initialBudgets, initialTransactions }) {
  const [categories, setCategories] = useState(initialCategories);
  const [budgets] = useState(initialBudgets);
  const [transactions, setTransactions] = useState(initialTransactions);
  const [showForm, setShowForm] = useState(false);

  const months = useMemo(() => {
    const set = new Set(transactions.map((t) => monthKey(t.occurred_on)));
    set.add(new Date().toISOString().slice(0, 7));
    return Array.from(set).sort();
  }, [transactions]);

  const [selectedMonth, setSelectedMonth] = useState(months[months.length - 1]);

  const monthTx = transactions.filter((t) => monthKey(t.occurred_on) === selectedMonth);
  const expenses = monthTx.filter((t) => t.type === 'wydatek');
  const income = monthTx.filter((t) => t.type === 'przychod');
  const totalExpenses = expenses.reduce((s, t) => s + parseFloat(t.amount), 0);
  const totalIncome = income.reduce((s, t) => s + parseFloat(t.amount), 0);
  const balance = totalIncome - totalExpenses;

  const byCategory = {};
  for (const t of expenses) {
    const name = t.categories?.name || 'Inne';
    byCategory[name] = (byCategory[name] || 0) + parseFloat(t.amount);
  }

  const budgetByCategoryId = {};
  for (const b of budgets) budgetByCategoryId[b.category_id] = parseFloat(b.monthly_limit);

  function handleSaved(newTx) {
    setTransactions([newTx, ...transactions]);
    setShowForm(false);
    if (newTx.category_id && !categories.find((c) => c.id === newTx.category_id)) {
      fetch('/api/categories').then((r) => r.json()).then((d) => setCategories(d.categories));
    }
  }

  const last6Months = useMemo(() => {
    const arr = [];
    const d = new Date(selectedMonth + '-01');
    for (let i = 5; i >= 0; i--) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      arr.push(m.toISOString().slice(0, 7));
    }
    return arr;
  }, [selectedMonth]);

  const trendExpenses = last6Months.map((m) =>
    transactions.filter((t) => monthKey(t.occurred_on) === m && t.type === 'wydatek')
      .reduce((s, t) => s + parseFloat(t.amount), 0)
  );
  const trendIncome = last6Months.map((m) =>
    transactions.filter((t) => monthKey(t.occurred_on) === m && t.type === 'przychod')
      .reduce((s, t) => s + parseFloat(t.amount), 0)
  );

  const pieLabels = Object.keys(byCategory);
  const pieValues = Object.values(byCategory);

  return (
    <div className="container" style={{ maxWidth: 720 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem', flexWrap: 'wrap', gap: 10 }}>
        <h1 style={{ fontSize: 20, fontWeight: 500 }}>Dashboard</h1>
        <select value={selectedMonth} onChange={(e) => setSelectedMonth(e.target.value)} style={{ width: 'auto' }}>
          {months.map((m) => (
            <option key={m} value={m}>
              {new Date(m + '-01').toLocaleDateString('pl-PL', { year: 'numeric', month: 'long' })}
            </option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: 10, marginBottom: '1rem' }}>
        <div className="card" style={{ margin: 0 }}>
          <p className="label">Wydatki</p>
          <p style={{ fontSize: 22, fontWeight: 500 }}>{fmt(totalExpenses)}</p>
        </div>
        <div className="card" style={{ margin: 0 }}>
          <p className="label">Przychody</p>
          <p style={{ fontSize: 22, fontWeight: 500 }}>{fmt(totalIncome)}</p>
        </div>
        <div className="card" style={{ margin: 0 }}>
          <p className="label">Bilans</p>
          <p style={{ fontSize: 22, fontWeight: 500, color: balance >= 0 ? '#3B6D11' : '#A32D2D' }}>
            {balance >= 0 ? '+' : ''}{fmt(balance)}
          </p>
        </div>
        <div className="card" style={{ margin: 0 }}>
          <p className="label">Liczba transakcji</p>
          <p style={{ fontSize: 22, fontWeight: 500 }}>{monthTx.length}</p>
        </div>
      </div>

      <h3 style={{ fontSize: 16, fontWeight: 500, margin: '1.5rem 0 0.75rem' }}>Budżety per kategoria</h3>
      <div className="card">
        {categories.filter((c) => c.kind !== 'przychod').map((cat) => {
          const spent = byCategory[cat.name] || 0;
          const budget = budgetByCategoryId[cat.id];
          const pct = budget ? Math.min(100, Math.round((spent / budget) * 100)) : (spent > 0 ? 100 : 0);
          const over = budget && spent > budget;
          if (!budget && spent === 0) return null;
          return (
            <div key={cat.id} style={{ marginBottom: 10 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 4 }}>
                <span>{cat.name}</span>
                <span style={{ color: over ? '#A32D2D' : '#5F5E5A' }}>
                  {fmt(spent)}{budget ? ` / ${fmt(budget)}` : ''}
                </span>
              </div>
              <div style={{ background: '#E5E3DA', borderRadius: 6, height: 8, overflow: 'hidden' }}>
                <div style={{ height: '100%', width: pct + '%', background: over ? '#E24B4A' : '#534AB7' }} />
              </div>
            </div>
          );
        })}
        <Link href="/dashboard/budzety" style={{ fontSize: 12 }}>Zarządzaj budżetami →</Link>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: 16 }}>
        <div>
          <h3 style={{ fontSize: 16, fontWeight: 500, margin: '1.5rem 0 0.75rem' }}>Trend 6 miesięcy</h3>
          <div className="card" style={{ height: 220, position: 'relative' }}>
            <Line
              data={{
                labels: last6Months.map((m) => new Date(m + '-01').toLocaleDateString('pl-PL', { month: 'short' })),
                datasets: [
                  { label: 'Wydatki', data: trendExpenses, borderColor: '#993C1D', backgroundColor: '#993C1D', tension: 0.3 },
                  { label: 'Przychody', data: trendIncome, borderColor: '#0F6E56', backgroundColor: '#0F6E56', borderDash: [6, 3], tension: 0.3 },
                ],
              }}
              options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } } }}
            />
          </div>
        </div>

        {pieLabels.length > 0 && (
          <div>
            <h3 style={{ fontSize: 16, fontWeight: 500, margin: '1.5rem 0 0.75rem' }}>Podział wydatków</h3>
            <div className="card" style={{ height: 220, position: 'relative' }}>
              <Doughnut
                data={{
                  labels: pieLabels,
                  datasets: [{ data: pieValues, backgroundColor: pieLabels.map((_, i) => PALETTE[i % PALETTE.length]) }],
                }}
                options={{ responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 11 } } } } }}
              />
            </div>
          </div>
        )}
      </div>

      <button
        className="primary"
        onClick={() => setShowForm(true)}
        style={{ position: 'fixed', bottom: 24, right: 24, borderRadius: 24, padding: '14px 22px', boxShadow: '0 4px 14px rgba(0,0,0,0.18)' }}
      >
        <i className="ti ti-plus" style={{ marginRight: 6 }}></i>Dodaj wydatek
      </button>

      {showForm && (
        <AddExpenseForm categories={categories} onSaved={handleSaved} onClose={() => setShowForm(false)} />
      )}
    </div>
  );
}
