import { useEffect, useState, type DragEvent } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Feather,
  FileSliders,
  ImageDown,
  ImagePlus,
  Maximize2,
  Minimize2,
  MoveLeft,
  MoveRight,
  Trash2,
} from 'lucide-react';
import { ALBUM_FONT_LIST, getAlbumFont } from '../utils/albumFont';
import { ALBUM_THEME_LIST, getAlbumTheme } from '../utils/albumTheme';
import type { AlbumPhoto, AlbumSettings, PhotoFitMode, PdfOrientation } from '../types/album';

interface AlbumViewerProps {
  photos: AlbumPhoto[];
  currentIndex: number;
  settings: AlbumSettings;
  onChangeIndex: (index: number) => void;
  onChangeSettings: (patch: Partial<AlbumSettings>) => void;
  onUpdatePhoto: (id: string, patch: Partial<AlbumPhoto>) => void;
  onMovePhoto: (photoIndex: number, direction: -1 | 1) => void;
  onDeletePhoto: (id: string) => void;
  onClearAll: () => void;
  onAddPhotos: (files: FileList | File[]) => void;
  onTriggerUpload: () => void;
  onChangeOrientation: (orientation: PdfOrientation) => void;
  onOpenSettings: () => void;
  onExportPng: () => void;
  isExportingPng: boolean;
}

