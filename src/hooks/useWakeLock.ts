import {useEffect, useRef, useState} from 'react';

type WakeLockSentinelLike = {
  released: boolean;
  release: () => Promise<void>;
  addEventListener: (type: string, listener: () => void) => void;
};

export function useWakeLock(enabled: boolean) {
  const sentinelRef = useRef<WakeLockSentinelLike | null>(null);
  const [isActive, setIsActive] = useState(false);
  const [isSupported] = useState(() =>
    typeof navigator !== 'undefined' && 'wakeLock' in navigator,
  );

  useEffect(() => {
    if (!isSupported) return;
    let cancelled = false;

    const release = async () => {
      const current = sentinelRef.current;
      sentinelRef.current = null;
      if (current && !current.released) {
        try {
          await current.release();
        } catch {
          // Ignore release failures
        }
      }
      if (!cancelled) setIsActive(false);
    };

    const acquire = async () => {
      if (!enabled || document.visibilityState !== 'visible') return;
      if (sentinelRef.current && !sentinelRef.current.released) return;
      try {
        const nav = navigator as Navigator & {
          wakeLock: {request: (type: 'screen') => Promise<WakeLockSentinelLike>};
        };
        const sentinel = await nav.wakeLock.request('screen');
        if (cancelled) {
          await sentinel.release();
          return;
        }
        sentinelRef.current = sentinel;
        setIsActive(true);
        sentinel.addEventListener('release', () => {
          if (!cancelled && sentinelRef.current === sentinel) {
            setIsActive(false);
          }
        });
      } catch {
        if (!cancelled) setIsActive(false);
      }
    };

    if (enabled) {
      void acquire();
    } else {
      void release();
    }

    const onVisibilityChange = () => {
      if (document.visibilityState === 'visible' && enabled) {
        void acquire();
      }
    };

    document.addEventListener('visibilitychange', onVisibilityChange);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibilityChange);
      void release();
    };
  }, [enabled, isSupported]);

  return {isActive, isSupported};
}
