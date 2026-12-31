import {
  Bookmark,
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  Copy,
  MapPin,
  ScrollText,
  X,
} from 'lucide-react';
import {Fragment, useEffect, useMemo, useRef} from 'react';
import {
  getDivisionForAyah,
  getRubName,
  getRubStartsInSurah,
  type ReadingDivision,
} from '../data/hizbQuarters';
import type {Ayah, DisplayMode, NumeralStyle, Surah} from '../types/quran';
import {BISMILLAH_TEXT, formatNumber} from '../utils/arabic';

interface QuranReaderProps {
  surah: Surah;
  displayMode: DisplayMode;
  numerals: NumeralStyle;
  bookmarkedAyahs: Set<number>;
  highlightedAyah: number | null;
  selectedAyah: Ayah | null;
  canPrev: boolean;
  canNext: boolean;
  prevSurahName?: string;
  nextSurahName?: string;
  chromeVisible: boolean;
  onActiveDivisionChange: (division: ReadingDivision) => void;
  onSelectAyah: (ayah: Ayah | null) => void;
  onToggleBookmark: (ayah: Ayah) => void;
  onSavePositionAtAyah: (ayah: Ayah) => void;
  onCopyAyah: (ayah: Ayah) => void;
  onToggleChrome: () => void;
  onPrev: () => void;
  onNext: () => void;
  onOpenKhatmDua: () => void;
}

