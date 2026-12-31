import {Download, PlusSquare, Share, X} from 'lucide-react';
import {useState} from 'react';
import {usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'compact' | 'full';
  onInstalled?: () => void;
}

export function PWAInstallButton({
  variant = 'compact',
  onInstalled,
}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, promptInstall} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled || (!isInstallable && !isIOS)) return null;

  const handleClick = async () => {
    if (isIOS) {
      setShowIOSGuide(true);
      return;
    }
    const result = await promptInstall();
    if (result === 'accepted') {
      onInstalled?.();
    }
  };

  return (
    <>
      {variant === 'compact' ? (
        <button
          type="button"
          onClick={handleClick}
          aria-label="تثبيت التطبيق"
          title="تثبيت التطبيق"
          className="inline-flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1.5 whitespace-nowrap rounded-xl px-2.5 text-xs font-semibold text-[#0f766e] transition-colors hover:bg-[#0f766e]/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e] dark:text-[#38bdf8] dark:hover:bg-[#38bdf8]/10 dark:focus-visible:outline-[#38bdf8]"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span className="hidden sm:inline">تثبيت التطبيق</span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleClick}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#0f766e] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#0d625c] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0f766e] dark:bg-[#0284c7] dark:hover:bg-[#0369a1]"
        >
          <Download className="h-4 w-4 shrink-0" />
          <span>تثبيت التطبيق على جهازك</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-4 backdrop-blur-xs sm:items-center"
          onClick={() => setShowIOSGuide(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="ios-install-title"
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-[#c8e0dc] bg-[#fcfefd] p-6 text-[#0b3d37] shadow-2xl dark:border-[#1d3c57] dark:bg-[#0e2236] dark:text-[#e6f3fc]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-4 flex items-center justify-between">
              <h3
                id="ios-install-title"
                className="text-base font-bold"
              >
                تثبيت التطبيق على iPhone أو iPad
              </h3>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="إغلاق"
                className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-[#346660] hover:bg-[#e6f3f1] dark:text-[#9bc1da] dark:hover:bg-[#132d46]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <ol className="space-y-3 text-sm leading-relaxed text-[#346660] dark:text-[#9bc1da]">
              <li className="flex items-start gap-3">
                <Share className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e] dark:text-[#38bdf8]" />
                <span>
                  اضغط على زر <strong className="text-[#0b3d37] dark:text-[#e6f3fc]">المشاركة</strong> في شريط Safari.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <PlusSquare className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e] dark:text-[#38bdf8]" />
                <span>
                  اختر <strong className="text-[#0b3d37] dark:text-[#e6f3fc]">إضافة إلى الشاشة الرئيسية</strong>.
                </span>
              </li>
              <li className="flex items-start gap-3">
                <Download className="mt-0.5 h-5 w-5 shrink-0 text-[#0f766e] dark:text-[#38bdf8]" />
                <span>
                  اضغط <strong className="text-[#0b3d37] dark:text-[#e6f3fc]">إضافة</strong> ليفتح المصحف كتطبيق مستقل دون اتصال.
                </span>
              </li>
            </ol>
          </div>
        </div>
      )}
    </>
  );
}
