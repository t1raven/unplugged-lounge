import { NextRequest, NextResponse } from 'next/server';

import { client } from '@/sanity/lib/client';

const PAGE_SIZE = 12;

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);

  const category = searchParams.get('category') || '';
  const search = searchParams.get('search')?.trim() || '';

  const page = Math.max(Number(searchParams.get('page')) || 1, 1);

  const start = (page - 1) * PAGE_SIZE;
  const end = start + PAGE_SIZE;

  if (!category) {
    return NextResponse.json({
      items: [],
      hasMore: false,
      page,
    });
  }

  const listQuery = `
    *[
      _type == "galleryItem"
      && category->slug.current == $category
      && display == true
      && (
        $search == ""
        || title match $search
        || description match $search
      )
    ]
    | order(orderRank)
    [$start...$end] {
      _id,
      title,
      description,
      label,

      "category": category->{
        _id,
        title,
        "slug": slug.current
      },

      performance-> {
        _id,
        slug,
      },

      "imageUrl": image.asset->url
    }
  `;

  const items = await client.fetch(listQuery, {
    category,
    search,
    start,
    end,
  });

  return NextResponse.json(
    {
      items,
      hasMore: items.length === PAGE_SIZE,
      page,
    },
    {
      headers: {
        'Cache-Control': search ? 'no-store' : 'public, max-age=0, s-maxage=60',
      },
    },
  );
}
