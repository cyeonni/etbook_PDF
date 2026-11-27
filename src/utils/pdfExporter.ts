import { jsPDF } from 'jspdf';
import { getAlbumFont } from './albumFont';
import { getAlbumTheme, type AlbumThemeTokens } from './albumTheme';
import type { AlbumFont, AlbumPhoto, AlbumSettings } from '../types/album';

interface ExportProgress {
  current: number;
  total: number;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error(`이미지를 불러올 수 없습니다: ${src}`));
    img.src = src;
  });
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  maxLines?: number
): string[] {
  if (!text.trim()) return [];
  const paragraphs = text.split(/\r?\n/);
  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    if (paragraph === '') {
      lines.push('');
      continue;
    }

    let currentLine = '';
    const chars = Array.from(paragraph);

    for (let i = 0; i < chars.length; i++) {
      const char = chars[i];
      const testLine = currentLine + char;
      if (ctx.measureText(testLine).width > maxWidth && currentLine.length > 0) {
        lines.push(currentLine.trimEnd());
        currentLine = char === ' ' ? '' : char;
      } else {
        currentLine = testLine;
      }
    }

    if (currentLine.length > 0) {
      lines.push(currentLine.trimEnd());
    }
  }

  if (maxLines && lines.length > maxLines) {
    const trimmed = lines.slice(0, maxLines);
    const last = trimmed[maxLines - 1];
    trimmed[maxLines - 1] = last.length > 2 ? `${last.slice(0, -1)}…` : `${last}…`;
    return trimmed;
  }

  return lines;
}

function drawFramedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  x: number,
  y: number,
  boxW: number,
  boxH: number,
  fitMode: 'contain' | 'cover',
  theme: AlbumThemeTokens
) {
  const imgRatio = img.naturalWidth / img.naturalHeight;
  const boxRatio = boxW / boxH;

  ctx.save();
  ctx.fillStyle = theme.matBg;
  ctx.fillRect(x, y, boxW, boxH);

  ctx.beginPath();
  ctx.rect(x, y, boxW, boxH);
  ctx.clip();

  if (fitMode === 'cover') {
    let drawW = boxW;
    let drawH = boxH;
    let drawX = x;
    let drawY = y;

    if (imgRatio > boxRatio) {
      drawW = boxH * imgRatio;
      drawX = x - (drawW - boxW) / 2;
    } else {
      drawH = boxW / imgRatio;
      drawY = y - (drawH - boxH) / 2;
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  } else {
    let drawW = boxW;
    let drawH = boxH;
    let drawX = x;
    let drawY = y;

    if (imgRatio > boxRatio) {
      drawH = boxW / imgRatio;
      drawY = y + (boxH - drawH) / 2;
    } else {
      drawW = boxH * imgRatio;
      drawX = x + (boxW - drawW) / 2;
    }
    ctx.drawImage(img, drawX, drawY, drawW, drawH);
  }

  ctx.restore();

  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(x, y, boxW, boxH);
}

async function ensureAlbumFontsLoaded(fontId?: AlbumFont): Promise<void> {
  if (typeof document === 'undefined' || !document.fonts) return;
  const font = getAlbumFont(fontId);
  try {
    await Promise.all([
      document.fonts.load(`${font.titleWeight} 48px ${font.canvasFamily}`),
      document.fonts.load(`${font.bodyWeight} 28px ${font.canvasFamily}`),
      document.fonts.load('500 24px "Noto Sans KR"'),
    ]);
  } catch {
    // Ignore if font loading fails in offline environments
  }
  await document.fonts.ready;
}

function renderCoverCanvas(
  settings: AlbumSettings,
  photoCount: number
): HTMLCanvasElement {
  const theme = getAlbumTheme(settings.theme);
  const font = getAlbumFont(settings.font);
  const scale = font.scaleFactor;
  const isLandscape = settings.orientation === 'landscape';
  const width = isLandscape ? 2380 : 1684;
  const height = isLandscape ? 1684 : 2380;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, width, height);

  const margin = isLandscape ? 140 : 130;
  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  const centerX = width / 2;
  const centerY = height / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = theme.mutedColor;
  ctx.font = '500 28px "Noto Sans KR", sans-serif';
  ctx.fillText(`PHOTO ALBUM · 총 ${photoCount}장의 사진`, centerX, margin + 120);

  const titleSize = Math.round(96 * scale);
  const titleLineHeight = Math.round(128 * scale);
  ctx.fillStyle = theme.titleColor;
  ctx.font = `${font.titleWeight} ${titleSize}px ${font.canvasFamily}`;
  const titleText = settings.albumTitle.trim() || '나의 포토 앨범';
  const titleLines = wrapText(ctx, titleText, width - margin * 2.8, 2);
  const titleStartY = centerY - 90 - ((titleLines.length - 1) * titleLineHeight) / 2;
  titleLines.forEach((line, idx) => {
    ctx.fillText(line, centerX, titleStartY + idx * titleLineHeight);
  });

  let nextY = titleStartY + titleLines.length * titleLineHeight + 28;
  if (settings.albumSubtitle.trim()) {
    const subSize = Math.round(38 * scale);
    const subLineHeight = Math.round(56 * scale);
    ctx.fillStyle = theme.bodyColor;
    ctx.font = `${font.bodyWeight} ${subSize}px ${font.canvasFamily}`;
    const subLines = wrapText(ctx, settings.albumSubtitle.trim(), width - margin * 3, 3);
    subLines.forEach((line, idx) => {
      ctx.fillText(line, centerX, nextY + idx * subLineHeight);
    });
    nextY += subLines.length * subLineHeight + 44;
  } else {
    nextY += 32;
  }

  // Prominent Author Name & Date divider + display
  const metaParts = [settings.authorName.trim(), settings.albumDate.trim()].filter(Boolean);
  if (metaParts.length > 0) {
    ctx.strokeStyle = theme.dividerColor;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(centerX - 80, nextY);
    ctx.lineTo(centerX + 80, nextY);
    ctx.stroke();

    const metaY = nextY + 64;
    if (settings.authorName.trim()) {
      const authorSize = Math.round(42 * scale);
      ctx.fillStyle = theme.titleColor;
      ctx.font = `${font.titleWeight} ${authorSize}px ${font.canvasFamily}`;
      ctx.fillText(settings.authorName.trim(), centerX, metaY);
    }
    if (settings.albumDate.trim()) {
      const dateSize = Math.round(32 * scale);
      ctx.fillStyle = theme.bodyColor;
      ctx.font = `${font.bodyWeight} ${dateSize}px ${font.canvasFamily}`;
      const dateY = settings.authorName.trim() ? metaY + Math.round(58 * scale) : metaY;
      ctx.fillText(settings.albumDate.trim(), centerX, dateY);
    }
  }

  return canvas;
}

