import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import { redirect } from 'next/navigation';
import { getCurrentProfile } from '../../../../lib/auth-helpers';
import CategoriesSettingsClient from './CategoriesSettingsClient';

export default async function CategoriesSettingsPage() {
  const profile = await getCurrentProfile();
  if (profile?.role !== 'admin') redirect('/dashboard/ustawienia');

  const supabase = createServerComponentClient({ cookies });
  const { data: categories } = await supabase.from('categories').select('*').order('name');

  return <CategoriesSettingsClient initialCategories={categories || []} />;
}
