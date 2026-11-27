import { Download, Loader2 } from 'lucide-react';
import type { WorkspaceView } from '../types/album';

interface HeaderProps {
  hasPhotos: boolean;
  activeView: WorkspaceView;
  isExporting: boolean;
  exportProgressText: string;
  onSelectView: (view: WorkspaceView) => void;
  onTriggerUpload: () => void;
  onOpenSettings: () => void;
  onExportPdf: () => void;
}

export function Header({
  hasPhotos,
  activeView,
  isExporting,
  exportProgressText,
  onSelectView,
  onTriggerUpload,
  onOpenSettings,
  onExportPdf,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-[1360px] items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        {/* Zone 1: Brand wordmark (single text element) */}
        <button
          type="button"
          onClick={() => onSelectView('single')}
          className="font-serif text-lg font-bold tracking-tight text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
        >
          아카이브 포토북
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav
          aria-label="주요 메뉴"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-600"
        >
          <button
            type="button"
            onClick={onTriggerUpload}
            className="py-1 transition-colors hover:text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            사진 올리기
          </button>
          <button
            type="button"
            onClick={() => onSelectView('single')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${
              activeView === 'single'
                ? 'border-[#141413] text-[#141413]'
                : 'border-transparent hover:text-[#141413]'
            }`}
          >
            한 쪽 보기
          </button>
          <button
            type="button"
            onClick={() => onSelectView('grid')}
            className={`py-1 transition-colors whitespace-nowrap shrink-0 border-b-2 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${
              activeView === 'grid'
                ? 'border-[#141413] text-[#141413]'
                : 'border-transparent hover:text-[#141413]'
            }`}
          >
            전체 목록
          </button>
          <button
            type="button"
            onClick={onOpenSettings}
            className="py-1 transition-colors hover:text-[#141413] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB]"
          >
            PDF 설정
          </button>
        </nav>

        {/* Zone 3: Single primary CTA */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            disabled={!hasPhotos || isExporting}
            onClick={onExportPdf}
            className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] disabled:cursor-not-allowed disabled:bg-zinc-200 disabled:text-zinc-500 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
          >
            {isExporting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>{exportProgressText || 'PDF 생성 중'}</span>
              </>
            ) : (
              <>
                <Download className="h-4 w-4" aria-hidden="true" />
                <span>PDF 저장</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
