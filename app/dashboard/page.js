import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import DashboardClient from './DashboardClient';

export default async function DashboardPage() {
  const supabase = createServerComponentClient({ cookies });

  const { data: categories } = await supabase.from('categories').select('*').order('name');
  const { data: budgetsRaw } = await supabase
    .from('budgets')
    .select('*')
    .order('effective_from', { ascending: false });

  const latestBudgets = {};
  for (const b of budgetsRaw || []) {
    if (!latestBudgets[b.category_id]) latestBudgets[b.category_id] = b;
  }

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, categories(name, icon)')
    .order('occurred_on', { ascending: false })
    .limit(500);

  return (
    <DashboardClient
      initialCategories={categories || []}
      initialBudgets={Object.values(latestBudgets)}
      initialTransactions={transactions || []}
    />
  );
}
