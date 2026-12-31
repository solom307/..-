import {BookOpen} from 'lucide-react';
import {useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {registerSW} from 'virtual:pwa-register';
import {BottomBar} from './components/BottomBar';
import {Header} from './components/Header';
import {KhatmDuaModal} from './components/KhatmDuaModal';
import {OfflineIndicator} from './components/OfflineIndicator';
import {QuranReader} from './components/QuranReader';
import {SearchModal} from './components/SearchModal';
import {SettingsPanel} from './components/SettingsPanel';
import {SurahDrawer} from './components/SurahDrawer';
import {Toast} from './components/Toast';
import {
  getDivisionForAyah,
  type ReadingDivision,
} from './data/hizbQuarters';
import {KHATM_DUA_PARAGRAPHS, KHATM_DUA_TITLE} from './data/khatmDua';
import {useLocalStorage} from './hooks/useLocalStorage';
import {useWakeLock} from './hooks/useWakeLock';
import type {
  Ayah,
  Bookmark,
  ReaderSettings,
  SavedReadingPosition,
  Surah,
  ToastMessage,
} from './types/quran';
import {truncateExcerpt} from './utils/arabic';

const DEFAULT_SETTINGS: ReaderSettings = {
  theme: 'light',
  displayMode: 'mushaf',
  numerals: 'arabic',
  wakeLockEnabled: true,
};

export default function App() {
  const [surahs, setSurahs] = useState<Surah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [settings, setSettings] = useLocalStorage<ReaderSettings>(
    'quran_app_settings_v2',
    DEFAULT_SETTINGS,
  );
  const [currentSurahNumber, setCurrentSurahNumber] = useLocalStorage<number>(
    'quran_app_last_surah_v1',
    1,
  );
  const [savedPosition, setSavedPosition] =
    useLocalStorage<SavedReadingPosition | null>('quran_app_saved_pos_v1', null);
  const [bookmarks, setBookmarks] = useLocalStorage<Bookmark[]>(
    'quran_app_bookmarks_v1',
    [],
  );

  const [chromeVisible, setChromeVisible] = useState(true);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerTab, setDrawerTab] = useState<'surahs' | 'bookmarks'>('surahs');
  const [searchOpen, setSearchOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [khatmDuaOpen, setKhatmDuaOpen] = useState(false);
  const [selectedAyah, setSelectedAyah] = useState<Ayah | null>(null);
  const [highlightedAyah, setHighlightedAyah] = useState<number | null>(null);
  const [activeDivision, setActiveDivision] = useState<ReadingDivision>(() =>
    getDivisionForAyah(currentSurahNumber, 1),
  );
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const toastTimerRef = useRef<number | null>(null);
  const highlightTimerRef = useRef<number | null>(null);

  const {isActive: wakeLockActive, isSupported: wakeLockSupported} =
    useWakeLock(settings.wakeLockEnabled);

  const showToast = useCallback(
    (text: string, kind: ToastMessage['kind'] = 'info') => {
      if (toastTimerRef.current) {
        window.clearTimeout(toastTimerRef.current);
      }
      setToast({id: Date.now(), text, kind});
      toastTimerRef.current = window.setTimeout(() => {
        setToast(null);
      }, 2600);
    },
    [],
  );

  // Register Service Worker for offline caching & updates
  useEffect(() => {
    try {
      registerSW({
        immediate: true,
        onOfflineReady() {
          showToast('المصحف جاهز الآن للقراءة دون اتصال', 'success');
        },
      });
    } catch {
      // Ignore SW registration errors in unsupported environments
    }
  }, [showToast]);

  // Load cleaned Quran JSON (versioned to invalidate older cached copies)
  const loadQuran = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/data/quran.json?v=2');
      if (!res.ok) throw new Error('تعذر تحميل بيانات القرآن الكريم');
      const data = (await res.json()) as Surah[];
      if (!Array.isArray(data) || data.length === 0) {
        throw new Error('بيانات القرآن الكريم غير مكتملة');
      }
      setSurahs(data);
    } catch {
      setError('تعذر تحميل النص القرآني. يرجى التأكد من الاتصال ثم المحاولة مجدداً.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadQuran();
  }, [loadQuran]);

  // Sync Tailwind dark class and PWA theme-color meta tag
  useEffect(() => {
    const root = document.documentElement;
    if (settings.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    const meta = document.getElementById('theme-color-meta');
    if (meta) {
      meta.setAttribute(
        'content',
        settings.theme === 'dark' ? '#071524' : '#0f766e',
      );
    }
  }, [settings.theme]);

  const currentSurah = useMemo(() => {
    if (surahs.length === 0) return null;
    return surahs.find((s) => s.number === currentSurahNumber) ?? surahs[0];
  }, [surahs, currentSurahNumber]);

  const prevSurah = useMemo(() => {
    if (!currentSurah || currentSurah.number <= 1) return undefined;
    return surahs[currentSurah.number - 2];
  }, [surahs, currentSurah]);

  const nextSurah = useMemo(() => {
    if (!currentSurah || currentSurah.number >= surahs.length) return undefined;
    return surahs[currentSurah.number];
  }, [surahs, currentSurah]);

  const bookmarkedAyahs = useMemo(() => {
    const set = new Set<number>();
    if (!currentSurah) return set;
    for (const bm of bookmarks) {
      if (bm.surahNumber === currentSurah.number) {
        set.add(bm.ayahNumber);
      }
    }
    return set;
  }, [bookmarks, currentSurah]);

  const triggerHighlight = useCallback((ayahNumber: number) => {
    if (highlightTimerRef.current) {
      window.clearTimeout(highlightTimerRef.current);
    }
    setHighlightedAyah(ayahNumber);
    highlightTimerRef.current = window.setTimeout(() => {
      setHighlightedAyah(null);
    }, 2800);
  }, []);

  const navigateToSurah = useCallback(
    (surahNum: number, ayahNum?: number, scrollY?: number) => {
      const clamped = Math.max(1, Math.min(surahs.length || 114, surahNum));
      setCurrentSurahNumber(clamped);
      setSelectedAyah(null);
      setChromeVisible(true);

      if (ayahNum) {
        window.setTimeout(() => triggerHighlight(ayahNum), 80);
      } else if (typeof scrollY === 'number') {
        window.setTimeout(() => {
          window.scrollTo({top: scrollY, behavior: 'smooth'});
        }, 80);
      } else {
        window.scrollTo({top: 0, behavior: 'auto'});
      }
    },
    [setCurrentSurahNumber, surahs.length, triggerHighlight],
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDrawerOpen(false);
        setSearchOpen(false);
        setSettingsOpen(false);
        setKhatmDuaOpen(false);
        setSelectedAyah(null);
        return;
      }
      const tag = (e.target as HTMLElement)?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        drawerOpen ||
        searchOpen ||
        settingsOpen ||
        khatmDuaOpen
      ) {
        return;
      }
      if (e.key === 'ArrowLeft' && nextSurah) {
        navigateToSurah(nextSurah.number);
      } else if (e.key === 'ArrowRight' && prevSurah) {
        navigateToSurah(prevSurah.number);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    drawerOpen,
    searchOpen,
    settingsOpen,
    khatmDuaOpen,
    nextSurah,
    prevSurah,
    navigateToSurah,
  ]);

  const handleSavePosition = useCallback(() => {
    if (!currentSurah) return;
    setSavedPosition({
      surahNumber: currentSurah.number,
      surahName: currentSurah.name,
      scrollY: window.scrollY,
      savedAt: Date.now(),
    });
    showToast(`تم حفظ موضع القراءة في ${currentSurah.name}`, 'success');
  }, [currentSurah, setSavedPosition, showToast]);

  const handleSavePositionAtAyah = useCallback(
    (ayah: Ayah) => {
      if (!currentSurah) return;
      setSavedPosition({
        surahNumber: currentSurah.number,
        surahName: currentSurah.name,
        ayahNumber: ayah.n,
        scrollY: window.scrollY,
        savedAt: Date.now(),
      });
      setSelectedAyah(null);
      showToast(`تم حفظ الموضع عند ${currentSurah.name} — آية ${ayah.n}`, 'success');
    },
    [currentSurah, setSavedPosition, showToast],
  );

  const handleReturnToSaved = useCallback(() => {
    if (!savedPosition) {
      showToast('لم يتم حفظ أي موضع بعد — اضغط «حفظ الموضع» أولاً', 'warning');
      return;
    }
    navigateToSurah(
      savedPosition.surahNumber,
      savedPosition.ayahNumber,
      savedPosition.ayahNumber ? undefined : savedPosition.scrollY,
    );
    showToast(`تم الرجوع إلى ${savedPosition.surahName}`, 'info');
  }, [savedPosition, navigateToSurah, showToast]);

  const handleToggleBookmark = useCallback(
    (ayah: Ayah) => {
      if (!currentSurah) return;
      const id = `${currentSurah.number}:${ayah.n}`;
      setBookmarks((prev) => {
        const exists = prev.some((b) => b.id === id);
        if (exists) {
          showToast('تمت إزالة العلامة المرجعية', 'info');
          return prev.filter((b) => b.id !== id);
        }
        showToast('تمت إضافة علامة مرجعية', 'success');
        return [
          {
            id,
            surahNumber: currentSurah.number,
            surahName: currentSurah.name,
            ayahNumber: ayah.n,
            excerpt: truncateExcerpt(ayah.t, 12),
            createdAt: Date.now(),
          },
          ...prev,
        ];
      });
      setSelectedAyah(null);
    },
    [currentSurah, setBookmarks, showToast],
  );

  const handleRemoveBookmark = useCallback(
    (id: string) => {
      setBookmarks((prev) => prev.filter((b) => b.id !== id));
      showToast('تم حذف العلامة المرجعية', 'info');
    },
    [setBookmarks, showToast],
  );

  const handleCopyAyah = useCallback(
    async (ayah: Ayah) => {
      if (!currentSurah) return;
      const formatted = `${ayah.t} ﴿${ayah.n}﴾ — ${currentSurah.name}`;
      try {
        await navigator.clipboard.writeText(formatted);
        showToast('تم نسخ الآية الكريمة', 'success');
      } catch {
        showToast('تعذر النسخ تلقائياً', 'warning');
      }
      setSelectedAyah(null);
    },
    [currentSurah, showToast],
  );

  const handleCopyKhatmDua = useCallback(async () => {
    const fullText = `${KHATM_DUA_TITLE}\n\n${KHATM_DUA_PARAGRAPHS.join('\n\n')}`;
    try {
      await navigator.clipboard.writeText(fullText);
      showToast('تم نسخ دعاء ختم القرآن الكريم', 'success');
    } catch {
      showToast('تعذر النسخ تلقائياً', 'warning');
    }
  }, [showToast]);

  const updateSettings = useCallback(
    (patch: Partial<ReaderSettings>) => {
      setSettings((prev) => ({...prev, ...patch}));
    },
    [setSettings],
  );

  const handleActiveDivisionChange = useCallback((next: ReadingDivision) => {
    setActiveDivision((prev) =>
      prev.rubGlobal === next.rubGlobal ? prev : next,
    );
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#e6f3f1] p-6 text-center text-[#0b3d37] dark:bg-[#071524] dark:text-[#e6f3fc]">
        <div className="mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-[#0f766e]/12 text-[#0f766e] dark:bg-[#38bdf8]/15 dark:text-[#38bdf8]">
          <BookOpen className="h-8 w-8" />
        </div>
        <p className="text-2xl font-bold">القرآن الكريم</p>
        <p className="mt-1.5 text-sm text-[#346660] dark:text-[#9bc1da]">
          جارٍ تجهيز المصحف...
        </p>
      </div>
    );
  }

  if (error || !currentSurah) {
    return (
      <div className="flex min-h-[100dvh] flex-col items-center justify-center bg-[#e6f3f1] p-6 text-center text-[#0b3d37] dark:bg-[#071524] dark:text-[#e6f3fc]">
        <p className="text-base font-semibold">{error ?? 'حدث خطأ غير متوقع'}</p>
        <button
          type="button"
          onClick={() => void loadQuran()}
          className="mt-4 min-h-[46px] rounded-2xl bg-[#0f766e] px-6 text-sm font-semibold text-white hover:bg-[#0d625c] dark:bg-[#0284c7]"
        >
          إعادة المحاولة
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-[#e6f3f1] text-[#0b3d37] transition-colors duration-300 dark:bg-[#071524] dark:text-[#e6f3fc]">
      <Header
        visible={chromeVisible}
        currentSurah={currentSurah}
        activeDivision={activeDivision}
        theme={settings.theme}
        numerals={settings.numerals}
        onOpenIndex={() => {
          setDrawerTab('surahs');
          setDrawerOpen(true);
        }}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onToggleTheme={() =>
          updateSettings({theme: settings.theme === 'dark' ? 'light' : 'dark'})
        }
        onAppInstalled={() => showToast('تم تثبيت التطبيق بنجاح', 'success')}
      />

      <QuranReader
        surah={currentSurah}
        displayMode={settings.displayMode}
        numerals={settings.numerals}
        bookmarkedAyahs={bookmarkedAyahs}
        highlightedAyah={highlightedAyah}
        selectedAyah={selectedAyah}
        canPrev={Boolean(prevSurah)}
        canNext={Boolean(nextSurah)}
        prevSurahName={prevSurah?.name}
        nextSurahName={nextSurah?.name}
        chromeVisible={chromeVisible}
        onActiveDivisionChange={handleActiveDivisionChange}
        onSelectAyah={setSelectedAyah}
        onToggleBookmark={handleToggleBookmark}
        onSavePositionAtAyah={handleSavePositionAtAyah}
        onCopyAyah={handleCopyAyah}
        onToggleChrome={() => setChromeVisible((v) => !v)}
        onPrev={() => prevSurah && navigateToSurah(prevSurah.number)}
        onNext={() => nextSurah && navigateToSurah(nextSurah.number)}
        onOpenKhatmDua={() => setKhatmDuaOpen(true)}
      />

      <BottomBar
        visible={chromeVisible}
        canPrev={Boolean(prevSurah)}
        canNext={Boolean(nextSurah)}
        savedPosition={savedPosition}
        onPrev={() => prevSurah && navigateToSurah(prevSurah.number)}
        onNext={() => nextSurah && navigateToSurah(nextSurah.number)}
        onSavePosition={handleSavePosition}
        onReturnToSaved={handleReturnToSaved}
      />

      <SurahDrawer
        open={drawerOpen}
        initialTab={drawerTab}
        surahs={surahs}
        currentSurahNumber={currentSurah.number}
        bookmarks={bookmarks}
        savedPosition={savedPosition}
        numerals={settings.numerals}
        onClose={() => setDrawerOpen(false)}
        onSelectSurah={(surahNum, ayahNum) => navigateToSurah(surahNum, ayahNum)}
        onRemoveBookmark={handleRemoveBookmark}
        onJumpToSaved={handleReturnToSaved}
        onClearSaved={() => {
          setSavedPosition(null);
          showToast('تم مسح الموضع المحفوظ', 'info');
        }}
        onOpenKhatmDua={() => setKhatmDuaOpen(true)}
      />

      <SearchModal
        open={searchOpen}
        surahs={surahs}
        numerals={settings.numerals}
        onClose={() => setSearchOpen(false)}
        onJumpToAyah={(surahNum, ayahNum) => navigateToSurah(surahNum, ayahNum)}
      />

      <SettingsPanel
        open={settingsOpen}
        settings={settings}
        wakeLockSupported={wakeLockSupported}
        wakeLockActive={wakeLockActive}
        onClose={() => setSettingsOpen(false)}
        onChange={updateSettings}
        onOpenKhatmDua={() => setKhatmDuaOpen(true)}
        onAppInstalled={() => showToast('تم تثبيت التطبيق بنجاح', 'success')}
      />

      <KhatmDuaModal
        open={khatmDuaOpen}
        onClose={() => setKhatmDuaOpen(false)}
        onCopy={() => void handleCopyKhatmDua()}
      />

      <OfflineIndicator />
      <Toast toast={toast} />
    </div>
  );
}
