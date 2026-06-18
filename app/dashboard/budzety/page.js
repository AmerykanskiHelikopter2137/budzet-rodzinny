import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import BudgetsClient from './BudgetsClient';
import { getCurrentProfile } from '../../../lib/auth-helpers';

export default async function BudgetsPage() {
  const supabase = createServerComponentClient({ cookies });
  const profile = await getCurrentProfile();

  const { data: categories } = await supabase.from('categories').select('*').order('name');
  const { data: budgetsRaw } = await supabase
    .from('budgets')
    .select('*')
    .order('effective_from', { ascending: false });

  const latest = {};
  for (const b of budgetsRaw || []) {
    if (!latest[b.category_id]) latest[b.category_id] = b;
  }

  return (
    <BudgetsClient
      categories={categories || []}
      initialBudgets={Object.values(latest)}
      isAdmin={profile?.role === 'admin'}
    />
  );
}
