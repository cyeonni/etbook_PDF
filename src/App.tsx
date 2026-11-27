import { useCallback, useEffect, useRef, useState } from 'react';
import { Header } from './components/Header';
import { EmptyUploader } from './components/EmptyUploader';
import { AlbumViewer } from './components/AlbumViewer';
import { OverviewGrid } from './components/OverviewGrid';
import { PdfSettingsModal } from './components/PdfSettingsModal';
import { SAMPLE_PHOTOS } from './data/sampleAlbum';
import { exportAlbumPageToPng, exportAlbumToPdf } from './utils/pdfExporter';
import {
  DEFAULT_SETTINGS,
  loadAlbumState,
  readPhotoFiles,
  saveAlbumState,
} from './utils/storage';
import type { AlbumPhoto, AlbumSettings, WorkspaceView } from './types/album';

export default function App() {
  const [photos, setPhotos] = useState<AlbumPhoto[]>([]);
  const [settings, setSettings] = useState<AlbumSettings>(DEFAULT_SETTINGS);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [activeView, setActiveView] = useState<WorkspaceView>('single');
  const [isHydrated, setIsHydrated] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isExportingPng, setIsExportingPng] = useState(false);
  const [exportProgressText, setExportProgressText] = useState('');
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  // Hydrate saved album from IndexedDB on mount
  useEffect(() => {
    let active = true;
    loadAlbumState().then((saved) => {
      if (!active) return;
      if (saved) {
        setPhotos(saved.photos ?? []);
        setSettings({ ...DEFAULT_SETTINGS, ...(saved.settings ?? {}) });
      }
      setIsHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Persist album edits automatically
  useEffect(() => {
    if (!isHydrated) return;
    saveAlbumState({ photos, settings });
  }, [photos, settings, isHydrated]);

  useEffect(() => {
    if (!statusMessage) return;
    const timer = window.setTimeout(() => setStatusMessage(null), 3500);
    return () => window.clearTimeout(timer);
  }, [statusMessage]);

  const handleTriggerUpload = useCallback(() => {
    fileInputRef.current?.click();
  }, []);

  const handleFilesSelected = useCallback(async (files: FileList | File[]) => {
    const newPhotos = await readPhotoFiles(files);
    if (newPhotos.length === 0) {
      setStatusMessage('지원되는 이미지 파일(JPG, PNG, WebP)을 선택해 주세요.');
      return;
    }

    setPhotos((prev) => {
      const wasEmpty = prev.length === 0;
      const targetPageIndex = wasEmpty ? 0 : prev.length + 1;
      setCurrentIndex(targetPageIndex);
      return [...prev, ...newPhotos];
    });
    setActiveView('single');
    setStatusMessage(`${newPhotos.length}장의 사진이 앨범에 추가되었습니다.`);
  }, []);

  const handleLoadSample = useCallback(() => {
    setPhotos(SAMPLE_PHOTOS);
    setSettings(DEFAULT_SETTINGS);
    setCurrentIndex(0);
    setActiveView('single');
  }, []);

  const handleUpdatePhoto = useCallback((id: string, patch: Partial<AlbumPhoto>) => {
    setPhotos((prev) =>
      prev.map((photo) => (photo.id === id ? { ...photo, ...patch } : photo))
    );
  }, []);

  const handleMovePhoto = useCallback((photoIndex: number, direction: -1 | 1) => {
    setPhotos((prev) => {
      const targetIndex = photoIndex + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const next = [...prev];
      const [moved] = next.splice(photoIndex, 1);
      next.splice(targetIndex, 0, moved);
      return next;
    });
    const currentPageIdx = photoIndex + 1;
    const swappedPageIdx = photoIndex + 1 + direction;
    setCurrentIndex((prevIdx) => {
      if (prevIdx === currentPageIdx) return swappedPageIdx;
      if (prevIdx === swappedPageIdx) return currentPageIdx;
      return prevIdx;
    });
  }, []);

  const handleDeletePhoto = useCallback((id: string) => {
    setPhotos((prev) => {
      const idx = prev.findIndex((p) => p.id === id);
      const next = prev.filter((p) => p.id !== id);
      if (idx !== -1) {
        setCurrentIndex((curr) => {
          if (next.length === 0) return 0;
          const maxPageIdx = next.length + 1;
          if (curr > maxPageIdx) return maxPageIdx;
          return curr;
        });
      }
      return next;
    });
  }, []);

  const handleClearAll = useCallback(() => {
    setPhotos([]);
    setCurrentIndex(0);
    setActiveView('single');
  }, []);

  const handleChangeSettings = useCallback((patch: Partial<AlbumSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
  }, []);

  const handleExportPdf = useCallback(async () => {
    if (photos.length === 0 || isExporting) return;
    setIsExporting(true);
    setExportProgressText('준비 중...');
    try {
      await exportAlbumToPdf(photos, settings, ({ current, total }) => {
        setExportProgressText(`${current} / ${total}쪽`);
      });
      setStatusMessage('PDF 앨범 파일이 저장되었습니다.');
    } catch {
      setStatusMessage('PDF 생성 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsExporting(false);
      setExportProgressText('');
    }
  }, [photos, settings, isExporting]);

  const handleExportPng = useCallback(async () => {
    if (photos.length === 0 || isExportingPng) return;
    setIsExportingPng(true);
    try {
      await exportAlbumPageToPng(photos, currentIndex, settings);
      setStatusMessage('현재 페이지가 PNG 이미지로 저장되었습니다.');
    } catch {
      setStatusMessage('PNG 저장 중 오류가 발생했습니다. 다시 시도해 주세요.');
    } finally {
      setIsExportingPng(false);
    }
  }, [photos, currentIndex, settings, isExportingPng]);

  const handleSelectView = useCallback(
    (view: WorkspaceView) => {
      if (photos.length === 0) return;
      setActiveView(view);
    },
    [photos.length]
  );

  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F7] text-[#141413]">
      {/* Hidden multi-file input */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          if (e.target.files && e.target.files.length > 0) {
            handleFilesSelected(e.target.files);
          }
          e.target.value = '';
        }}
        className="hidden"
      />

      <Header
        hasPhotos={photos.length > 0}
        activeView={activeView}
        isExporting={isExporting}
        exportProgressText={exportProgressText}
        onSelectView={handleSelectView}
        onTriggerUpload={handleTriggerUpload}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onExportPdf={handleExportPdf}
      />

      {/* Mobile secondary view switcher when photos are loaded */}
      {photos.length > 0 && (
        <div className="flex items-center justify-center gap-6 border-b border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-600 md:hidden">
          <button
            type="button"
            onClick={handleTriggerUpload}
            className="py-1 hover:text-[#141413]"
          >
            사진 올리기
          </button>
          <button
            type="button"
            onClick={() => setActiveView('single')}
            className={`py-1 ${
              activeView === 'single' ? 'text-[#2563EB] font-semibold' : ''
            }`}
          >
            한 쪽 보기
          </button>
          <button
            type="button"
            onClick={() => setActiveView('grid')}
            className={`py-1 ${
              activeView === 'grid' ? 'text-[#2563EB] font-semibold' : ''
            }`}
          >
            전체 목록
          </button>
        </div>
      )}

      {!isHydrated ? (
        <div className="flex flex-1 items-center justify-center p-8 text-sm text-zinc-500">
          앨범을 불러오는 중입니다...
        </div>
      ) : photos.length === 0 ? (
        <EmptyUploader
          onFilesSelected={handleFilesSelected}
          onTriggerUpload={handleTriggerUpload}
          onLoadSample={handleLoadSample}
        />
      ) : activeView === 'single' ? (
        <AlbumViewer
          photos={photos}
          currentIndex={currentIndex}
          settings={settings}
          onChangeIndex={setCurrentIndex}
          onChangeSettings={handleChangeSettings}
          onUpdatePhoto={handleUpdatePhoto}
          onMovePhoto={handleMovePhoto}
          onDeletePhoto={handleDeletePhoto}
          onClearAll={handleClearAll}
          onAddPhotos={handleFilesSelected}
          onTriggerUpload={handleTriggerUpload}
          onChangeOrientation={(orientation) => handleChangeSettings({ orientation })}
          onOpenSettings={() => setIsSettingsOpen(true)}
          onExportPng={handleExportPng}
          isExportingPng={isExportingPng}
        />
      ) : (
        <OverviewGrid
          photos={photos}
          settings={settings}
          currentIndex={currentIndex}
          onSelectPage={(idx) => {
            setCurrentIndex(idx);
            setActiveView('single');
          }}
          onUpdatePhoto={handleUpdatePhoto}
          onMovePhoto={handleMovePhoto}
          onDeletePhoto={handleDeletePhoto}
          onTriggerUpload={handleTriggerUpload}
        />
      )}

      <PdfSettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        hasPhotos={photos.length > 0}
        isExporting={isExporting}
        isExportingPng={isExportingPng}
        onClose={() => setIsSettingsOpen(false)}
        onChangeSettings={handleChangeSettings}
        onExportPdf={handleExportPdf}
        onExportPng={handleExportPng}
      />

      {statusMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-zinc-200 bg-[#141413] px-4 py-2.5 text-sm font-medium text-white shadow-lg"
        >
          {statusMessage}
        </div>
      )}
    </div>
  );
}
