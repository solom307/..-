import {WifiOff} from 'lucide-react';
import {useOnlineStatus} from '../hooks/useOnlineStatus';

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-16 left-1/2 z-40 -translate-x-1/2 px-3 pb-safe"
    >
      <div className="flex items-center gap-2 whitespace-nowrap rounded-full border border-amber-300/80 bg-amber-50/95 px-3.5 py-1.5 text-xs font-medium text-amber-900 shadow-md backdrop-blur-md dark:border-amber-500/40 dark:bg-amber-950/90 dark:text-amber-200">
        <WifiOff className="h-3.5 w-3.5 shrink-0" />
        <span>وضع عدم الاتصال — المصحف محفوظ محلياً</span>
      </div>
    </div>
  );
}
