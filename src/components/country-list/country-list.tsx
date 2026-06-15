import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { Country } from '../../types';
import { CountryCard } from '../country-card/country-card';
import { getPopulationForYear, createYearDataMap } from '../../utils/data-transformers';

import styles from './country-list.module.css';

const OVERSCAN_COUNT = 4;

type CountryListProps = {
  countries: Country[];
  searchQuery: string;
  selectedColumns: string[];
  selectedRegion: string;
  selectedYear: number;
  sortField: 'name' | 'population';
  sortOrder: 'asc' | 'desc';
  onYearChange: (year: number) => void;
};

export const CountryList = memo(function CountryList({
  countries,
  searchQuery,
  selectedColumns,
  selectedRegion,
  selectedYear,
  sortField,
  sortOrder,
}: CountryListProps) {
  const listRef = useRef<HTMLDivElement>(null);

  const [scrollState, setScrollState] = useState(() => ({
    scrollTop: 0,
    viewportHeight: window.innerHeight,
  }));

  const itemHeight = useMemo(() => 160 + selectedColumns.length * 36, [selectedColumns.length]);

  const filteredCountries = useMemo(() => {
    const normalizedSearchQuery = searchQuery.toLowerCase();

    return [...countries]
      .filter((country) => {
        const matchesSearch = country.id.toLowerCase().includes(normalizedSearchQuery);
        const matchesRegion =
          !selectedRegion || country.data.some((yearData) => yearData.region === selectedRegion);

        return matchesSearch && matchesRegion;
      })
      .sort((a, b) => {
        if (sortField === 'name') {
          return sortOrder === 'asc' ? a.id.localeCompare(b.id) : b.id.localeCompare(a.id);
        }

        const popA = getPopulationForYear(createYearDataMap(a.data), selectedYear) || 0;
        const popB = getPopulationForYear(createYearDataMap(b.data), selectedYear) || 0;

        return sortOrder === 'asc' ? popA - popB : popB - popA;
      });
  }, [countries, searchQuery, selectedRegion, selectedYear, sortField, sortOrder]);

  const totalHeight = filteredCountries.length * itemHeight;

  const updateScrollState = useCallback(() => {
    const listTop = listRef.current
      ? window.scrollY + listRef.current.getBoundingClientRect().top
      : 0;

    setScrollState({
      scrollTop: Math.max(0, window.scrollY - listTop),
      viewportHeight: window.innerHeight,
    });
  }, []);

  useEffect(() => {
    window.addEventListener('scroll', updateScrollState, { passive: true });
    window.addEventListener('resize', updateScrollState);

    return () => {
      window.removeEventListener('scroll', updateScrollState);
      window.removeEventListener('resize', updateScrollState);
    };
  }, [updateScrollState]);

  const maxScrollTop = Math.max(0, totalHeight - scrollState.viewportHeight);
  const effectiveScrollTop = Math.min(scrollState.scrollTop, maxScrollTop);

  const startIndex = Math.max(0, Math.floor(effectiveScrollTop / itemHeight) - OVERSCAN_COUNT);

  const visibleItemCount = Math.ceil(scrollState.viewportHeight / itemHeight) + OVERSCAN_COUNT * 2;

  const endIndex = Math.min(filteredCountries.length, startIndex + visibleItemCount);

  const visibleCountries = useMemo(
    () => filteredCountries.slice(startIndex, endIndex),
    [filteredCountries, startIndex, endIndex]
  );

  if (filteredCountries.length === 0) {
    return <div className={styles.noResults}>No countries found</div>;
  }

  return (
    <div ref={listRef} className={styles.countryListViewport} style={{ height: totalHeight }}>
      <div className={styles.countryListInner} style={{ height: totalHeight }}>
        {visibleCountries.map((country, index) => {
          const itemIndex = startIndex + index;

          return (
            <div
              key={country.id}
              className={styles.countryListItem}
              style={{
                height: itemHeight,
                transform: `translateY(${itemIndex * itemHeight}px)`,
              }}
            >
              <CountryCard
                country={country}
                selectedYear={selectedYear}
                selectedColumns={selectedColumns}
              />
            </div>
          );
        })}
      </div>
    </div>
  );
});
