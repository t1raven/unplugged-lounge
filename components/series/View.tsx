'use client';

import './View.scss';

interface Props {
  slug: string;
}

export default function SeriesView({ slug }: Props) {
  return (
    <div>
      <h1>Series: {slug}</h1>
    </div>
  );
}
