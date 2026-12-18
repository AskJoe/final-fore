import { AccessError, requireMember } from '@/lib/access';
import { loginPath } from '@/lib/login-errors';
import { loadWorkbookPage } from '@/lib/broadcast/store';
import { defaultQuery } from '@/lib/broadcast/view';
import { isSheetName } from '@/lib/broadcast/workbook';
import { redirect } from 'next/navigation';
import BroadcastWorkbook from './BroadcastWorkbook';
import './broadcast.css';

export const metadata = { title: 'Broadcast Research | Final Fore Media' };

export default async function BroadcastResearch({ searchParams }: { searchParams: Promise<{ sheet?: string | string[] }> }) {
  const requested = (await searchParams).sheet;
  const name = typeof requested === 'string' && isSheetName(requested) ? requested : 'tv';
  let data: Awaited<ReturnType<typeof loadWorkbookPage>>;
  let intake = 'File review status unavailable';
  try {
    const {supabase} = await requireMember();
    const [workbook, status] = await Promise.all([
      loadWorkbookPage(name, defaultQuery, supabase),
      supabase.rpc('ff_broadcast_intake_status')
    ]);
    data = workbook;
    if (!status.error && Number.isInteger(status.data?.received)) {
      const {received, pending, held} = status.data;
      intake = `EPIC3 2027 · ${received} files · ${pending} pending review · ${held} on hold`;
    }
  } catch (error) {
    if (error instanceof AccessError) redirect(loginPath(error));
    return <section className="broadcast-unavailable"><h1>Broadcast Research</h1><p role="alert">Unable to load research. Try reloading the page.</p></section>;
  }
  return <BroadcastWorkbook key={name} name={name} intake={intake} initialView={data.view} reviews={data.reviews} />;
}
