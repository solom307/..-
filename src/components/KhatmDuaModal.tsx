import {Copy, X} from 'lucide-react';
import {KHATM_DUA_PARAGRAPHS, KHATM_DUA_TITLE} from '../data/khatmDua';

interface KhatmDuaModalProps {
  open: boolean;
  onClose: () => void;
  onCopy: () => void;
}

export function KhatmDuaModal({open, onClose, onCopy}: KhatmDuaModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-labelledby="khatm-dua-title"
    >
      <div
        className="flex max-h-[88dvh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-[#c8e0dc] bg-[#fcfefd] shadow-2xl dark:border-[#1d3c57] dark:bg-[#0e2236]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[#c8e0dc] px-5 py-3.5 dark:border-[#1d3c57]">
          <h2
            id="khatm-dua-title"
            className="text-base font-bold text-[#0b3d37] dark:text-[#e6f3fc]"
          >
            {KHATM_DUA_TITLE}
          </h2>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={onCopy}
              aria-label="نسخ الدعاء"
              title="نسخ الدعاء"
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-xl px-3 text-xs font-semibold text-[#0f766e] transition-colors hover:bg-[#0f766e]/10 dark:text-[#38bdf8] dark:hover:bg-[#38bdf8]/10"
            >
              <Copy className="h-4 w-4 shrink-0" />
              <span>نسخ</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="إغلاق"
              className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#346660] hover:bg-[#eef7f5] dark:text-[#9bc1da] dark:hover:bg-[#132d46]"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Dua Text */}
        <div className="flex-1 overflow-y-auto px-5 py-7 sm:px-10 sm:py-9">
          <div className="mb-6 flex items-center justify-center gap-3 text-[#9a7228] dark:text-[#e2c275]">
            <span className="h-px w-16 bg-current opacity-40" />
            <span className="font-quran text-2xl">آمِين</span>
            <span className="h-px w-16 bg-current opacity-40" />
          </div>

          <div className="space-y-6 text-center">
            {KHATM_DUA_PARAGRAPHS.map((paragraph, i) => (
              <p
                key={i}
                className="quran-text-verses text-[#0b3d37] dark:text-[#e6f3fc]"
              >
                {paragraph}
              </p>
            ))}
          </div>

          <div className="mt-8 flex justify-center">
            <button
              type="button"
              onClick={onClose}
              className="min-h-[46px] rounded-2xl bg-[#0f766e] px-8 text-sm font-semibold text-white transition-colors hover:bg-[#0d625c] dark:bg-[#0284c7] dark:hover:bg-[#0369a1]"
            >
              العودة إلى القراءة
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
