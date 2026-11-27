import { BookOpen, Feather, ImagePlus, MoveLeft, MoveRight, Trash2 } from 'lucide-react';
import { getAlbumFont } from '../utils/albumFont';
import { getAlbumTheme } from '../utils/albumTheme';
import type { AlbumPhoto, AlbumSettings } from '../types/album';

interface OverviewGridProps {
  photos: AlbumPhoto[];
  settings: AlbumSettings;
  currentIndex: number;
  onSelectPage: (pageIndex: number) => void;
  onUpdatePhoto: (id: string, patch: Partial<AlbumPhoto>) => void;
  onMovePhoto: (photoIndex: number, direction: -1 | 1) => void;
  onDeletePhoto: (id: string) => void;
  onTriggerUpload: () => void;
}

export function OverviewGrid({
  photos,
  settings,
  currentIndex,
  onSelectPage,
  onUpdatePhoto,
  onMovePhoto,
  onDeletePhoto,
  onTriggerUpload,
}: OverviewGridProps) {
  const totalPages = photos.length + 2;
  const theme = getAlbumTheme(settings.theme);
  const font = getAlbumFont(settings.font);

  return (
    <main className="mx-auto w-full max-w-[1280px] flex-1 px-4 py-8 sm:px-6 lg:px-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4 border-b border-zinc-200 pb-5">
        <div>
          <p className="text-xs font-medium text-zinc-500 tabular-nums">
            표지 · 사진 {photos.length}장 · 마무리 (총 {totalPages}쪽)
          </p>
          <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-[#141413]">
            앨범 전체 목록 및 순서 정리
          </h1>
        </div>

        <button
          type="button"
          onClick={onTriggerUpload}
          className="inline-flex h-10 items-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2 text-sm font-medium text-[#141413] transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
        >
          <ImagePlus className="h-4 w-4 text-[#2563EB]" aria-hidden="true" />
          <span>사진 더 올리기</span>
        </button>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Cover Card (Page 0) */}
        <article
          className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-white transition-shadow ${
            currentIndex === 0
              ? 'border-[#2563EB] shadow-sm'
              : 'border-zinc-200 hover:shadow-sm'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectPage(0)}
            style={{ backgroundColor: theme.paperBg, color: theme.titleColor }}
            className="flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB]"
          >
            <BookOpen style={{ color: theme.mutedColor }} className="mb-3 h-6 w-6" aria-hidden="true" />
            <h2
              style={{
                color: theme.titleColor,
                fontFamily: font.cssFamily,
                fontWeight: font.titleWeight,
              }}
              className="text-xl line-clamp-2"
            >
              {settings.albumTitle.trim() || '제목 없음'}
            </h2>
            {settings.albumSubtitle.trim() && (
              <p
                style={{
                  color: theme.bodyColor,
                  fontFamily: font.cssFamily,
                  fontWeight: font.bodyWeight,
                }}
                className="mt-1.5 text-xs line-clamp-2"
              >
                {settings.albumSubtitle.trim()}
              </p>
            )}
            {(settings.authorName.trim() || settings.albumDate.trim()) && (
              <p
                style={{
                  color: theme.mutedColor,
                  fontFamily: font.cssFamily,
                }}
                className="mt-3 text-xs font-medium tabular-nums"
              >
                {[settings.authorName.trim(), settings.albumDate.trim()]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            )}
          </button>

          <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-3 text-xs">
            <span className="font-medium text-zinc-500">첫 쪽 · 표지</span>
            <button
              type="button"
              onClick={() => onSelectPage(0)}
              className="font-medium text-[#2563EB] hover:underline"
            >
              표지 편집하기
            </button>
          </div>
        </article>

        {/* Photo Cards (Pages 1..N) */}
        {photos.map((photo, idx) => {
          const pageIdx = idx + 1;
          const isCurrent = pageIdx === currentIndex;
          return (
            <article
              key={photo.id}
              className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-white transition-shadow ${
                isCurrent
                  ? 'border-[#2563EB] shadow-sm'
                  : 'border-zinc-200 hover:shadow-sm'
              }`}
            >
              <button
                type="button"
                onClick={() => onSelectPage(pageIdx)}
                className="group relative aspect-[4/3] w-full overflow-hidden bg-[#F7F7F5] text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB]"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.title || `사진 ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
                />
              </button>

              <div className="flex flex-1 flex-col justify-between p-4">
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs text-zinc-400 tabular-nums">
                    <span>사진 {String(idx + 1).padStart(2, '0')}</span>
                    <button
                      type="button"
                      onClick={() => onSelectPage(pageIdx)}
                      className="font-medium text-[#2563EB] hover:underline"
                    >
                      한 쪽씩 보기
                    </button>
                  </div>

                  <input
                    aria-label={`${idx + 1}번째 사진 제목`}
                    type="text"
                    value={photo.title}
                    onChange={(e) =>
                      onUpdatePhoto(photo.id, { title: e.target.value })
                    }
                    placeholder="사진 제목 입력"
                    style={{
                      fontFamily: font.cssFamily,
                      fontWeight: font.titleWeight,
                    }}
                    className="w-full rounded border border-transparent px-1 py-0.5 text-base text-[#141413] placeholder:text-zinc-300 hover:border-zinc-200 focus:border-[#2563EB] focus:outline-none"
                  />

                  <textarea
                    aria-label={`${idx + 1}번째 사진 설명`}
                    rows={2}
                    value={photo.description}
                    onChange={(e) =>
                      onUpdatePhoto(photo.id, { description: e.target.value })
                    }
                    placeholder="사진 설명 입력..."
                    style={{
                      fontFamily: font.cssFamily,
                      fontWeight: font.bodyWeight,
                    }}
                    className="w-full resize-none rounded border border-transparent px-1 py-0.5 text-sm text-zinc-600 placeholder:text-zinc-300 hover:border-zinc-200 focus:border-[#2563EB] focus:outline-none"
                  />
                </div>

                <div className="mt-4 flex items-center justify-between border-t border-zinc-100 pt-3">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => onMovePhoto(idx, -1)}
                      aria-label="앞으로 이동"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <MoveLeft className="h-4 w-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === photos.length - 1}
                      onClick={() => onMovePhoto(idx, 1)}
                      aria-label="뒤로 이동"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-md text-zinc-600 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:opacity-30"
                    >
                      <MoveRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onDeletePhoto(photo.id)}
                    aria-label="사진 삭제"
                    className="inline-flex h-8 items-center gap-1 rounded-md px-2 text-xs font-medium text-zinc-500 hover:bg-rose-50 hover:text-[#E11D48]"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>삭제</span>
                  </button>
                </div>
              </div>
            </article>
          );
        })}

        {/* Ending Card (Last Page) */}
        <article
          className={`flex flex-col justify-between overflow-hidden rounded-xl border bg-white transition-shadow ${
            currentIndex === totalPages - 1
              ? 'border-[#2563EB] shadow-sm'
              : 'border-zinc-200 hover:shadow-sm'
          }`}
        >
          <button
            type="button"
            onClick={() => onSelectPage(totalPages - 1)}
            style={{ backgroundColor: theme.paperBg, color: theme.titleColor }}
            className="flex aspect-[4/3] w-full flex-col items-center justify-center p-6 text-center transition-opacity hover:opacity-90 focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB]"
          >
            <Feather style={{ color: theme.mutedColor }} className="mb-3 h-6 w-6" aria-hidden="true" />
            <p
              style={{
                color: theme.titleColor,
                fontFamily: font.cssFamily,
                fontWeight: font.titleWeight,
              }}
              className="text-base leading-relaxed line-clamp-3"
            >
              {settings.endingMessage.trim() || '마무리 문구를 입력하세요'}
            </p>
          </button>

          <div className="flex items-center justify-between border-t border-zinc-100 px-4 py-3 text-xs">
            <span className="font-medium text-zinc-500">마지막 쪽 · 마무리</span>
            <button
              type="button"
              onClick={() => onSelectPage(totalPages - 1)}
              className="font-medium text-[#2563EB] hover:underline"
            >
              마무리 편집하기
            </button>
          </div>
        </article>
      </div>
    </main>
  );
}
