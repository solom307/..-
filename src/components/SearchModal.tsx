import {Search, X} from 'lucide-react';
import {useEffect, useMemo, useRef, useState} from 'react';
import type {NumeralStyle, Surah} from '../types/quran';
import {formatNumber, normalizeArabic} from '../utils/arabic';

interface SearchResult {
  surahNumber: number;
  surahName: string;
  ayahNumber: number;
  text: string;
}

interface SearchModalProps {
  open: boolean;
  surahs: Surah[];
  numerals: NumeralStyle;
  onClose: () => void;
  onJumpToAyah: (surahNumber: number, ayahNumber: number) => void;
}

export function SearchModal({
  open,
  surahs,
  numerals,
  onClose,
  onJumpToAyah,
}: SearchModalProps) {
  const [query, setQuery] = useState('');
  const [debouncedQuery, setDebouncedQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    return () => window.clearTimeout(t);
  }, [open]);

  useEffect(() => {
    const t = window.setTimeout(() => setDebouncedQuery(query), 180);
    return () => window.clearTimeout(t);
  }, [query]);

  // Pre-normalize full Quran text once in memory for instant diacritic-free search
  const normalizedIndex = useMemo(() => {
    return surahs.map((s) => ({
      number: s.number,
      name: s.name,
      normalizedName: normalizeArabic(s.name),
      ayahs: s.ayahs.map((a) => ({
        n: a.n,
        t: a.t,
        norm: normalizeArabic(a.t),
      })),
    }));
  }, [surahs]);

  const {results, totalMatches} = useMemo(() => {
    const q = normalizeArabic(debouncedQuery);
    if (q.length < 2) {
      return {results: [] as SearchResult[], totalMatches: 0};
    }

    const found: SearchResult[] = [];
    let count = 0;
    for (const s of normalizedIndex) {
      for (const a of s.ayahs) {
        if (a.norm.includes(q)) {
          count++;
          if (found.length < 80) {
            found.push({
              surahNumber: s.number,
              surahName: s.name,
              ayahNumber: a.n,
              text: a.t,
            });
          }
        }
      }
    }
    return {results: found, totalMatches: count};
  }, [normalizedIndex, debouncedQuery]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 p-3 pt-10 backdrop-blur-xs sm:p-6 sm:pt-16"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="البحث في القرآن الكريم"
    >
      <div
        className="flex max-h-[82dvh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-[#c8e0dc] bg-[#fcfefd] shadow-2xl dark:border-[#1d3c57] dark:bg-[#0c1e30]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Input Header */}
        <div className="flex items-center gap-2 border-b border-[#c8e0dc] p-3 dark:border-[#1d3c57]">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute right-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#0f766e] dark:text-[#38bdf8]" />
            <input
              ref={inputRef}
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث في الآيات بدون تشكيل (مثل: آية الكرسي أو الرحمن)..."
              className="min-h-[48px] w-full rounded-2xl border border-[#c8e0dc] bg-[#eef7f5] pr-10 pl-4 text-sm text-[#0b3d37] placeholder:text-[#517d77] focus:border-[#0f766e] focus:outline-none dark:border-[#1d3c57] dark:bg-[#132d46] dark:text-[#e6f3fc] dark:placeholder:text-[#76a0be] dark:focus:border-[#38bdf8]"
            />
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق البحث"
            className="inline-flex min-h-[48px] min-w-[48px] shrink-0 items-center justify-center rounded-2xl text-[#346660] hover:bg-[#eef7f5] dark:text-[#9bc1da] dark:hover:bg-[#132d46]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-3">
          {normalizeArabic(debouncedQuery).length < 2 ? (
            <div className="px-4 py-12 text-center">
              <Search className="mx-auto mb-3 h-8 w-8 text-[#c8e0dc] dark:text-[#1d3c57]" />
              <p className="text-sm font-medium text-[#346660] dark:text-[#9bc1da]">
                اكتب كلمتين أو حرفين على الأقل للبحث في جميع سور القرآن.
              </p>
              <p className="mt-1.5 text-xs text-[#517d77] dark:text-[#76a0be]">
                يمكنك البحث دون الحاجة لكتابة التشكيل أو الهمزات.
              </p>
            </div>
          ) : results.length === 0 ? (
            <p className="px-4 py-12 text-center text-sm text-[#517d77] dark:text-[#76a0be]">
              لم يُعثر على نتائج مطابقة لعبارة «{debouncedQuery}».
            </p>
          ) : (
            <>
              <p className="mb-2.5 px-2 text-xs font-medium text-[#517d77] dark:text-[#76a0be]">
                {totalMatches > 80
                  ? `عرض أول ${formatNumber(80, numerals)} نتيجة من أصل ${formatNumber(totalMatches, numerals)}`
                  : `عدد النتائج: ${formatNumber(totalMatches, numerals)}`}
              </p>
              <ul className="divide-y divide-[#c8e0dc]/60 dark:divide-[#1d3c57]/70">
                {results.map((r) => (
                  <li key={`${r.surahNumber}-${r.ayahNumber}`}>
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToAyah(r.surahNumber, r.ayahNumber);
                        onClose();
                      }}
                      className="w-full rounded-xl px-3 py-3 text-right transition-colors hover:bg-[#eef7f5] dark:hover:bg-[#132d46]/75"
                    >
                      <div className="mb-1 flex items-center justify-between gap-2 text-xs font-semibold text-[#0f766e] dark:text-[#38bdf8]">
                        <span>{r.surahName}</span>
                        <span>آية {formatNumber(r.ayahNumber, numerals)}</span>
                      </div>
                      <p className="font-quran text-2xl leading-[2.4] text-[#0b3d37] dark:text-[#e6f3fc]">
                        {r.text}
                      </p>
                    </button>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
