import {
  BookmarkCheck,
  ChevronLeft,
  ChevronRight,
  RotateCcw,
} from 'lucide-react';
import type {SavedReadingPosition} from '../types/quran';

interface BottomBarProps {
  visible: boolean;
  canPrev: boolean;
  canNext: boolean;
  savedPosition: SavedReadingPosition | null;
  onPrev: () => void;
  onNext: () => void;
  onSavePosition: () => void;
  onReturnToSaved: () => void;
}

export function BottomBar({
  visible,
  canPrev,
  canNext,
  savedPosition,
  onPrev,
  onNext,
  onSavePosition,
  onReturnToSaved,
}: BottomBarProps) {
  return (
    <footer
      className={`fixed inset-x-0 bottom-0 z-30 pb-safe border-t border-[#c8e0dc]/90 bg-[#fcfefd]/94 backdrop-blur-md transition-transform duration-300 dark:border-[#1d3c57]/90 dark:bg-[#0a1c2e]/94 ${
        visible ? 'translate-y-0' : 'translate-y-full pointer-events-none'
      }`}
    >
      <nav
        aria-label="التنقل وحفظ الموضع"
        className="mx-auto grid h-[60px] max-w-5xl grid-cols-4 items-center gap-1 px-1.5 sm:px-4"
      >
        {/* Previous Surah */}
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10"
        >
          <ChevronRight className="h-[19px] w-[19px] shrink-0" />
          <span className="whitespace-nowrap text-[11px] font-semibold leading-tight">
            السابقة
          </span>
        </button>

        {/* Save Position */}
        <button
          type="button"
          onClick={onSavePosition}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[#0f766e] transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#38bdf8] dark:hover:bg-[#38bdf8]/10"
        >
          <BookmarkCheck className="h-[19px] w-[19px] shrink-0" />
          <span className="whitespace-nowrap text-[11px] font-semibold leading-tight">
            حفظ الموضع
          </span>
        </button>

        {/* Return to Saved Position */}
        <button
          type="button"
          onClick={onReturnToSaved}
          title={savedPosition ? `العودة إلى ${savedPosition.surahName}` : 'لا يوجد موضع محفوظ بعد'}
          className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 transition-colors focus-visible:outline-2 focus-visible:outline-[#9a7228] ${
            savedPosition
              ? 'text-[#9a7228] hover:bg-[#b48b3b]/15 dark:text-[#e2c275] dark:hover:bg-[#e2c275]/15'
              : 'text-[#517d77]/75 hover:bg-[#0f766e]/8 dark:text-[#76a0be]/70 dark:hover:bg-[#38bdf8]/8'
          }`}
        >
          <RotateCcw className="h-[19px] w-[19px] shrink-0" />
          <span className="whitespace-nowrap text-[11px] font-semibold leading-tight">
            الرجوع للموضع
          </span>
        </button>

        {/* Next Surah */}
        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          className="flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-xl px-1 text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10"
        >
          <ChevronLeft className="h-[19px] w-[19px] shrink-0" />
          <span className="whitespace-nowrap text-[11px] font-semibold leading-tight">
            التالية
          </span>
        </button>
      </nav>
    </footer>
  );
}
