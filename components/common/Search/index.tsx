'use client';

import { useRef, useEffect, useMemo, useState } from 'react';
import { usePathname } from 'next/navigation';
import { getDateParts } from '@/utils/date';
import { Loading } from '@/components/ui/Skeleton';
import Link from 'next/link';

import Modal from '@/components/ui/Modal';

import { trackEvent } from '@/lib/analytics';

import './style.scss';

interface Props {
  open: boolean;
  onClose: () => void;
}

type SearchResult = {
  _id: string;
  _type: 'performance' | 'artist';
  title: string;
  keyword: string;
  date?: string;
  artists?: {
    _id: string;
    name: string;
  }[];
  slug?: string;
};

export default function SearchModal({ open, onClose }: Props) {
  const [keyword, setKeyword] = useState('');
  const [debouncedKeyword, setDebouncedKeyword] = useState('');
  const [searchItems, setSearchItems] = useState<SearchResult[] | null>(null);
  const [loadError, setLoadError] = useState(false);

  useEffect(() => {
    if (!open) return;

    const timer = window.setTimeout(() => setDebouncedKeyword(keyword), 500);
    return () => window.clearTimeout(timer);
  }, [keyword, open]);

  useEffect(() => {
    if (!open || searchItems !== null) return;

    const controller = new AbortController();

    async function loadSearchItems() {
      try {
        const response = await fetch('/api/search', {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error('Search failed');
        }

        const data: SearchResult[] = await response.json();

        if (!controller.signal.aborted) {
          setSearchItems(data);
          setLoadError(false);
        }
      } catch (error) {
        if (!controller.signal.aborted) {
          console.error(error);
          setLoadError(true);
        }
      }
    }

    void loadSearchItems();

    return () => {
      controller.abort();
    };
  }, [open, searchItems]);

  const results = useMemo(() => {
    const query = debouncedKeyword.trim().toLocaleLowerCase();
    if (!query || !searchItems) return [];

    return searchItems.filter(
      (item) =>
        item.title?.toLocaleLowerCase().includes(query) ||
        item.artists?.some((artist) => artist.name?.toLocaleLowerCase().includes(query)),
    );
  }, [debouncedKeyword, searchItems]);

  const pathname = usePathname();
  const [prevPathname, setPrevPathname] = useState(pathname);

  if (prevPathname !== pathname) {
    setPrevPathname(pathname);
    setKeyword('');
    setDebouncedKeyword('');
  }

  useEffect(() => {
    onClose();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  const [prevOpen, setPrevOpen] = useState(open);

  if (prevOpen !== open) {
    setPrevOpen(open);

    if (!open) {
      setKeyword('');
      setDebouncedKeyword('');
      setLoadError(false);
    }
  }

  function trackSearchClick(result: SearchResult) {
    trackEvent('site_search_click', {
      result_type: result._type,
      result_id: result._id,
      result_name: result.title,
      result_keyword: result.keyword,
    });
  }

  return (
    <Modal
      className="search-modal"
      header={
        <SearchInput open={open} closeCart={onClose} keyword={keyword} setKeyword={setKeyword} />
      }
      open={open}
      onClose={onClose}
    >
      <div className="search-results">
        {!keyword.trim() ? (
          <div className="search-results-status">검색어를 입력하세요.</div>
        ) : loadError ? (
          <div className="search-results-status">
            검색 데이터를 불러오지 못했습니다. 다시 열어주세요.
          </div>
        ) : searchItems === null || debouncedKeyword !== keyword ? (
          <div className="search-results-status">
            <Loading loading />
            검색 중...
          </div>
        ) : results.length > 0 ? (
          <ul className="search-results-list">
            {results.map((item) => (
              <li key={item._id}>
                <Link
                  key={item._id}
                  href={
                    item._type === 'performance'
                      ? `/performances/${item.slug}`
                      : `/artists/${item.slug}`
                  }
                  onClick={() =>
                    trackSearchClick({
                      _id: item._id,
                      _type: item._type,
                      title: item.title,
                      keyword: keyword,
                    })
                  }
                  prefetch={false}
                >
                  <div className="search-results-text">
                    <span className="search-results-tit">
                      <HighlightText text={item.title} keyword={keyword} />
                    </span>
                    {item._type === 'performance' &&
                      item.date &&
                      (() => {
                        const { year, month, day, weekday, hour, minute } = getDateParts(item.date);
                        const artists = item.artists?.map((artist) => artist.name).join(' · ');
                        return (
                          <>
                            <span className="search-results-artists">
                              <HighlightText text={artists ?? ''} keyword={keyword} />
                            </span>
                            <span className="search-results-date">
                              {`${year}.${month}.${day} (${weekday.slice(0, 1)}) ${hour}:${minute}`}
                            </span>
                          </>
                        );
                      })()}
                  </div>

                  <div className="search-results-type">
                    {item._type === 'performance' ? '공연' : '아티스트'}
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <div className="search-results-status">검색 결과가 없습니다.</div>
        )}
      </div>
    </Modal>
  );
}

function SearchInput({
  open,
  closeCart,
  keyword,
  setKeyword,
}: {
  open: boolean;
  closeCart: () => void;
  keyword: string;
  setKeyword: (value: string) => void;
}) {
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      searchRef.current?.focus();
    } else {
      searchRef.current?.blur();
    }
  }, [open]);

  return (
    <div className="search-input">
      <span className="material-symbols-rounded icon">search</span>
      <input
        placeholder="공연, 아티스트 검색"
        type="search"
        ref={searchRef}
        value={keyword}
        onChange={(e) => setKeyword(e.target.value)}
      ></input>
      <button type="button" className="modal-header-btn" onClick={closeCart} aria-label="닫기">
        <span className="material-symbols-rounded">close</span>
      </button>
    </div>
  );
}

function HighlightText({ text, keyword }: { text: string; keyword: string }) {
  const query = keyword.trim();

  if (!query) return <>{text}</>;

  const index = text.toLocaleLowerCase().indexOf(query.toLocaleLowerCase());

  if (index === -1) return <>{text}</>;

  const regex = new RegExp(`(${query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')})`, 'gi');

  return (
    <>
      {text.split(regex).map((part, index) =>
        part.toLocaleLowerCase() === query.toLocaleLowerCase() ? (
          <mark key={index} className="search-results-highlight">
            {part}
          </mark>
        ) : (
          part
        ),
      )}
    </>
  );
}
