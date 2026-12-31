import {
  AlignJustify,
  BookOpen,
  Moon,
  ScrollText,
  Smartphone,
  Sun,
  X,
} from 'lucide-react';
import type {ReaderSettings} from '../types/quran';
import {PWAInstallButton} from './PWAInstallButton';

interface SettingsPanelProps {
  open: boolean;
  settings: ReaderSettings;
  wakeLockSupported: boolean;
  wakeLockActive: boolean;
  onClose: () => void;
  onChange: (patch: Partial<ReaderSettings>) => void;
  onOpenKhatmDua: () => void;
  onAppInstalled: () => void;
}

export function SettingsPanel({
  open,
  settings,
  wakeLockSupported,
  wakeLockActive,
  onClose,
  onChange,
  onOpenKhatmDua,
  onAppInstalled,
}: SettingsPanelProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/45 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="إعدادات القراءة"
    >
      <div
        className="pb-safe w-full max-w-md rounded-t-3xl border border-[#c8e0dc] bg-[#fcfefd] p-5 text-[#0b3d37] shadow-2xl sm:rounded-3xl sm:p-6 dark:border-[#1d3c57] dark:bg-[#0e2236] dark:text-[#e6f3fc]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Mobile grab handle */}
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-[#c8e0dc] sm:hidden dark:bg-[#1d3c57]" />

        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-base font-bold">إعدادات القراءة</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="إغلاق الإعدادات"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#346660] hover:bg-[#eef7f5] dark:text-[#9bc1da] dark:hover:bg-[#132d46]"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="space-y-5">
          {/* Theme Mode */}
          <div>
            <span className="mb-2 block text-sm font-semibold">المظهر</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({theme: 'light'})}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition-colors ${
                  settings.theme === 'light'
                    ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e]'
                    : 'border-[#c8e0dc] bg-[#eef7f5]/60 text-[#346660] dark:border-[#1d3c57] dark:bg-[#132d46]/60 dark:text-[#9bc1da]'
                }`}
              >
                <Sun className="h-4 w-4" />
                <span>نهاري مائي</span>
              </button>
              <button
                type="button"
                onClick={() => onChange({theme: 'dark'})}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition-colors ${
                  settings.theme === 'dark'
                    ? 'border-[#38bdf8] bg-[#38bdf8]/14 text-[#38bdf8]'
                    : 'border-[#c8e0dc] bg-[#eef7f5]/60 text-[#346660] dark:border-[#1d3c57] dark:bg-[#132d46]/60 dark:text-[#9bc1da]'
                }`}
              >
                <Moon className="h-4 w-4" />
                <span>ليلي هادئ</span>
              </button>
            </div>
          </div>

          {/* Display Mode */}
          <div>
            <span className="mb-2 block text-sm font-semibold">طريقة العرض</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({displayMode: 'mushaf'})}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition-colors ${
                  settings.displayMode === 'mushaf'
                    ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e] dark:border-[#38bdf8] dark:bg-[#38bdf8]/14 dark:text-[#38bdf8]'
                    : 'border-[#c8e0dc] bg-[#eef7f5]/60 text-[#346660] dark:border-[#1d3c57] dark:bg-[#132d46]/60 dark:text-[#9bc1da]'
                }`}
              >
                <BookOpen className="h-4 w-4" />
                <span>متصل (مصحف)</span>
              </button>
              <button
                type="button"
                onClick={() => onChange({displayMode: 'verses'})}
                className={`flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border text-sm font-semibold transition-colors ${
                  settings.displayMode === 'verses'
                    ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e] dark:border-[#38bdf8] dark:bg-[#38bdf8]/14 dark:text-[#38bdf8]'
                    : 'border-[#c8e0dc] bg-[#eef7f5]/60 text-[#346660] dark:border-[#1d3c57] dark:bg-[#132d46]/60 dark:text-[#9bc1da]'
                }`}
              >
                <AlignJustify className="h-4 w-4" />
                <span>آيات مفصلة</span>
              </button>
            </div>
          </div>

          {/* Numeral style */}
          <div>
            <span className="mb-2 block text-sm font-semibold">أرقام الآيات</span>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({numerals: 'arabic'})}
                className={`flex min-h-[44px] items-center justify-center rounded-2xl border text-sm font-semibold transition-colors ${
                  settings.numerals === 'arabic'
                    ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e] dark:border-[#38bdf8] dark:bg-[#38bdf8]/14 dark:text-[#38bdf8]'
                    : 'border-[#c8e0dc] bg-[#eef7f5]/60 text-[#346660] dark:border-[#1d3c57] dark:bg-[#132d46]/60 dark:text-[#9bc1da]'
                }`}
              >
                مشرقية (١ ٢ ٣)
              </button>
              <button
                type="button"
                onClick={() => onChange({numerals: 'western'})}
                className={`flex min-h-[44px] items-center justify-center rounded-2xl border text-sm font-semibold transition-colors ${
                  settings.numerals === 'western'
                    ? 'border-[#0f766e] bg-[#0f766e]/10 text-[#0f766e] dark:border-[#38bdf8] dark:bg-[#38bdf8]/14 dark:text-[#38bdf8]'
                    : 'border-[#c8e0dc] bg-[#eef7f5]/60 text-[#346660] dark:border-[#1d3c57] dark:bg-[#132d46]/60 dark:text-[#9bc1da]'
                }`}
              >
                رقمية (1 2 3)
              </button>
            </div>
          </div>

          {/* Keep Screen Awake (Wake Lock) */}
          {wakeLockSupported && (
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-[#c8e0dc] bg-[#eef7f5]/70 px-4 py-3 dark:border-[#1d3c57] dark:bg-[#132d46]/60">
              <div className="flex items-center gap-2.5">
                <Smartphone className="h-4 w-4 shrink-0 text-[#0f766e] dark:text-[#38bdf8]" />
                <div>
                  <p className="text-sm font-semibold">إبقاء الشاشة مضاءة</p>
                  <p className="text-xs text-[#517d77] dark:text-[#76a0be]">
                    {settings.wakeLockEnabled && wakeLockActive
                      ? 'نشط أثناء القراءة'
                      : 'منع إطفاء الشاشة تلقائياً'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={settings.wakeLockEnabled}
                onClick={() =>
                  onChange({wakeLockEnabled: !settings.wakeLockEnabled})
                }
                className={`relative inline-flex h-7 w-12 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
                  settings.wakeLockEnabled
                    ? 'bg-[#0f766e] dark:bg-[#0284c7]'
                    : 'bg-[#b5d0cc] dark:bg-[#244462]'
                }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                    settings.wakeLockEnabled ? '-translate-x-6' : '-translate-x-1'
                  }`}
                />
              </button>
            </div>
          )}

          {/* Quick link to Dua Al-Khatm */}
          <button
            type="button"
            onClick={() => {
              onClose();
              onOpenKhatmDua();
            }}
            className="flex min-h-[46px] w-full items-center justify-center gap-2 rounded-2xl border border-[#b48b3b]/40 bg-[#b48b3b]/10 px-4 py-2.5 text-sm font-semibold text-[#9a7228] transition-colors hover:bg-[#b48b3b]/18 dark:border-[#e2c275]/35 dark:bg-[#e2c275]/10 dark:text-[#e2c275]"
          >
            <ScrollText className="h-4 w-4 shrink-0" />
            <span>دعاء ختم القرآن الكريم</span>
          </button>

          {/* Install PWA button */}
          <PWAInstallButton variant="full" onInstalled={onAppInstalled} />
        </div>
      </div>
    </div>
  );
}
