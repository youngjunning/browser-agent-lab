import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { cases } from '../../cases';
import CaseScreen from '../../case-screen';

type RouteProps = { params: Promise<{ id: string }> };

export function generateStaticParams() {
  return cases.map(({ id }) => ({ id }));
}

export async function generateMetadata({ params }: RouteProps): Promise<Metadata> {
  const { id } = await params;
  return { title: cases.find(item => item.id === id)?.title ?? '测试用例' };
}

export default async function CasePage({ params }: RouteProps) {
  const { id } = await params;
  const scenario = cases.find(item => item.id === id);
  if (!scenario) notFound();
  return <CaseScreen scenario={scenario} />;
}
