import { useEffect } from 'react';
import { X, Download, ImageDown } from 'lucide-react';
import { ALBUM_FONT_LIST } from '../utils/albumFont';
import { ALBUM_THEME_LIST } from '../utils/albumTheme';
import type { AlbumSettings, PdfOrientation } from '../types/album';

interface PdfSettingsModalProps {
  isOpen: boolean;
  settings: AlbumSettings;
  hasPhotos: boolean;
  isExporting: boolean;
  isExportingPng: boolean;
  onClose: () => void;
  onChangeSettings: (patch: Partial<AlbumSettings>) => void;
  onExportPdf: () => void;
  onExportPng: () => void;
}

export function PdfSettingsModal({
  isOpen,
  settings,
  hasPhotos,
  isExporting,
  isExportingPng,
  onClose,
  onChangeSettings,
  onExportPdf,
  onExportPng,
}: PdfSettingsModalProps) {
  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const setOrientation = (orientation: PdfOrientation) => {
    onChangeSettings({ orientation });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdf-settings-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4 backdrop-blur-xs"
      onClick={onClose}
    >
      <div
        className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-xl border border-zinc-200 bg-white p-6 shadow-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-100 pb-4">
          <h2
            id="pdf-settings-title"
            className="font-serif text-lg font-bold text-[#141413]"
          >
            앨범 및 PDF 저장 설정
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="설정 창 닫기"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-[#141413]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-5 space-y-4">
          <div>
            <label
              htmlFor="album-title-input"
              className="block text-sm font-medium text-[#141413]"
            >
              표지 제목
            </label>
            <input
              id="album-title-input"
              type="text"
              value={settings.albumTitle}
              onChange={(e) => onChangeSettings({ albumTitle: e.target.value })}
              placeholder="예: 가을 제주 여행기"
              className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="album-subtitle-input"
              className="block text-sm font-medium text-[#141413]"
            >
              표지 부제
            </label>
            <input
              id="album-subtitle-input"
              type="text"
              value={settings.albumSubtitle}
              onChange={(e) => onChangeSettings({ albumSubtitle: e.target.value })}
              placeholder="표지에 들어갈 짧은 소개 문구"
              className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="album-author-input"
                className="block text-sm font-medium text-[#141413]"
              >
                이름
              </label>
              <input
                id="album-author-input"
                type="text"
                value={settings.authorName}
                onChange={(e) => onChangeSettings({ authorName: e.target.value })}
                placeholder="예: 김서연"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="album-date-input"
                className="block text-sm font-medium text-[#141413]"
              >
                날짜
              </label>
              <input
                id="album-date-input"
                type="text"
                value={settings.albumDate}
                onChange={(e) => onChangeSettings({ albumDate: e.target.value })}
                placeholder="예: 2026.11.26"
                className="mt-1.5 h-10 w-full rounded-lg border border-zinc-200 px-3 text-sm text-[#141413] focus:border-[#2563EB] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="album-ending-input"
              className="block text-sm font-medium text-[#141413]"
            >
              마지막 쪽 마무리 문구
            </label>
            <textarea
              id="album-ending-input"
              rows={2}
              value={settings.endingMessage}
              onChange={(e) => onChangeSettings({ endingMessage: e.target.value })}
              placeholder="마지막 페이지에 들어갈 인사말이나 소감을 입력하세요"
              className="mt-1.5 w-full resize-none rounded-lg border border-zinc-200 px-3 py-2 text-sm text-[#141413] focus:border-[#2563EB] focus:outline-none"
            />
          </div>

          <div>
            <span className="block text-sm font-medium text-[#141413]">
              PDF 용지 방향
            </span>
            <div className="mt-2 grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setOrientation('landscape')}
                className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                  settings.orientation === 'landscape'
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <span className="text-sm font-semibold text-[#141413]">
                  가로형 A4
                </span>
                <span className="mt-0.5 text-xs text-zinc-500">
                  사진 좌측 · 제목/설명 우측
                </span>
              </button>

              <button
                type="button"
                onClick={() => setOrientation('portrait')}
                className={`flex flex-col items-start rounded-lg border p-3 text-left transition-colors ${
                  settings.orientation === 'portrait'
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                <span className="text-sm font-semibold text-[#141413]">
                  세로형 A4
                </span>
                <span className="mt-0.5 text-xs text-zinc-500">
                  사진 상단 · 제목/설명 하단
                </span>
              </button>
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-[#141413]">
              앨범 색 분위기
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {ALBUM_THEME_LIST.map((item) => {
                const isSelected = (settings.theme ?? 'white') === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeSettings({ theme: item.id })}
                    className={`flex items-center gap-2 rounded-lg border px-3 py-2.5 text-left text-xs font-medium transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#141413]'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 rounded-full border border-black/20"
                      style={{ backgroundColor: item.swatchColor }}
                    />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <span className="block text-sm font-medium text-[#141413]">
              앨범 글꼴
            </span>
            <div className="mt-2 grid grid-cols-3 gap-2.5">
              {ALBUM_FONT_LIST.map((item) => {
                const isSelected = (settings.font ?? 'serif') === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => onChangeSettings({ font: item.id })}
                    style={{ fontFamily: item.cssFamily }}
                    className={`rounded-lg border px-3 py-2.5 text-center text-sm font-medium transition-colors ${
                      isSelected
                        ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#141413]'
                        : 'border-zinc-200 text-zinc-700 hover:bg-zinc-50'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 p-3">
              <div>
                <span className="block text-sm font-medium text-[#141413]">
                  PDF 첫 페이지에 표지 포함
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.includeCover}
                onChange={(e) => onChangeSettings({ includeCover: e.target.checked })}
                className="h-4 w-4 accent-[#2563EB]"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-lg border border-zinc-200 p-3">
              <div>
                <span className="block text-sm font-medium text-[#141413]">
                  PDF 마지막 페이지에 마무리 문구 포함
                </span>
              </div>
              <input
                type="checkbox"
                checked={settings.includeEnding}
                onChange={(e) => onChangeSettings({ includeEnding: e.target.checked })}
                className="h-4 w-4 accent-[#2563EB]"
              />
            </label>
          </div>
        </div>

        <div className="mt-6 flex flex-wrap items-center justify-end gap-2.5 border-t border-zinc-100 pt-4">
          <button
            type="button"
            onClick={onClose}
            className="h-10 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
          >
            닫기
          </button>

          <button
            type="button"
            disabled={!hasPhotos || isExportingPng}
            onClick={() => {
              onClose();
              onExportPng();
            }}
            className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 text-sm font-medium text-[#141413] transition-colors hover:bg-zinc-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <ImageDown className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
            <span>현재 쪽 PNG 저장</span>
          </button>

          <button
            type="button"
            disabled={!hasPhotos || isExporting}
            onClick={() => {
              onClose();
              onExportPdf();
            }}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#2563EB] px-4 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            <span>이 설정으로 PDF 저장</span>
          </button>
        </div>
      </div>
    </div>
  );
}
