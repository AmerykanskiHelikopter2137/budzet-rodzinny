import { cookies } from 'next/headers';
import { createServerComponentClient } from '@supabase/auth-helpers-nextjs';
import ReceiptsClient from './ReceiptsClient';

export default async function ReceiptsPage() {
  const supabase = createServerComponentClient({ cookies });

  const { data: transactions } = await supabase
    .from('transactions')
    .select('*, categories(name, icon)')
    .not('receipt_image_path', 'is', null)
    .order('occurred_on', { ascending: false });

  // Generujemy podpisane URL-e do prywatnych zdjec w bucket "receipts"
  const withUrls = await Promise.all(
    (transactions || []).map(async (t) => {
      const { data } = await supabase.storage
        .from('receipts')
        .createSignedUrl(t.receipt_image_path, 3600);
      return { ...t, imageUrl: data?.signedUrl || null };
    })
  );

  return <ReceiptsClient initialReceipts={withUrls} />;
}
