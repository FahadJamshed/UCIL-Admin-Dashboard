import { WithdrawalDetail } from '@/modules/withdrawal-detail';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <WithdrawalDetail id={decodeURIComponent(id)} />;
}
