import type { Metadata } from 'next';
import { client } from '@/sanity/lib/client';

import SubPageHero from '@/components/common/SubPageHero';
import PerformanceList from '@/components/performances/List';

export const metadata: Metadata = {
  title: '공연 예매',
};

const performancesQuery = `
  *[
    _type == "performance"
    && defined(date)
    && date >= $today
    && isPrivate == false
  ]
  | order(date asc)
  {
    _id,
    title,
    slug,
    date,
    artists[]->{
      _id,
      name,
      slug
    },
    place-> {
      _id,
      name,
      'color': color.hex,
    },
    poster {
      asset
    },
  }
`;

const placeQuery = `
  *[
    _type == "place"
    && visible == true
  ]
  | order(orderRank) {
    _id,
    name,
    'color': color.hex,
  }
`;

async function getPerformances() {
  const today = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Seoul',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());

  return await client.fetch(performancesQuery, { today });
}

export const revalidate = 60;

export default async function PerformancesListPage() {
  const performances = await getPerformances();
  const places = await client.fetch(placeQuery);

  return (
    <main id="site-body">
      <SubPageHero
        label="Performances"
        title="공연 예매"
        description="언플러그드에서 펼쳐지는 <br/>다양한 라이브 공연을 만나보세요."
      />
      <PerformanceList performances={performances} places={places} />
    </main>
  );
}
