'use client';

import { useRef, useState, useCallback } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import CategoryNav from '@/components/common/CategoryNav';
import { Button } from '@/components/ui/Button';

import './style.scss';

gsap.registerPlugin(ScrollTrigger);

export default function Series() {
  const categories = [
    { _id: 'series_01', title: '어썸나이트', slug: '어썸나이트' },
    { _id: 'series_02', title: '아지트', slug: '아지트' },
    { _id: 'series_03', title: '항해', slug: '항해' },
  ]; // Example categories
  const categoryRef = useRef<HTMLElement>(null);
  const [activeCategory, setActiveCategory] = useState(categories[0]?.slug ?? '');

  const handleCategoryChange = useCallback(
    async (category: string) => {
      if (category === activeCategory) return;

      setActiveCategory(category);
    },
    [activeCategory],
  );

  return (
    <section className="series">
      <CategoryNav
        category={categories}
        categoryNavRef={categoryRef}
        activeCategory={activeCategory}
        handleCategory={handleCategoryChange}
      />

      <div className="series__inner">
        <div className="series__heading">
          <p>USSOM NIGHT</p>

          <h2>어썸나이트?</h2>
        </div>

        <div className="series__text">
          <p>
            <span>&apos;Unplugged Seogyo Special Open Mic&apos;</span>의 약자로, <br />
            열정 가득한 신인 뮤지션들의 데뷔 무대이자 언플러그드 라운지만의 특별한 오픈마이크
            공연입니다.
          </p>
        </div>

        <div className="series__button">
          <Button
            href="/series/ussom-night"
            style={{ minWidth: 260 }}
            color="secondary"
            endIcon={'arrow_forward'}
          >
            자세히 보기
          </Button>
        </div>
      </div>
    </section>
  );
}