function renderEndingCanvas(settings: AlbumSettings): HTMLCanvasElement {
  const theme = getAlbumTheme(settings.theme);
  const font = getAlbumFont(settings.font);
  const scale = font.scaleFactor;
  const isLandscape = settings.orientation === 'landscape';
  const width = isLandscape ? 2380 : 1684;
  const height = isLandscape ? 1684 : 2380;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, width, height);

  const margin = isLandscape ? 140 : 130;
  ctx.strokeStyle = theme.innerBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(margin, margin, width - margin * 2, height - margin * 2);

  const centerX = width / 2;
  const centerY = height / 2;

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  ctx.fillStyle = theme.mutedColor;
  ctx.font = '500 24px "Noto Sans KR", sans-serif';
  ctx.fillText('마무리', centerX, margin + 120);

  const message = settings.endingMessage.trim() || '끝.';
  const msgSize = Math.round(50 * scale);
  const lineHeight = Math.round(82 * scale);
  ctx.fillStyle = theme.titleColor;
  ctx.font = `${font.titleWeight} ${msgSize}px ${font.canvasFamily}`;
  const msgLines = wrapText(ctx, message, width - margin * 3.4, 8);
  const startY = centerY - 20 - ((msgLines.length - 1) * lineHeight) / 2;
  msgLines.forEach((line, idx) => {
    ctx.fillText(line, centerX, startY + idx * lineHeight);
  });

  const footerParts = [
    settings.albumTitle.trim(),
    settings.authorName.trim(),
    settings.albumDate.trim(),
  ].filter(Boolean);

  if (footerParts.length > 0) {
    ctx.fillStyle = theme.mutedColor;
    ctx.font = '400 26px "Noto Sans KR", sans-serif';
    ctx.fillText(footerParts.join(' · '), centerX, height - margin - 90);
  }

  return canvas;
}

