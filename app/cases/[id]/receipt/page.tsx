import { notFound } from 'next/navigation';
import CaseScreen from '../../../case-screen';
import { cases, linkedCases } from '../../../cases';

export default async function ReceiptPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<{ region?: string }> }) {
  const { id } = await params;
  const scenario = cases.find(item => item.id === id);
  if (!scenario || !Object.hasOwn(linkedCases, id)) notFound();
  if (id === 'query-url' && (await searchParams).region !== 'north') notFound();
  return <CaseScreen scenario={scenario} receipt />;
}
