import { NextResponse } from 'next/server';
import { client } from '@/sanity/lib/client';

export async function GET() {
  const searchItems = await client.fetch(`
    *[_type in ["performance", "artist"]] | order(date desc) {
      _id,
      _type,
      "title": coalesce(title, name),
      date,
      "artists": artists[]->{ _id, name },
      "slug": slug.current
    }
  `);

  return NextResponse.json(searchItems, {
    headers: { 'Cache-Control': 'public, max-age=0, s-maxage=300, stale-while-revalidate=300' },
  });
}
