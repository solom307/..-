import {
  Bookmark,
  MapPin,
  ScrollText,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import {useMemo, useState} from 'react';
import {getDivisionForAyah, getRubName} from '../data/hizbQuarters';
import type {
  Bookmark as BookmarkItem,
  NumeralStyle,
  SavedReadingPosition,
  Surah,
} from '../types/quran';
import {formatNumber, normalizeArabic} from '../utils/arabic';

interface SurahDrawerProps {
  open: boolean;
  initialTab: 'surahs' | 'bookmarks';
  surahs: Surah[];
  currentSurahNumber: number;
  bookmarks: BookmarkItem[];
  savedPosition: SavedReadingPosition | null;
  numerals: NumeralStyle;
  onClose: () => void;
  onSelectSurah: (surahNumber: number, ayahNumber?: number) => void;
  onRemoveBookmark: (id: string) => void;
  onJumpToSaved: () => void;
  onClearSaved: () => void;
  onOpenKhatmDua: () => void;
}

export function SurahDrawer({
  open,
  initialTab,
  surahs,
  currentSurahNumber,
  bookmarks,
  savedPosition,
  numerals,
  onClose,
  onSelectSurah,
  onRemoveBookmark,
  onJumpToSaved,
  onClearSaved,
  onOpenKhatmDua,
}: SurahDrawerProps) {
  const [tab, setTab] = useState<'surahs' | 'bookmarks'>(initialTab);
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<'all' | 'makki' | 'madani'>('all');

  // Sync active tab when drawer opens with a specific requested tab
  const [prevOpen, setPrevOpen] = useState(open);
  if (open !== prevOpen) {
    setPrevOpen(open);
    if (open) {
      setTab(initialTab);
    }
  }

  const filteredSurahs = useMemo(() => {
    const q = normalizeArabic(query);
    return surahs.filter((s) => {
      if (filter !== 'all' && s.revelation !== filter) return false;
      if (!q) return true;
      return (
        normalizeArabic(s.name).includes(q) ||
        String(s.number).includes(q)
      );
    });
  }, [surahs, query, filter]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-start bg-black/45 backdrop-blur-xs"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="فهرس السور والمحفوظات"
    >
      <aside
        className="flex h-full w-full max-w-sm flex-col border-l border-[#c8e0dc] bg-[#fcfefd] shadow-2xl dark:border-[#1d3c57] dark:bg-[#0c1e30]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top bar */}
        <div className="pt-safe flex items-center justify-between border-b border-[#c8e0dc] px-4 py-3 dark:border-[#1d3c57]">
          <h2 className="text-base font-bold text-[#0b3d37] dark:text-[#e6f3fc]">
            القرآن الكريم
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الفهرس"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#346660] hover:bg-[#e6f3f1] dark:text-[#9bc1da] dark:hover:bg-[#132d46]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-2 border-b border-[#c8e0dc] px-3 pt-2 dark:border-[#1d3c57]">
          <button
            type="button"
            onClick={() => setTab('surahs')}
            className={`min-h-[44px] border-b-2 text-sm font-semibold transition-colors ${
              tab === 'surahs'
                ? 'border-[#0f766e] text-[#0f766e] dark:border-[#38bdf8] dark:text-[#38bdf8]'
                : 'border-transparent text-[#517d77] hover:text-[#0b3d37] dark:text-[#76a0be] dark:hover:text-[#e6f3fc]'
            }`}
          >
            فهرس السور ({formatNumber(surahs.length, numerals)})
          </button>
          <button
            type="button"
            onClick={() => setTab('bookmarks')}
            className={`min-h-[44px] border-b-2 text-sm font-semibold transition-colors ${
              tab === 'bookmarks'
                ? 'border-[#0f766e] text-[#0f766e] dark:border-[#38bdf8] dark:text-[#38bdf8]'
                : 'border-transparent text-[#517d77] hover:text-[#0b3d37] dark:text-[#76a0be] dark:hover:text-[#e6f3fc]'
            }`}
          >
            المحفوظات ({formatNumber(bookmarks.length, numerals)})
          </button>
        </div>

        {tab === 'surahs' ? (
          <>
            {/* Search & filter */}
            <div className="space-y-2.5 border-b border-[#c8e0dc]/70 p-3 dark:border-[#1d3c57]/70">
              <div className="relative">
                <Search className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#517d77] dark:text-[#76a0be]" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="ابحث باسم السورة أو رقمها..."
                  className="min-h-[44px] w-full rounded-xl border border-[#c8e0dc] bg-[#eef7f5] pr-9 pl-3 text-sm text-[#0b3d37] placeholder:text-[#517d77] focus:border-[#0f766e] focus:outline-none dark:border-[#1d3c57] dark:bg-[#132d46] dark:text-[#e6f3fc] dark:placeholder:text-[#76a0be] dark:focus:border-[#38bdf8]"
                />
              </div>
              <div className="flex items-center gap-1.5">
                {(['all', 'makki', 'madani'] as const).map((item) => (
                  <button
                    key={item}
                    type="button"
                    onClick={() => setFilter(item)}
                    className={`min-h-[36px] flex-1 rounded-xl px-2 text-xs font-semibold transition-colors ${
                      filter === item
                        ? 'bg-[#0f766e] text-white dark:bg-[#0284c7]'
                        : 'bg-[#eef7f5] text-[#346660] hover:bg-[#dceee9] dark:bg-[#132d46] dark:text-[#9bc1da] dark:hover:bg-[#1a3c5c]'
                    }`}
                  >
                    {item === 'all' ? 'الكل' : item === 'makki' ? 'مكية' : 'مدنية'}
                  </button>
                ))}
              </div>
            </div>

            {/* Surah list */}
            <div className="pb-safe flex-1 overflow-y-auto px-2 py-2">
              {filteredSurahs.length === 0 ? (
                <p className="px-4 py-10 text-center text-sm text-[#517d77] dark:text-[#76a0be]">
                  لا توجد سورة مطابقة للبحث.
                </p>
              ) : (
                <ul className="divide-y divide-[#c8e0dc]/50 dark:divide-[#1d3c57]/60">
                  {filteredSurahs.map((s) => {
                    const isCurrent = s.number === currentSurahNumber;
                    return (
                      <li key={s.number}>
                        <button
                          type="button"
                          onClick={() => {
                            onSelectSurah(s.number);
                            onClose();
                          }}
                          className={`flex min-h-[58px] w-full items-center gap-3.5 rounded-xl px-3 py-2 text-right transition-colors ${
                            isCurrent
                              ? 'bg-[#0f766e]/12 text-[#0f766e] dark:bg-[#38bdf8]/15 dark:text-[#38bdf8]'
                              : 'text-[#0b3d37] hover:bg-[#eef7f5] dark:text-[#e6f3fc] dark:hover:bg-[#132d46]/70'
                          }`}
                        >
                          <span
                            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border text-xs font-bold tabular-nums ${
                              isCurrent
                                ? 'border-[#0f766e] bg-[#0f766e] text-white dark:border-[#38bdf8] dark:bg-[#0284c7]'
                                : 'border-[#c8e0dc] bg-[#eef7f5] text-[#0f766e] dark:border-[#1d3c57] dark:bg-[#132d46] dark:text-[#9bc1da]'
                            }`}
                          >
                            {formatNumber(s.number, numerals)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-base leading-snug font-semibold">
                              {s.name}
                            </p>
                            <p className="text-[11px] text-[#517d77] dark:text-[#76a0be]">
                              {s.revelation === 'makki' ? 'مكية' : 'مدنية'} ·{' '}
                              {formatNumber(s.ayahCount, numerals)} آية · الجزء{' '}
                              {formatNumber(getDivisionForAyah(s.number, 1).juz, numerals)}
                            </p>
                          </div>
                        </button>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          </>
        ) : (
          <div className="flex-1 overflow-y-auto p-3">
            {/* Saved reading position card */}
            {savedPosition && (() => {
              const savedDiv = getDivisionForAyah(
                savedPosition.surahNumber,
                savedPosition.ayahNumber ?? 1,
              );
              return (
                <div className="mb-4 rounded-2xl border border-[#b48b3b]/35 bg-[#b48b3b]/10 p-3.5 dark:border-[#e2c275]/30 dark:bg-[#e2c275]/10">
                  <div className="flex items-start justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onJumpToSaved();
                        onClose();
                      }}
                      className="flex flex-1 items-start gap-2.5 text-right"
                    >
                      <MapPin className="mt-1 h-4 w-4 shrink-0 text-[#9a7228] dark:text-[#e2c275]" />
                      <div>
                        <p className="text-xs font-semibold text-[#9a7228] dark:text-[#e2c275]">
                          آخر موضع محفوظ
                        </p>
                        <p className="text-base font-bold text-[#0b3d37] dark:text-[#e6f3fc]">
                          {savedPosition.surahName}
                          {savedPosition.ayahNumber
                            ? ` — آية ${formatNumber(savedPosition.ayahNumber, numerals)}`
                            : ''}
                        </p>
                        <p className="mt-0.5 text-[11px] font-medium text-[#517d77] dark:text-[#9bc1da]">
                          الجزء {formatNumber(savedDiv.juz, numerals)} · الحزب{' '}
                          {formatNumber(savedDiv.hizb, numerals)} ·{' '}
                          {getRubName(savedDiv.rubInHizb)}
                        </p>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={onClearSaved}
                      aria-label="حذف الموضع المحفوظ"
                      className="inline-flex min-h-[38px] min-w-[38px] items-center justify-center rounded-lg text-[#517d77] hover:bg-black/5 hover:text-red-700 dark:text-[#9bc1da] dark:hover:text-red-400"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              );
            })()}

            {bookmarks.length === 0 ? (
              <div className="flex flex-col items-center justify-center px-4 py-14 text-center">
                <Bookmark className="mb-3 h-9 w-9 text-[#c8e0dc] dark:text-[#1d3c57]" />
                <p className="text-sm font-semibold text-[#346660] dark:text-[#9bc1da]">
                  لا توجد علامات مرجعية بعد
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#517d77] dark:text-[#76a0be]">
                  اضغط على أي آية أثناء القراءة لإضافة علامة مرجعية سريعة.
                </p>
              </div>
            ) : (
              <ul className="space-y-2.5">
                {bookmarks.map((bm) => (
                  <li
                    key={bm.id}
                    className="rounded-2xl border border-[#c8e0dc] bg-[#eef7f5]/70 p-3 dark:border-[#1d3c57] dark:bg-[#132d46]/60"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          onSelectSurah(bm.surahNumber, bm.ayahNumber);
                          onClose();
                        }}
                        className="min-w-0 flex-1 text-right"
                      >
                        <p className="text-xs font-semibold text-[#0f766e] dark:text-[#38bdf8]">
                          {bm.surahName} · آية {formatNumber(bm.ayahNumber, numerals)}
                        </p>
                        <p className="font-quran mt-1 text-xl leading-loose text-[#0b3d37] dark:text-[#e6f3fc]">
                          {bm.excerpt}
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveBookmark(bm.id)}
                        aria-label="حذف العلامة"
                        className="inline-flex min-h-[40px] min-w-[40px] shrink-0 items-center justify-center rounded-xl text-[#517d77] hover:bg-black/5 hover:text-red-700 dark:text-[#9bc1da] dark:hover:text-red-400"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {/* Pinned Dua Al-Khatm shortcut */}
        <div className="pb-safe border-t border-[#c8e0dc] p-3 dark:border-[#1d3c57]">
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenKhatmDua();
            }}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#b48b3b]/40 bg-[#b48b3b]/10 px-4 text-sm font-bold text-[#8a631d] transition-colors hover:bg-[#b48b3b]/18 dark:border-[#e2c275]/35 dark:bg-[#e2c275]/10 dark:text-[#e2c275] dark:hover:bg-[#e2c275]/18"
          >
            <ScrollText className="h-4 w-4 shrink-0" />
            <span>دعاء ختم القرآن الكريم</span>
          </button>
        </div>
      </aside>
    </div>
  );
}