export function AlbumViewer({
  photos,
  currentIndex,
  settings,
  onChangeIndex,
  onChangeSettings,
  onUpdatePhoto,
  onMovePhoto,
  onDeletePhoto,
  onClearAll,
  onAddPhotos,
  onTriggerUpload,
  onChangeOrientation,
  onOpenSettings,
  onExportPng,
  isExportingPng,
}: AlbumViewerProps) {
  const [direction, setDirection] = useState<1 | -1>(1);
  const [confirmClear, setConfirmClear] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Total album pages: Page 0 = Cover, Pages 1..N = Photos, Page N+1 = Ending
  const totalPages = photos.length + 2;
  const safeIndex = Math.max(0, Math.min(currentIndex, totalPages - 1));
  const isCoverPage = safeIndex === 0;
  const isEndingPage = safeIndex === totalPages - 1;
  const photoIndex = safeIndex - 1;
  const currentPhoto = !isCoverPage && !isEndingPage ? photos[photoIndex] : null;

  const isFirstPage = safeIndex === 0;
  const isLastPage = safeIndex === totalPages - 1;
  const isLandscape = settings.orientation === 'landscape';
  const theme = getAlbumTheme(settings.theme);
  const font = getAlbumFont(settings.font);
  const isHandwriting = font.id === 'handwriting';

  const goPrev = () => {
    if (!isFirstPage) {
      setDirection(-1);
      onChangeIndex(safeIndex - 1);
    }
  };

  const goNext = () => {
    if (!isLastPage) {
      setDirection(1);
      onChangeIndex(safeIndex + 1);
    }
  };

  const jumpTo = (targetIdx: number) => {
    if (targetIdx === safeIndex) return;
    setDirection(targetIdx > safeIndex ? 1 : -1);
    onChangeIndex(targetIdx);
  };

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || target?.isContentEditable) {
        return;
      }
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        if (safeIndex > 0) {
          setDirection(-1);
          onChangeIndex(safeIndex - 1);
        }
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        if (safeIndex < totalPages - 1) {
          setDirection(1);
          onChangeIndex(safeIndex + 1);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [safeIndex, totalPages, onChangeIndex]);

  useEffect(() => {
    if (!confirmClear) return;
    const timer = window.setTimeout(() => setConfirmClear(false), 4000);
    return () => window.clearTimeout(timer);
  }, [confirmClear]);

  if (photos.length === 0) return null;

  const toggleFitMode = () => {
    if (!currentPhoto) return;
    const nextFit: PhotoFitMode = currentPhoto.fitMode === 'contain' ? 'cover' : 'contain';
    onUpdatePhoto(currentPhoto.id, { fitMode: nextFit });
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (!e.currentTarget.contains(e.relatedTarget as Node)) {
      setIsDragging(false);
    }
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onAddPhotos(e.dataTransfer.files);
    }
  };

  const formattedCurrent = String(safeIndex + 1).padStart(2, '0');
  const formattedTotal = String(totalPages).padStart(2, '0');
  const currentPageLabel = isCoverPage
    ? '표지'
    : isEndingPage
      ? '마무리'
      : `사진 ${String(photoIndex + 1).padStart(2, '0')}`;
  const activeKey = isCoverPage
    ? 'album-cover-page'
    : isEndingPage
      ? 'album-ending-page'
      : currentPhoto?.id ?? 'photo-page';

  return (
    <main
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className="relative flex flex-1 flex-col justify-between pb-6"
    >
      {/* Drag-and-drop overlay */}
      {isDragging && (
        <div className="pointer-events-none fixed inset-0 z-40 flex items-center justify-center bg-white/80 backdrop-blur-xs">
          <div className="rounded-xl border-2 border-dashed border-[#2563EB] bg-white px-10 py-8 text-center shadow-lg">
            <ImagePlus className="mx-auto mb-3 h-8 w-8 text-[#2563EB]" aria-hidden="true" />
            <p className="font-serif text-lg font-bold text-[#141413]">
              여기에 놓으면 앨범에 사진이 추가됩니다
            </p>
            <p className="mt-1 text-sm text-zinc-500">
              새 사진마다 자동으로 한 쪽씩 페이지가 생성됩니다.
            </p>
          </div>
        </div>
      )}

      {/* Workspace sub-toolbar */}
      <div className="border-b border-zinc-200/80 bg-[#F5F5F7]">
        <div className="mx-auto flex max-w-[1360px] flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
          <div className="flex flex-wrap items-center gap-3 text-sm">
            <span className="font-serif font-semibold text-[#141413] truncate max-w-[200px] sm:max-w-xs">
              {settings.albumTitle.trim() || '나의 포토 앨범'}
            </span>
            <span className="text-zinc-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium text-zinc-500 tabular-nums">
              {currentPageLabel} ({formattedCurrent} / {formattedTotal}쪽)
            </span>

            {/* Segmented orientation control */}
            <div
              role="group"
              aria-label="페이지 비율 선택"
              className="ml-1 flex items-center rounded-lg bg-zinc-200/70 p-0.5"
            >
              <button
                type="button"
                onClick={() => onChangeOrientation('landscape')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  isLandscape
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-zinc-600 hover:text-[#141413]'
                }`}
              >
                가로형 A4
              </button>
              <button
                type="button"
                onClick={() => onChangeOrientation('portrait')}
                className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  !isLandscape
                    ? 'bg-white text-[#141413] shadow-xs'
                    : 'text-zinc-600 hover:text-[#141413]'
                }`}
              >
                세로형 A4
              </button>
            </div>

            {/* Album Color Atmosphere Selector (3 buttons) */}
            <div
              role="group"
              aria-label="앨범 색 분위기 선택"
              className="flex flex-wrap items-center gap-1 rounded-lg bg-zinc-200/70 p-0.5"
            >
              {ALBUM_THEME_LIST.map((item) => {
                const isSelected = (settings.theme ?? 'white') === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChangeSettings({ theme: item.id })}
                    className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-white text-[#141413] shadow-xs'
                        : 'text-zinc-600 hover:text-[#141413]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-2.5 w-2.5 shrink-0 rounded-full border border-black/20"
                      style={{ backgroundColor: item.swatchColor }}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Album Font Selector (3 buttons: 고딕 / 명조 / 손글씨) */}
            <div
              role="group"
              aria-label="글꼴 선택"
              className="flex items-center gap-1 rounded-lg bg-zinc-200/70 p-0.5"
            >
              {ALBUM_FONT_LIST.map((item) => {
                const isSelected = (settings.font ?? 'serif') === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => onChangeSettings({ font: item.id })}
                    style={{ fontFamily: item.cssFamily }}
                    className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      isSelected
                        ? 'bg-white text-[#141413] shadow-xs'
                        : 'text-zinc-600 hover:text-[#141413]'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onTriggerUpload}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <ImagePlus className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>사진 추가</span>
            </button>

            <button
              type="button"
              disabled={isExportingPng}
              onClick={onExportPng}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-[#141413] transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <ImageDown className="h-3.5 w-3.5 text-[#2563EB]" aria-hidden="true" />
              <span>{isExportingPng ? 'PNG 생성 중' : 'PNG 저장'}</span>
            </button>

            <button
              type="button"
              onClick={onOpenSettings}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-3 text-xs font-medium text-zinc-700 transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 md:hidden focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <FileSliders className="h-3.5 w-3.5" aria-hidden="true" />
              <span>PDF 설정</span>
            </button>

            {confirmClear ? (
              <button
                type="button"
                onClick={() => {
                  setConfirmClear(false);
                  onClearAll();
                }}
                className="inline-flex h-9 items-center rounded-lg bg-[#E11D48] px-3 text-xs font-medium text-white transition-colors hover:bg-[#BE123C] whitespace-nowrap shrink-0"
              >
                정말 비울까요?
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmClear(true)}
                className="inline-flex h-9 items-center rounded-lg px-2.5 text-xs font-medium text-zinc-500 transition-colors hover:bg-zinc-200/60 hover:text-[#141413] whitespace-nowrap shrink-0"
              >
                모두 비우기
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Central Stage: Previous Button + Archival Page + Next Button */}
      <div className="mx-auto flex w-full max-w-[1360px] flex-1 items-center justify-center gap-3 px-3 py-6 sm:gap-5 sm:px-6 lg:gap-8 lg:px-8">
        {/* Desktop Left Previous Button */}
        <button
          type="button"
          onClick={goPrev}
          disabled={isFirstPage}
          aria-label="이전 쪽"
          className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#141413] shadow-xs transition-all hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ChevronLeft className="h-5 w-5" aria-hidden="true" />
        </button>

        {/* Single-page Monograph Sheet */}
        <div className="flex w-full max-w-[980px] flex-col items-center">
          {/* Page-specific utility bar */}
          <div className="mb-2.5 flex w-full items-center justify-between px-1 text-xs text-zinc-500">
            <span className="truncate max-w-[240px] sm:max-w-sm">
              {isCoverPage
                ? '첫 쪽 · 앨범 표지 (클릭하여 직접 입력)'
                : isEndingPage
                  ? '마지막 쪽 · 마무리 문구 (클릭하여 직접 입력)'
                  : currentPhoto?.fileName}
            </span>

            {currentPhoto ? (
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={toggleFitMode}
                  title={
                    currentPhoto.fitMode === 'contain'
                      ? '프레임에 꽉 채우기로 전환'
                      : '원본 비율 전체 보기로 전환'
                  }
                  className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-[#141413] whitespace-nowrap shrink-0"
                >
                  {currentPhoto.fitMode === 'contain' ? (
                    <>
                      <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>여백 맞춤</span>
                    </>
                  ) : (
                    <>
                      <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>꽉 채우기</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={photoIndex === 0}
                  onClick={() => onMovePhoto(photoIndex, -1)}
                  title="이 사진을 앞 페이지로 이동"
                  aria-label="앞 페이지로 이동"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <MoveLeft className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  disabled={photoIndex === photos.length - 1}
                  onClick={() => onMovePhoto(photoIndex, 1)}
                  title="이 사진을 뒤 페이지로 이동"
                  aria-label="뒤 페이지로 이동"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 transition-colors hover:bg-zinc-200/70 hover:text-[#141413] disabled:cursor-not-allowed disabled:opacity-30"
                >
                  <MoveRight className="h-3.5 w-3.5" aria-hidden="true" />
                </button>

                <button
                  type="button"
                  onClick={() => onDeletePhoto(currentPhoto.id)}
                  title="현재 페이지 사진 삭제"
                  aria-label="현재 사진 삭제"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-500 transition-colors hover:bg-rose-50 hover:text-[#E11D48]"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </div>
            ) : (
              <div className="h-8" />
            )}
          </div>

          {/* Animated Page Sheet */}
          <div className="w-full">
            <AnimatePresence mode="wait" initial={false}>
              <motion.article
                key={activeKey}
                initial={{ opacity: 0, x: direction * 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: direction * -20 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                style={{
                  backgroundColor: theme.paperBg,
                  borderColor: theme.paperBorder,
                  color: theme.titleColor,
                }}
                className={`mx-auto w-full rounded-xl border shadow-[0_14px_40px_-14px_rgba(0,0,0,0.08)] transition-colors duration-200 ${
                  isLandscape
                    ? 'p-5 sm:p-8 lg:p-10'
                    : 'max-w-[580px] p-5 sm:p-8'
                }`}
              >
                {isCoverPage ? (
                  /* First Page: Cover Sheet with large editable Title, Subtitle, Name, Date */
                  <div
                    style={{ borderColor: theme.innerBorder }}
                    className={`flex flex-col items-center justify-between rounded-lg border px-6 py-10 text-center sm:px-12 sm:py-14 ${
                      isLandscape ? 'min-h-[460px] lg:min-h-[520px]' : 'min-h-[540px]'
                    }`}
                  >
                    <p
                      style={{ color: theme.mutedColor }}
                      className="text-xs font-medium tracking-widest tabular-nums"
                    >
                      PHOTO ALBUM · 총 {photos.length}장의 사진
                    </p>

                    <div className="my-auto flex w-full max-w-2xl flex-col items-center gap-5 py-6">
                      <div className="w-full">
                        <label htmlFor="cover-title-input" className="sr-only">
                          앨범 표지 제목
                        </label>
                        <input
                          id="cover-title-input"
                          type="text"
                          value={settings.albumTitle}
                          onChange={(e) =>
                            onChangeSettings({ albumTitle: e.target.value })
                          }
                          placeholder="앨범 제목을 입력하세요"
                          style={{
                            color: theme.titleColor,
                            fontFamily: font.cssFamily,
                            fontWeight: font.titleWeight,
                          }}
                          className={`w-full rounded-lg border border-transparent bg-transparent px-3 py-2 text-center leading-tight tracking-tight transition-colors focus:border-[#2563EB] focus:outline-none ${
                            isHandwriting
                              ? 'text-4xl sm:text-5xl lg:text-[3.35rem]'
                              : 'text-3xl sm:text-4xl lg:text-[2.75rem]'
                          } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                        />
                      </div>

                      <div className="w-full">
                        <label htmlFor="cover-subtitle-input" className="sr-only">
                          앨범 표지 부제
                        </label>
                        <textarea
                          id="cover-subtitle-input"
                          rows={2}
                          value={settings.albumSubtitle}
                          onChange={(e) =>
                            onChangeSettings({ albumSubtitle: e.target.value })
                          }
                          placeholder="부제를 입력하세요 (예: 우리가 함께 걸었던 가을의 기록)"
                          style={{
                            color: theme.bodyColor,
                            fontFamily: font.cssFamily,
                            fontWeight: font.bodyWeight,
                          }}
                          className={`w-full resize-none rounded-lg border border-transparent bg-transparent px-3 py-1.5 text-center leading-relaxed transition-colors focus:border-[#2563EB] focus:outline-none ${
                            isHandwriting ? 'text-xl sm:text-2xl' : 'text-base sm:text-xl'
                          } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                        />
                      </div>

                      <div
                        style={{ backgroundColor: theme.dividerColor }}
                        className="my-2 h-px w-16"
                        aria-hidden="true"
                      />

                      <div className="flex w-full max-w-md flex-col items-center gap-2.5">
                        <label htmlFor="cover-author-input" className="sr-only">
                          만든 사람 이름
                        </label>
                        <input
                          id="cover-author-input"
                          type="text"
                          value={settings.authorName}
                          onChange={(e) =>
                            onChangeSettings({ authorName: e.target.value })
                          }
                          placeholder="이름을 입력하세요"
                          style={{
                            color: theme.titleColor,
                            fontFamily: font.cssFamily,
                            fontWeight: font.titleWeight,
                          }}
                          className={`w-full rounded-lg border border-transparent bg-transparent px-3 py-1.5 text-center transition-colors focus:border-[#2563EB] focus:outline-none ${
                            isHandwriting ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                          } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                        />

                        <label htmlFor="cover-date-input" className="sr-only">
                          날짜
                        </label>
                        <input
                          id="cover-date-input"
                          type="text"
                          value={settings.albumDate}
                          onChange={(e) =>
                            onChangeSettings({ albumDate: e.target.value })
                          }
                          placeholder="날짜를 입력하세요 (예: 2026.11.26)"
                          style={{
                            color: theme.bodyColor,
                            fontFamily: font.cssFamily,
                            fontWeight: font.bodyWeight,
                          }}
                          className={`w-full rounded-lg border border-transparent bg-transparent px-3 py-1 text-center font-medium tabular-nums transition-colors focus:border-[#2563EB] focus:outline-none ${
                            isHandwriting ? 'text-xl sm:text-2xl' : 'text-base sm:text-lg'
                          } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                        />
                      </div>
                    </div>

                    <p style={{ color: theme.mutedColor }} className="text-xs">
                      제목, 부제, 이름, 날짜를 눌러 바로 수정할 수 있습니다
                    </p>
                  </div>
                ) : isEndingPage ? (
                  /* Last Page: Ending / Epilogue Message Sheet */
                  <div
                    style={{ borderColor: theme.innerBorder }}
                    className={`flex flex-col items-center justify-between rounded-lg border px-6 py-10 text-center sm:px-12 sm:py-14 ${
                      isLandscape ? 'min-h-[460px] lg:min-h-[520px]' : 'min-h-[540px]'
                    }`}
                  >
                    <p
                      style={{ color: theme.mutedColor }}
                      className="text-xs font-medium tracking-widest"
                    >
                      마무리
                    </p>

                    <div className="my-auto w-full max-w-xl py-6">
                      <label htmlFor="ending-message-input" className="sr-only">
                        앨범 마무리 문구
                      </label>
                      <textarea
                        id="ending-message-input"
                        rows={5}
                        value={settings.endingMessage}
                        onChange={(e) =>
                          onChangeSettings({ endingMessage: e.target.value })
                        }
                        placeholder="앨범의 마지막을 장식할 마무리 문구를 적어보세요..."
                        style={{
                          color: theme.titleColor,
                          fontFamily: font.cssFamily,
                          fontWeight: font.titleWeight,
                        }}
                        className={`w-full resize-none rounded-lg border border-transparent bg-transparent px-4 py-3 text-center leading-relaxed transition-colors focus:border-[#2563EB] focus:outline-none ${
                          isHandwriting
                            ? 'text-2xl sm:text-3xl lg:text-[2.15rem]'
                            : 'text-xl sm:text-2xl lg:text-[1.75rem]'
                        } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                      />
                    </div>

                    <p
                      style={{ color: theme.mutedColor }}
                      className="text-xs tabular-nums"
                    >
                      {[
                        settings.albumTitle.trim(),
                        settings.authorName.trim(),
                        settings.albumDate.trim(),
                      ]
                        .filter(Boolean)
                        .join(' · ') || '마지막 페이지'}
                    </p>
                  </div>
                ) : currentPhoto && isLandscape ? (
                  /* Landscape Photo Spread: Photo left, Title & Description right */
                  <div className="grid grid-cols-1 gap-6 lg:grid-cols-12 lg:gap-9 lg:items-stretch">
                    <div className="lg:col-span-7">
                      <div
                        style={{
                          backgroundColor: theme.matBg,
                          borderColor: theme.innerBorder,
                        }}
                        className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border"
                      >
                        {!failedImages[currentPhoto.id] ? (
                          <img
                            src={currentPhoto.imageUrl}
                            alt={currentPhoto.title || `사진 ${photoIndex + 1}`}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [currentPhoto.id]: true }))
                            }
                            className={`h-full w-full ${
                              currentPhoto.fitMode === 'cover'
                                ? 'object-cover'
                                : 'object-contain p-2 sm:p-3'
                            }`}
                          />
                        ) : (
                          <div
                            style={{ color: theme.mutedColor }}
                            className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-sm"
                          >
                            <span>이미지를 표시할 수 없습니다</span>
                            <span className="mt-1 text-xs opacity-75">
                              {currentPhoto.fileName}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-col justify-between lg:col-span-5">
                      <div>
                        <div
                          style={{
                            borderColor: theme.innerBorder,
                            color: theme.mutedColor,
                          }}
                          className="flex items-center justify-between border-b pb-3 text-xs font-medium tabular-nums"
                        >
                          <span>
                            {String(photoIndex + 1).padStart(2, '0')} /{' '}
                            {String(photos.length).padStart(2, '0')}
                          </span>
                          <span>제목과 설명 입력</span>
                        </div>

                        <div className="mt-6 space-y-4">
                          <div>
                            <label
                              htmlFor={`title-${currentPhoto.id}`}
                              className="sr-only"
                            >
                              사진 제목
                            </label>
                            <input
                              id={`title-${currentPhoto.id}`}
                              type="text"
                              value={currentPhoto.title}
                              onChange={(e) =>
                                onUpdatePhoto(currentPhoto.id, { title: e.target.value })
                              }
                              placeholder="사진 제목을 입력하세요"
                              style={{
                                color: theme.titleColor,
                                fontFamily: font.cssFamily,
                                fontWeight: font.titleWeight,
                              }}
                              className={`w-full rounded-md border border-transparent bg-transparent px-1.5 py-1 leading-snug transition-colors focus:border-[#2563EB] focus:outline-none ${
                                isHandwriting ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                              } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                            />
                          </div>

                          <div>
                            <label
                              htmlFor={`desc-${currentPhoto.id}`}
                              className="sr-only"
                            >
                              사진 설명
                            </label>
                            <textarea
                              id={`desc-${currentPhoto.id}`}
                              rows={6}
                              value={currentPhoto.description}
                              onChange={(e) =>
                                onUpdatePhoto(currentPhoto.id, {
                                  description: e.target.value,
                                })
                              }
                              placeholder="이 사진에 담긴 순간, 날짜, 장소, 혹은 기억하고 싶은 이야기를 자유롭게 적어보세요..."
                              style={{
                                color: theme.bodyColor,
                                fontFamily: font.cssFamily,
                                fontWeight: font.bodyWeight,
                              }}
                              className={`w-full resize-none rounded-md border border-transparent bg-transparent px-1.5 py-1.5 leading-relaxed transition-colors focus:border-[#2563EB] focus:outline-none ${
                                isHandwriting ? 'text-lg' : 'text-[15px]'
                              } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        style={{
                          borderColor: theme.innerBorder,
                          color: theme.mutedColor,
                        }}
                        className="mt-6 flex items-center justify-between border-t pt-3 text-xs"
                      >
                        <span className="truncate">
                          {settings.albumTitle.trim() || '나의 포토 앨범'}
                        </span>
                        <span>클릭하여 바로 수정</span>
                      </div>
                    </div>
                  </div>
                ) : currentPhoto ? (
                  /* Portrait Photo Sheet: Photo top, Title & Description bottom */
                  <div className="flex flex-col gap-6">
                    <div
                      style={{
                        backgroundColor: theme.matBg,
                        borderColor: theme.innerBorder,
                      }}
                      className="relative flex aspect-[4/3] w-full items-center justify-center overflow-hidden rounded-lg border"
                    >
                      {!failedImages[currentPhoto.id] ? (
                        <img
                          src={currentPhoto.imageUrl}
                          alt={currentPhoto.title || `사진 ${photoIndex + 1}`}
                          referrerPolicy="no-referrer"
                          onError={() =>
                            setFailedImages((prev) => ({ ...prev, [currentPhoto.id]: true }))
                          }
                          className={`h-full w-full ${
                            currentPhoto.fitMode === 'cover'
                              ? 'object-cover'
                              : 'object-contain p-2 sm:p-3'
                          }`}
                        />
                      ) : (
                        <div
                          style={{ color: theme.mutedColor }}
                          className="flex h-full w-full flex-col items-center justify-center p-6 text-center text-sm"
                        >
                          <span>이미지를 표시할 수 없습니다</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <div
                        style={{ color: theme.mutedColor }}
                        className="flex items-center justify-between text-xs font-medium tabular-nums"
                      >
                        <span>
                          {String(photoIndex + 1).padStart(2, '0')} /{' '}
                          {String(photos.length).padStart(2, '0')}
                        </span>
                        <span className="truncate max-w-[200px]">
                          {settings.albumTitle.trim() || '나의 포토 앨범'}
                        </span>
                      </div>

                      <input
                        aria-label="사진 제목"
                        type="text"
                        value={currentPhoto.title}
                        onChange={(e) =>
                          onUpdatePhoto(currentPhoto.id, { title: e.target.value })
                        }
                        placeholder="사진 제목을 입력하세요"
                        style={{
                          color: theme.titleColor,
                          fontFamily: font.cssFamily,
                          fontWeight: font.titleWeight,
                        }}
                        className={`w-full rounded-md border border-transparent bg-transparent px-1.5 py-1 leading-snug transition-colors focus:border-[#2563EB] focus:outline-none ${
                          isHandwriting ? 'text-2xl sm:text-3xl' : 'text-xl sm:text-2xl'
                        } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                      />

                      <textarea
                        aria-label="사진 설명"
                        rows={4}
                        value={currentPhoto.description}
                        onChange={(e) =>
                          onUpdatePhoto(currentPhoto.id, { description: e.target.value })
                        }
                        placeholder="이 사진에 대한 설명이나 기록을 적어보세요..."
                        style={{
                          color: theme.bodyColor,
                          fontFamily: font.cssFamily,
                          fontWeight: font.bodyWeight,
                        }}
                        className={`w-full resize-none rounded-md border border-transparent bg-transparent px-1.5 py-1.5 leading-relaxed transition-colors focus:border-[#2563EB] focus:outline-none ${
                          isHandwriting ? 'text-lg' : 'text-[15px]'
                        } ${theme.placeholderClass} ${theme.inputHoverClass} ${theme.inputFocusBgClass}`}
                      />
                    </div>
                  </div>
                ) : null}
              </motion.article>
            </AnimatePresence>
          </div>

          {/* Explicit Previous / Next Footer Controls */}
          <div className="mt-5 flex w-full items-center justify-between gap-4">
            <button
              type="button"
              onClick={goPrev}
              disabled={isFirstPage}
              className="inline-flex h-11 min-w-[104px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              <span>이전</span>
            </button>

            <div className="text-center text-sm font-medium text-zinc-600 tabular-nums">
              {formattedCurrent} <span className="text-zinc-400">/</span> {formattedTotal}
            </div>

            <button
              type="button"
              onClick={goNext}
              disabled={isLastPage}
              className="inline-flex h-11 min-w-[104px] items-center justify-center gap-1.5 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              <span>다음</span>
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Desktop Right Next Button */}
        <button
          type="button"
          onClick={goNext}
          disabled={isLastPage}
          aria-label="다음 쪽"
          className="hidden sm:inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-zinc-200 bg-white text-[#141413] shadow-xs transition-all hover:border-zinc-300 hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-30 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ChevronRight className="h-5 w-5" aria-hidden="true" />
        </button>
      </div>

      {/* Bottom Thumbnail Filmstrip: Cover + Photos + Ending + Add */}
      <section aria-label="페이지 목록" className="mx-auto w-full max-w-[1160px] px-4 sm:px-6 lg:px-8">
        <div className="no-scrollbar flex items-center gap-2.5 overflow-x-auto rounded-xl border border-zinc-200/80 bg-white p-2.5">
          {/* Cover Thumbnail */}
          <button
            type="button"
            onClick={() => jumpTo(0)}
            aria-label="첫 쪽: 앨범 표지"
            aria-current={isCoverPage ? 'page' : undefined}
            className={`relative flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 bg-zinc-50 px-1.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
              isCoverPage
                ? 'border-[#2563EB] text-[#2563EB] shadow-xs'
                : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
            }`}
          >
            <BookOpen className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-semibold">표지</span>
          </button>

          {/* Photo Thumbnails */}
          {photos.map((photo, idx) => {
            const pageIdx = idx + 1;
            const isActive = pageIdx === safeIndex;
            return (
              <button
                key={photo.id}
                type="button"
                onClick={() => jumpTo(pageIdx)}
                aria-label={`${idx + 1}번째 사진: ${photo.title || '제목 없음'}`}
                aria-current={isActive ? 'page' : undefined}
                className={`group relative flex h-16 w-20 shrink-0 flex-col overflow-hidden rounded-lg border-2 transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
                  isActive
                    ? 'border-[#2563EB] shadow-xs'
                    : 'border-transparent opacity-70 hover:opacity-100'
                }`}
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title || `사진 ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover"
                />
                <span
                  className={`absolute bottom-1 right-1 rounded px-1 text-[10px] font-semibold tabular-nums ${
                    isActive
                      ? 'bg-[#2563EB] text-white'
                      : 'bg-black/60 text-white'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </span>
              </button>
            );
          })}

          {/* Ending Thumbnail */}
          <button
            type="button"
            onClick={() => jumpTo(totalPages - 1)}
            aria-label="마지막 쪽: 마무리 문구"
            aria-current={isEndingPage ? 'page' : undefined}
            className={`relative flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border-2 bg-zinc-50 px-1.5 text-center transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB] ${
              isEndingPage
                ? 'border-[#2563EB] text-[#2563EB] shadow-xs'
                : 'border-zinc-200 text-zinc-600 hover:border-zinc-300'
            }`}
          >
            <Feather className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-semibold">마무리</span>
          </button>

          <button
            type="button"
            onClick={onTriggerUpload}
            aria-label="사진 더 추가하기"
            className="flex h-16 w-20 shrink-0 flex-col items-center justify-center gap-1 rounded-lg border border-dashed border-zinc-300 bg-zinc-50 text-zinc-500 transition-colors hover:border-[#2563EB] hover:text-[#2563EB]"
          >
            <ImagePlus className="h-4 w-4" aria-hidden="true" />
            <span className="text-[11px] font-medium">추가</span>
          </button>
        </div>
      </section>
    </main>
  );
}