async function renderPhotoPageCanvas(
  photo: AlbumPhoto,
  index: number,
  total: number,
  settings: AlbumSettings
): Promise<HTMLCanvasElement> {
  const theme = getAlbumTheme(settings.theme);
  const font = getAlbumFont(settings.font);
  const scale = font.scaleFactor;
  const isLandscape = settings.orientation === 'landscape';
  const width = isLandscape ? 2380 : 1684;
  const height = isLandscape ? 1684 : 2380;

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;

  ctx.fillStyle = theme.paperBg;
  ctx.fillRect(0, 0, width, height);

  let img: HTMLImageElement | null = null;
  try {
    img = await loadImage(photo.imageUrl);
  } catch {
    img = null;
  }

  const padX = isLandscape ? 130 : 120;
  const padY = isLandscape ? 120 : 120;

  if (isLandscape) {
    // Two-column editorial spread: photo on left, title & description on right
    const gap = 90;
    const textColW = 580;
    const photoW = width - padX * 2 - textColW - gap;
    const photoH = height - padY * 2;
    const photoX = padX;
    const photoY = padY;

    if (img) {
      drawFramedImage(ctx, img, photoX, photoY, photoW, photoH, photo.fitMode, theme);
    } else {
      ctx.fillStyle = theme.matBg;
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }

    const textX = photoX + photoW + gap;
    const topMetaY = padY + 12;

    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Page counter & album title
    ctx.fillStyle = theme.mutedColor;
    ctx.font = '500 24px "Noto Sans KR", sans-serif';
    const pageLabel = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    ctx.fillText(pageLabel, textX, topMetaY);

    // Subtle divider line under page counter
    ctx.strokeStyle = theme.innerBorder;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(textX, topMetaY + 48);
    ctx.lineTo(textX + textColW, topMetaY + 48);
    ctx.stroke();

    // Title
    const titleY = topMetaY + 96;
    const titleSize = Math.round(46 * scale);
    const titleLineH = Math.round(66 * scale);
    ctx.fillStyle = theme.titleColor;
    ctx.font = `${font.titleWeight} ${titleSize}px ${font.canvasFamily}`;
    const titleText = photo.title.trim() || `사진 ${index + 1}`;
    const titleLines = wrapText(ctx, titleText, textColW, 4);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, textX, titleY + idx * titleLineH);
    });

    // Description
    if (photo.description.trim()) {
      const descY = titleY + titleLines.length * titleLineH + 36;
      const descSize = Math.round(28 * scale);
      const descLineH = Math.round(46 * (scale > 1 ? 1.12 : 1));
      ctx.fillStyle = theme.bodyColor;
      ctx.font = `${font.bodyWeight} ${descSize}px ${font.canvasFamily}`;
      const descLines = wrapText(ctx, photo.description.trim(), textColW, 14);
      descLines.forEach((line, idx) => {
        ctx.fillText(line, textX, descY + idx * descLineH);
      });
    }

    // Bottom album footer
    if (settings.albumTitle.trim()) {
      ctx.fillStyle = theme.mutedColor;
      ctx.font = '400 22px "Noto Sans KR", sans-serif';
      ctx.fillText(settings.albumTitle.trim(), textX, height - padY - 26);
    }
  } else {
    // Portrait layout: large photo on top, title & description below
    const photoW = width - padX * 2;
    const photoH = 1480;
    const photoX = padX;
    const photoY = padY;

    if (img) {
      drawFramedImage(ctx, img, photoX, photoY, photoW, photoH, photo.fitMode, theme);
    } else {
      ctx.fillStyle = theme.matBg;
      ctx.fillRect(photoX, photoY, photoW, photoH);
    }

    const contentY = photoY + photoH + 64;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';

    // Page counter
    ctx.fillStyle = theme.mutedColor;
    ctx.font = '500 24px "Noto Sans KR", sans-serif';
    const pageLabel = `${String(index + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}`;
    ctx.fillText(pageLabel, padX, contentY);

    if (settings.albumTitle.trim()) {
      ctx.textAlign = 'right';
      ctx.fillStyle = theme.mutedColor;
      ctx.fillText(settings.albumTitle.trim(), width - padX, contentY);
      ctx.textAlign = 'left';
    }

    // Title
    const titleY = contentY + 56;
    const titleSize = Math.round(48 * scale);
    const titleLineH = Math.round(68 * scale);
    ctx.fillStyle = theme.titleColor;
    ctx.font = `${font.titleWeight} ${titleSize}px ${font.canvasFamily}`;
    const titleText = photo.title.trim() || `사진 ${index + 1}`;
    const titleLines = wrapText(ctx, titleText, photoW, 2);
    titleLines.forEach((line, idx) => {
      ctx.fillText(line, padX, titleY + idx * titleLineH);
    });

    // Description
    if (photo.description.trim()) {
      const descY = titleY + titleLines.length * titleLineH + 28;
      const descSize = Math.round(28 * scale);
      const descLineH = Math.round(46 * (scale > 1 ? 1.12 : 1));
      ctx.fillStyle = theme.bodyColor;
      ctx.font = `${font.bodyWeight} ${descSize}px ${font.canvasFamily}`;
      const descLines = wrapText(ctx, photo.description.trim(), photoW, 7);
      descLines.forEach((line, idx) => {
        ctx.fillText(line, padX, descY + idx * descLineH);
      });
    }
  }

  return canvas;
}

