import {List, Moon, Search, SlidersHorizontal, Sun} from 'lucide-react';
import type {ReadingDivision} from '../data/hizbQuarters';
import type {NumeralStyle, Surah, ThemeMode} from '../types/quran';
import {formatNumber} from '../utils/arabic';
import {PWAInstallButton} from './PWAInstallButton';

interface HeaderProps {
  visible: boolean;
  currentSurah: Surah;
  activeDivision: ReadingDivision;
  theme: ThemeMode;
  numerals: NumeralStyle;
  onOpenIndex: () => void;
  onOpenSearch: () => void;
  onOpenSettings: () => void;
  onToggleTheme: () => void;
  onAppInstalled: () => void;
}

export function Header({
  visible,
  currentSurah,
  activeDivision,
  theme,
  numerals,
  onOpenIndex,
  onOpenSearch,
  onOpenSettings,
  onToggleTheme,
  onAppInstalled,
}: HeaderProps) {
  return (
    <header
      className={`fixed inset-x-0 top-0 z-30 pt-safe border-b border-[#c8e0dc]/90 bg-[#fcfefd]/92 backdrop-blur-md transition-transform duration-300 dark:border-[#1d3c57]/90 dark:bg-[#0a1c2e]/92 ${
        visible ? 'translate-y-0' : '-translate-y-full pointer-events-none'
      }`}
    >
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between gap-2 px-2 sm:px-5">
        {/* Right side in RTL: Surah index trigger + current surah title & live Juz/Hizb/Rub */}
        <div className="flex min-w-0 items-center gap-0.5 sm:gap-1">
          <button
            type="button"
            onClick={onOpenIndex}
            aria-label="فهرس السور"
            title="فهرس السور"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10 dark:focus-visible:outline-[#38bdf8]"
          >
            <List className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onOpenIndex}
            className="flex min-h-[44px] min-w-0 flex-col items-start justify-center rounded-xl px-1.5 text-right transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:hover:bg-[#38bdf8]/10 sm:px-2"
          >
            <span className="truncate text-[15px] leading-tight font-bold text-[#0b3d37] dark:text-[#e6f3fc] sm:text-base">
              {currentSurah.name}
            </span>
            <span className="whitespace-nowrap text-[11px] leading-tight font-medium text-[#0f766e] dark:text-[#38bdf8]">
              <span className="sm:hidden">
                ج {formatNumber(activeDivision.juz, numerals)} · ح{' '}
                {formatNumber(activeDivision.hizb, numerals)} · ر{' '}
                {formatNumber(activeDivision.rubInHizb, numerals)}
              </span>
              <span className="hidden sm:inline">
                الجزء {formatNumber(activeDivision.juz, numerals)} · الحزب{' '}
                {formatNumber(activeDivision.hizb, numerals)} · الربع{' '}
                {formatNumber(activeDivision.rubInHizb, numerals)}
              </span>
            </span>
          </button>
        </div>

        {/* Left side in RTL: Search, Theme, Settings, PWA Install */}
        <div className="flex shrink-0 items-center gap-0.5 sm:gap-1">
          <PWAInstallButton variant="compact" onInstalled={onAppInstalled} />

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="بحث في القرآن"
            title="بحث في القرآن"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10 dark:focus-visible:outline-[#38bdf8]"
          >
            <Search className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
            title={theme === 'dark' ? 'الوضع النهاري' : 'الوضع الليلي'}
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10 dark:focus-visible:outline-[#38bdf8]"
          >
            {theme === 'dark' ? (
              <Sun className="h-5 w-5 text-[#e2c275]" />
            ) : (
              <Moon className="h-5 w-5" />
            )}
          </button>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="إعدادات القراءة"
            title="إعدادات القراءة"
            className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center rounded-xl text-[#0b3d37] transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-[#0f766e] dark:text-[#e6f3fc] dark:hover:bg-[#38bdf8]/10 dark:focus-visible:outline-[#38bdf8]"
          >
            <SlidersHorizontal className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