export function QuranReader({
  surah,
  displayMode,
  numerals,
  bookmarkedAyahs,
  highlightedAyah,
  selectedAyah,
  canPrev,
  canNext,
  prevSurahName,
  nextSurahName,
  chromeVisible,
  onActiveDivisionChange,
  onSelectAyah,
  onToggleBookmark,
  onSavePositionAtAyah,
  onCopyAyah,
  onToggleChrome,
  onPrev,
  onNext,
  onOpenKhatmDua,
}: QuranReaderProps) {
  const readerRef = useRef<HTMLElement>(null);

  const startDivision = useMemo(
    () => getDivisionForAyah(surah.number, 1),
    [surah.number],
  );

  // Map ayahNumber -> ReadingDivision for every mid-surah Rub/Hizb/Juz boundary
  const rubBoundaryMap = useMemo(() => {
    const map = new Map<number, ReadingDivision>();
    for (const item of getRubStartsInSurah(surah.number)) {
      if (item.ayah > 1) {
        map.set(item.ayah, item.division);
      }
    }
    return map;
  }, [surah.number]);

  // Track which Juz/Hizb/Rub is currently visible as the user scrolls
  useEffect(() => {
    const updateActive = () => {
      const markers = document.querySelectorAll<HTMLElement>(
        `[data-rub-surah="${surah.number}"]`,
      );
      let current = startDivision;
      const threshold = 160;
      markers.forEach((el) => {
        const rect = el.getBoundingClientRect();
        if (rect.top <= threshold) {
          const ayahNum = Number(el.dataset.rubAyah);
          if (!Number.isNaN(ayahNum)) {
            current = getDivisionForAyah(surah.number, ayahNum);
          }
        }
      });
      onActiveDivisionChange(current);
    };

    updateActive();
    let ticking = false;
    const onScroll = () => {
      if (!ticking) {
        ticking = true;
        window.requestAnimationFrame(() => {
          updateActive();
          ticking = false;
        });
      }
    };
    window.addEventListener('scroll', onScroll, {passive: true});
    return () => window.removeEventListener('scroll', onScroll);
  }, [surah.number, startDivision, onActiveDivisionChange]);

  useEffect(() => {
    if (!highlightedAyah) return;
    const el = document.getElementById(`ayah-${surah.number}-${highlightedAyah}`);
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'center'});
    }
  }, [surah.number, highlightedAyah]);

  const handleSurfaceClick = (e: React.MouseEvent<HTMLElement>) => {
    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[data-ayah-interactive]')) {
      return;
    }
    if (selectedAyah) {
      onSelectAyah(null);
      return;
    }
    onToggleChrome();
  };

  const renderDivisionDivider = (div: ReadingDivision, ayahNum: number) => {
    const isNewJuz = div.hizb % 2 === 1 && div.rubInHizb === 1;
    const isNewHizb = div.rubInHizb === 1;

    return (
      <div
        data-rub-surah={surah.number}
        data-rub-ayah={ayahNum}
        className={`my-6 flex items-center gap-3 select-none ${
          isNewJuz
            ? 'text-[#0f766e] dark:text-[#38bdf8]'
            : isNewHizb
              ? 'text-[#9a7228] dark:text-[#e2c275]'
              : 'text-[#517d77] dark:text-[#9bc1da]'
        }`}
      >
        <span className="h-px flex-1 bg-current opacity-30" />
        <span className="whitespace-nowrap text-xs font-semibold tracking-normal">
          ۞ الجزء {formatNumber(div.juz, numerals)} · الحزب{' '}
          {formatNumber(div.hizb, numerals)} · {getRubName(div.rubInHizb)}
        </span>
        <span className="h-px flex-1 bg-current opacity-30" />
      </div>
    );
  };

  const selectedDivision = selectedAyah
    ? getDivisionForAyah(surah.number, selectedAyah.n)
    : null;

  return (
    <main
      ref={readerRef}
      onClick={handleSurfaceClick}
      className="mx-auto min-h-[100dvh] w-full max-w-4xl px-3 pb-28 pt-20 sm:px-6 lg:max-w-5xl lg:px-8"
    >
      <article className="mushaf-sheet relative rounded-3xl px-5 py-8 sm:px-10 sm:py-12 lg:px-14 lg:py-14">
        {/* Ornate Surah Title Header */}
        <header className="mb-8 flex flex-col items-center text-center sm:mb-10">
          <div className="mb-3 flex w-full max-w-md items-center gap-3 text-[#9a7228] dark:text-[#e2c275]">
            <span className="h-px flex-1 bg-current opacity-35" />
            <svg
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="shrink-0 opacity-80"
            >
              <rect
                x="5"
                y="5"
                width="14"
                height="14"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.6"
              />
              <rect
                x="5"
                y="5"
                width="14"
                height="14"
                rx="1.5"
                stroke="currentColor"
                strokeWidth="1.6"
                transform="rotate(45 12 12)"
              />
              <circle cx="12" cy="12" r="2" fill="currentColor" />
            </svg>
            <span className="h-px flex-1 bg-current opacity-35" />
          </div>

          <h1 className="font-quran text-3xl text-[#0b3d37] sm:text-4xl dark:text-[#e6f3fc]">
            {surah.name}
          </h1>

          <p className="mt-2.5 text-xs font-medium text-[#346660] sm:text-sm dark:text-[#9bc1da]">
            سورة رقم {formatNumber(surah.number, numerals)} ·{' '}
            {surah.revelation === 'makki' ? 'مكية' : 'مدنية'} ·{' '}
            {formatNumber(surah.ayahCount, numerals)} آية
          </p>

          <p className="mt-1.5 text-xs font-semibold text-[#0f766e] sm:text-sm dark:text-[#38bdf8]">
            الجزء {formatNumber(startDivision.juz, numerals)} · الحزب{' '}
            {formatNumber(startDivision.hizb, numerals)} ·{' '}
            {getRubName(startDivision.rubInHizb)}
          </p>

          <div className="mt-4 h-px w-full max-w-md bg-gradient-to-l from-transparent via-[#9a7228]/40 to-transparent dark:via-[#e2c275]/35" />
        </header>

        {/* Bismillah (Surahs 2..114 except Surah 9 At-Tawbah) */}
        {surah.hasBismillah && (
          <div className="mb-8 text-center sm:mb-10">
            <p className="quran-text text-[#0f766e] dark:text-[#e2c275]">
              {BISMILLAH_TEXT}
            </p>
          </div>
        )}

        {/* Reading Text */}
        {displayMode === 'mushaf' ? (
          <div className="quran-text text-justify [text-align-last:center] text-[#0b3d37] dark:text-[#e6f3fc]">
            {surah.ayahs.map((ayah) => {
              const isBookmarked = bookmarkedAyahs.has(ayah.n);
              const isSelected = selectedAyah?.n === ayah.n;
              const isHighlighted = highlightedAyah === ayah.n;
              const rubStart = rubBoundaryMap.get(ayah.n);

              return (
                <Fragment key={ayah.n}>
                  {rubStart && (
                    <span className="block font-ui">
                      {renderDivisionDivider(rubStart, ayah.n)}
                    </span>
                  )}
                  <span
                    id={`ayah-${surah.number}-${ayah.n}`}
                    data-ayah-interactive
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAyah(isSelected ? null : ayah);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAyah(isSelected ? null : ayah);
                      }
                    }}
                    className={`cursor-pointer rounded-md px-0.5 transition-colors focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:focus-visible:outline-[#38bdf8] ${
                      isHighlighted ? 'ayah-highlight' : ''
                    } ${
                      isSelected
                        ? 'bg-[#0f766e]/12 dark:bg-[#38bdf8]/16'
                        : isBookmarked
                          ? 'bg-[#b48b3b]/14 dark:bg-[#e2c275]/14'
                          : 'hover:bg-[#0f766e]/6 dark:hover:bg-[#38bdf8]/8'
                    }`}
                  >
                    {ayah.t}{' '}
                    <span
                      className={`ayah-marker mx-1 ${
                        isBookmarked ? 'text-[#0f766e] dark:text-[#38bdf8]' : ''
                      }`}
                      aria-label={`آية ${ayah.n}`}
                    >
                      ﴿{formatNumber(ayah.n, numerals)}﴾
                    </span>{' '}
                  </span>
                </Fragment>
              );
            })}
          </div>
        ) : (
          <div>
            {surah.ayahs.map((ayah, idx) => {
              const isBookmarked = bookmarkedAyahs.has(ayah.n);
              const isSelected = selectedAyah?.n === ayah.n;
              const isHighlighted = highlightedAyah === ayah.n;
              const rubStart = rubBoundaryMap.get(ayah.n);

              return (
                <Fragment key={ayah.n}>
                  {rubStart && renderDivisionDivider(rubStart, ayah.n)}
                  <div
                    id={`ayah-${surah.number}-${ayah.n}`}
                    data-ayah-interactive
                    role="button"
                    tabIndex={0}
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAyah(isSelected ? null : ayah);
                    }}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        onSelectAyah(isSelected ? null : ayah);
                      }
                    }}
                    className={`group flex cursor-pointer items-start gap-4 rounded-xl px-2 py-5 transition-colors focus-visible:outline-2 focus-visible:outline-[#0f766e] sm:px-3 dark:focus-visible:outline-[#38bdf8] ${
                      idx > 0 && !rubStart
                        ? 'border-t border-[#c8e0dc]/70 dark:border-[#1d3c57]/80'
                        : ''
                    } ${isHighlighted ? 'ayah-highlight' : ''} ${
                      isSelected
                        ? 'bg-[#0f766e]/10 dark:bg-[#38bdf8]/14'
                        : isBookmarked
                          ? 'bg-[#b48b3b]/10 dark:bg-[#e2c275]/10'
                          : 'hover:bg-[#eef7f5] dark:hover:bg-[#132d46]/70'
                    }`}
                  >
                    <span
                      className={`ayah-marker mt-1.5 min-w-[44px] shrink-0 text-xl ${
                        isBookmarked ? 'text-[#0f766e] dark:text-[#38bdf8]' : ''
                      }`}
                    >
                      ﴿{formatNumber(ayah.n, numerals)}﴾
                    </span>
                    <p className="quran-text-verses flex-1 text-right text-[#0b3d37] dark:text-[#e6f3fc]">
                      {ayah.t}
                    </p>
                    {isBookmarked && (
                      <BookmarkCheck
                        className="mt-2 h-4 w-4 shrink-0 text-[#9a7228] dark:text-[#e2c275]"
                        aria-label="محفوظة"
                      />
                    )}
                  </div>
                </Fragment>
              );
            })}
          </div>
        )}

        {/* Dua Al-Khatm CTA after Surah 114 (An-Nas) */}
        {surah.number === 114 && (
          <div className="mt-10 flex justify-center">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onOpenKhatmDua();
              }}
              className="inline-flex min-h-[52px] items-center gap-2.5 rounded-2xl border border-[#b48b3b]/45 bg-[#b48b3b]/12 px-7 py-3 text-sm font-bold text-[#8a631d] transition-colors hover:bg-[#b48b3b]/20 dark:border-[#e2c275]/40 dark:bg-[#e2c275]/12 dark:text-[#e2c275] dark:hover:bg-[#e2c275]/20"
            >
              <ScrollText className="h-5 w-5 shrink-0" />
              <span>قراءة دعاء ختم القرآن الكريم</span>
            </button>
          </div>
        )}

        {/* Inline Surah End Navigation */}
        <footer className="mt-12 border-t border-[#c8e0dc]/80 pt-8 dark:border-[#1d3c57]">
          <div className="mb-6 text-center text-xs text-[#517d77] dark:text-[#76a0be]">
            اضغط على أي آية لحفظ علامة مرجعية أو نسخها · اضغط في الفراغ لإخفاء الأشرطة
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onPrev();
              }}
              disabled={!canPrev}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#c8e0dc] bg-[#eef7f5] px-4 py-2.5 text-sm font-semibold text-[#0b3d37] transition-colors hover:bg-[#dceee9] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:border-[#1d3c57] dark:bg-[#132d46] dark:text-[#e6f3fc] dark:hover:bg-[#1a3c5c]"
            >
              <ChevronRight className="h-4 w-4 shrink-0" />
              <span>{prevSurahName ? prevSurahName : 'السابقة'}</span>
            </button>

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onNext();
              }}
              disabled={!canNext}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-2xl border border-[#c8e0dc] bg-[#eef7f5] px-4 py-2.5 text-sm font-semibold text-[#0b3d37] transition-colors hover:bg-[#dceee9] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:border-[#1d3c57] dark:bg-[#132d46] dark:text-[#e6f3fc] dark:hover:bg-[#1a3c5c]"
            >
              <span>{nextSurahName ? nextSurahName : 'التالية'}</span>
              <ChevronLeft className="h-4 w-4 shrink-0" />
            </button>
          </div>
        </footer>
      </article>

      {/* Contextual Action Bar when an Ayah is tapped */}
      {selectedAyah && selectedDivision && (
        <div
          data-ayah-interactive
          className={`fixed inset-x-0 z-40 flex justify-center px-3 transition-all duration-200 ${
            chromeVisible ? 'bottom-[68px] pb-safe' : 'bottom-4 pb-safe'
          }`}
          role="toolbar"
          aria-label="إجراءات الآية"
        >
          <div className="flex max-w-full flex-col items-center gap-1 rounded-2xl border border-[#c8e0dc] bg-[#fcfefd]/96 px-2 py-2 shadow-xl backdrop-blur-md dark:border-[#1d3c57] dark:bg-[#0e2236]/96">
            <div className="text-[11px] font-semibold text-[#0f766e] dark:text-[#38bdf8]">
              آية {formatNumber(selectedAyah.n, numerals)} · الجزء{' '}
              {formatNumber(selectedDivision.juz, numerals)} · الحزب{' '}
              {formatNumber(selectedDivision.hizb, numerals)} ·{' '}
              {getRubName(selectedDivision.rubInHizb)}
            </div>
            <div className="flex items-center gap-0.5">
              <button
                type="button"
                onClick={() => onToggleBookmark(selectedAyah)}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-[#0f766e] transition-colors hover:bg-[#0f766e]/10 dark:text-[#38bdf8] dark:hover:bg-[#38bdf8]/10"
              >
                {bookmarkedAyahs.has(selectedAyah.n) ? (
                  <>
                    <BookmarkCheck className="h-4 w-4 shrink-0" />
                    <span>إزالة العلامة</span>
                  </>
                ) : (
                  <>
                    <Bookmark className="h-4 w-4 shrink-0" />
                    <span>علامة مرجعية</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onSavePositionAtAyah(selectedAyah)}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-[#9a7228] transition-colors hover:bg-[#b48b3b]/15 dark:text-[#e2c275] dark:hover:bg-[#e2c275]/15"
              >
                <MapPin className="h-4 w-4 shrink-0" />
                <span>حفظ الموضع</span>
              </button>

              <button
                type="button"
                onClick={() => onCopyAyah(selectedAyah)}
                className="inline-flex min-h-[42px] items-center gap-1.5 whitespace-nowrap rounded-xl px-3 text-xs font-semibold text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10"
              >
                <Copy className="h-4 w-4 shrink-0" />
                <span>نسخ</span>
              </button>

              <button
                type="button"
                onClick={() => onSelectAyah(null)}
                aria-label="إغلاق"
                className="inline-flex min-h-[42px] min-w-[42px] items-center justify-center rounded-xl text-[#517d77] hover:bg-[#0f766e]/10 dark:text-[#76a0be] dark:hover:bg-[#38bdf8]/10"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
