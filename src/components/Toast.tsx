import {AlertCircle, CheckCircle2, Info} from 'lucide-react';
import type {ToastMessage} from '../types/quran';

interface ToastProps {
  toast: ToastMessage | null;
}

export function Toast({toast}: ToastProps) {
  if (!toast) return null;

  const Icon =
    toast.kind === 'success'
      ? CheckCircle2
      : toast.kind === 'warning'
        ? AlertCircle
        : Info;

  return (
    <div
      role="status"
      aria-live="polite"
      className="pointer-events-none fixed inset-x-0 top-16 z-50 flex justify-center px-4"
    >
      <div className="flex items-center gap-2.5 rounded-2xl border border-[#c8e0dc] bg-[#fcfefd]/95 px-4 py-2.5 text-sm font-medium text-[#0b3d37] shadow-lg backdrop-blur-md transition-opacity dark:border-[#1d3c57] dark:bg-[#0e2236]/95 dark:text-[#e6f3fc]">
        <Icon className="h-4 w-4 shrink-0 text-[#0f766e] dark:text-[#38bdf8]" />
        <span>{toast.text}</span>
      </div>
    </div>
  );
}
