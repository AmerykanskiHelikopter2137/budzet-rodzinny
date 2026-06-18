import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import TransactionsClient from './TransactionsClient';
import { getCurrentProfile } from '../../../lib/auth-helpers';

export default async function TransactionsPage() {
  const supabase = createServerComponentClient({ cookies });
  const profile = await getCurrentProfile();

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, categories(name, icon), profiles(display_name)')
    .order('occurred_on', { ascending: false })
    .limit(1000);

  const { data: categories } = await supabase.from('categories').select('*').order('name');

  return (
    <TransactionsClient
      initialTransactions={transactions || []}
      categories={categories || []}
      currentProfile={profile}
    />
  );
}