export async function exportAlbumToPdf(
  photos: AlbumPhoto[],
  settings: AlbumSettings,
  onProgress?: (progress: ExportProgress) => void
): Promise<void> {
  if (photos.length === 0) return;

  await ensureAlbumFontsLoaded(settings.font);

  const isLandscape = settings.orientation === 'landscape';
  const doc = new jsPDF({
    orientation: isLandscape ? 'landscape' : 'portrait',
    unit: 'mm',
    format: 'a4',
    compress: true,
  });

  const pageWidthMm = isLandscape ? 297 : 210;
  const pageHeightMm = isLandscape ? 210 : 297;
  const hasEnding = settings.includeEnding;
  const totalSteps =
    photos.length + (settings.includeCover ? 1 : 0) + (hasEnding ? 1 : 0);
  let completed = 0;

  if (settings.includeCover) {
    const coverCanvas = renderCoverCanvas(settings, photos.length);
    const coverImg = coverCanvas.toDataURL('image/jpeg', 0.92);
    doc.addImage(coverImg, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
    completed += 1;
    onProgress?.({ current: completed, total: totalSteps });
    await new Promise((r) => setTimeout(r, 10));
  }

  for (let i = 0; i < photos.length; i++) {
    if (settings.includeCover || i > 0) {
      doc.addPage('a4', isLandscape ? 'landscape' : 'portrait');
    }

    const pageCanvas = await renderPhotoPageCanvas(photos[i], i, photos.length, settings);
    const pageImg = pageCanvas.toDataURL('image/jpeg', 0.92);
    doc.addImage(pageImg, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');

    completed += 1;
    onProgress?.({ current: completed, total: totalSteps });
    await new Promise((r) => setTimeout(r, 10));
  }

  if (hasEnding) {
    doc.addPage('a4', isLandscape ? 'landscape' : 'portrait');
    const endingCanvas = renderEndingCanvas(settings);
    const endingImg = endingCanvas.toDataURL('image/jpeg', 0.92);
    doc.addImage(endingImg, 'JPEG', 0, 0, pageWidthMm, pageHeightMm, undefined, 'FAST');
    completed += 1;
    onProgress?.({ current: completed, total: totalSteps });
    await new Promise((r) => setTimeout(r, 10));
  }

  const safeFileName = (settings.albumTitle.trim() || '포토앨범')
    .replace(/[\\/:*?"<>|]/g, '')
    .trim();
  doc.save(`${safeFileName || '포토앨범'}.pdf`);
}

export async function exportAlbumPageToPng(
  photos: AlbumPhoto[],
  pageIndex: number,
  settings: AlbumSettings
): Promise<void> {
  if (photos.length === 0) return;

  await ensureAlbumFontsLoaded(settings.font);

  const totalPages = photos.length + 2;
  const safeIndex = Math.max(0, Math.min(pageIndex, totalPages - 1));
  let canvas: HTMLCanvasElement;
  let pageTag = '';

  if (safeIndex === 0) {
    canvas = renderCoverCanvas(settings, photos.length);
    pageTag = '표지';
  } else if (safeIndex === totalPages - 1) {
    canvas = renderEndingCanvas(settings);
    pageTag = '마무리';
  } else {
    const photoIdx = safeIndex - 1;
    canvas = await renderPhotoPageCanvas(photos[photoIdx], photoIdx, photos.length, settings);
    pageTag = `${String(photoIdx + 1).padStart(2, '0')}쪽`;
  }

  const safeTitle = (settings.albumTitle.trim() || '포토앨범')
    .replace(/[\\/:*?"<>|]/g, '')
    .trim();

  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${safeTitle || '포토앨범'}_${pageTag}.png`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
