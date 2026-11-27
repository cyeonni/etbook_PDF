import { useState, type DragEvent } from 'react';
import { ImagePlus, BookOpen, ArrowRight } from 'lucide-react';

interface EmptyUploaderProps {
  onFilesSelected: (files: FileList | File[]) => void;
  onTriggerUpload: () => void;
  onLoadSample: () => void;
}

export function EmptyUploader({
  onFilesSelected,
  onTriggerUpload,
  onLoadSample,
}: EmptyUploaderProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [previewFailed, setPreviewFailed] = useState(false);

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      onFilesSelected(e.dataTransfer.files);
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-[1280px] flex-1 items-center px-4 py-10 sm:px-6 lg:px-8 lg:py-16">
      <div className="grid w-full grid-cols-1 items-stretch gap-8 lg:grid-cols-12 lg:gap-12">
        {/* Left column: Typographic hero & dropzone */}
        <section className="flex flex-col justify-between gap-8 lg:col-span-6">
          <div className="space-y-5">
            <p className="text-xs font-medium tracking-wider text-zinc-500">
              단 한 장씩, 차분하게 엮는 개인 사진집
            </p>
            <h1 className="font-serif text-3xl font-bold leading-tight tracking-tight text-[#141413] text-balance sm:text-4xl lg:text-[2.75rem]">
              여러 장의 사진을 올려 한 쪽에 한 장씩 감상하는 앨범을 만드세요
            </h1>
            <p className="max-w-xl text-base leading-relaxed text-zinc-600">
              사진을 한꺼번에 올리면 각 페이지마다 한 장의 사진이 정갈하게 배치됩니다.
              페이지마다 제목과 설명을 직접 적어 넣고, 이전·다음 버튼으로 책장을 넘기듯 살펴본 뒤
              고화질 PDF 파일로 바로 저장할 수 있습니다.
            </p>
          </div>

          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`flex flex-col items-start justify-between gap-6 rounded-xl border border-dashed p-7 transition-colors ${
              isDragging
                ? 'border-[#2563EB] bg-[#2563EB]/5'
                : 'border-zinc-300 bg-white hover:border-zinc-400'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-center gap-2.5 text-[#141413]">
                <ImagePlus className="h-5 w-5 text-[#2563EB]" aria-hidden="true" />
                <span className="text-base font-semibold">
                  여기에 사진 여러 장을 끌어다 놓으세요
                </span>
              </div>
              <p className="text-sm text-zinc-500">
                JPG, PNG, WebP 이미지를 한 번에 여러 장 선택할 수 있습니다.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={onTriggerUpload}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#2563EB] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#1D4ED8] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <ImagePlus className="h-4 w-4" aria-hidden="true" />
                <span>사진 여러 장 선택하기</span>
              </button>

              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-[#141413] transition-colors hover:bg-zinc-50 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <BookOpen className="h-4 w-4 text-zinc-500" aria-hidden="true" />
                <span>샘플 사진으로 체험하기</span>
              </button>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-zinc-200 pt-5 text-xs text-zinc-500">
            <span>한 쪽에 한 장씩 자동 배치</span>
            <span aria-hidden="true">·</span>
            <span>사진별 제목 및 설명 기록</span>
            <span aria-hidden="true">·</span>
            <span>브라우저에서 즉시 A4 PDF 저장</span>
          </div>
        </section>

        {/* Right column: Live monograph spread preview */}
        <section className="flex items-stretch lg:col-span-6">
          <div className="flex w-full flex-col justify-between rounded-xl border border-zinc-200 bg-white p-6 sm:p-8 shadow-[0_12px_40px_-14px_rgba(0,0,0,0.08)]">
            <div className="flex items-center justify-between text-xs text-zinc-400">
              <span className="tabular-nums">01 / 04</span>
              <span>가로형 A4 미리보기</span>
            </div>

            <div className="my-6 grid grid-cols-1 gap-6 sm:grid-cols-12 sm:items-center">
              <div className="overflow-hidden rounded-lg border border-zinc-200 bg-zinc-100 sm:col-span-7 aspect-[4/3]">
                {!previewFailed ? (
                  <img
                    src="/src/assets/images/sample_sunlit_atelier_1795739453395.jpg"
                    alt="오후 햇살이 비추는 작업실 테이블과 열린 사진집"
                    referrerPolicy="no-referrer"
                    onError={() => setPreviewFailed(true)}
                    className="h-full w-full object-cover"
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-zinc-100 p-4 text-center text-xs text-zinc-500">
                    포토북 한 쪽 예시
                  </div>
                )}
              </div>

              <div className="space-y-3 sm:col-span-5">
                <p className="text-xs font-medium text-zinc-400">페이지 01</p>
                <h2 className="font-serif text-xl font-bold leading-snug text-[#141413]">
                  오후 네 시의 작업실 창가
                </h2>
                <p className="text-sm leading-relaxed text-zinc-600">
                  길게 드리워진 창틀 그림자가 원목 테이블 위를 천천히 건너갑니다.
                  펼쳐 둔 노트와 흙빛 도자기 화병에 머문 고요한 오후의 기록.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-zinc-100 pt-4 text-xs text-zinc-500">
              <span>계절의 여백</span>
              <button
                type="button"
                onClick={onLoadSample}
                className="inline-flex items-center gap-1 font-medium text-[#2563EB] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
              >
                <span>샘플 앨범 열어보기</span>
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
