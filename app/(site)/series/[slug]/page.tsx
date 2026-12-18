import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { client } from '@/sanity/lib/client';
import { urlFor } from '@/sanity/lib/image';
import { cache } from 'react';

import { getSiteSettings } from '@/lib/siteSettings';

import SubPageHero from '@/components/common/SubPageHero';
import SeriesView from '@/components/series/View';

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

export default async function SeriesViewPage({ params }: Props) {
  const { slug } = await params;

  return (
    <main id="site-body" className="series-detail">
      <SubPageHero
        label="USSOM NIGHT"
        title="어썸나이트"
        description="처음 듣는 음악을, 가까이에서. <br/>언플러그드 라운지에서 새로운 뮤지션의 무대를 만나는 오픈마이크입니다."
      />
      <SeriesView slug={slug} />
    </main>
  );
}
