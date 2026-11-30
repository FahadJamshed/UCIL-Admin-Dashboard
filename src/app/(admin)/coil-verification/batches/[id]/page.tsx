import { BatchDetail } from '@/modules/batch-detail';

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <BatchDetail id={decodeURIComponent(id)} />;
}
