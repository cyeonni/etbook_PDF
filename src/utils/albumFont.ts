import type { AlbumFont } from '../types/album';

export interface AlbumFontTokens {
  id: AlbumFont;
  label: string;
  cssFamily: string;
  canvasFamily: string;
  titleWeight: number;
  bodyWeight: number;
  scaleFactor: number;
}

export const ALBUM_FONTS: Record<AlbumFont, AlbumFontTokens> = {
  gothic: {
    id: 'gothic',
    label: '고딕',
    cssFamily: '"Noto Sans KR", -apple-system, BlinkMacSystemFont, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif',
    canvasFamily: '"Noto Sans KR", sans-serif',
    titleWeight: 700,
    bodyWeight: 400,
    scaleFactor: 1,
  },
  serif: {
    id: 'serif',
    label: '명조',
    cssFamily: '"Noto Serif KR", Georgia, "Times New Roman", serif',
    canvasFamily: '"Noto Serif KR", serif',
    titleWeight: 700,
    bodyWeight: 400,
    scaleFactor: 1,
  },
  handwriting: {
    id: 'handwriting',
    label: '손글씨',
    cssFamily: '"Nanum Pen Script", "Noto Sans KR", cursive',
    canvasFamily: '"Nanum Pen Script", "Noto Sans KR", cursive',
    titleWeight: 400,
    bodyWeight: 400,
    scaleFactor: 1.24,
  },
};

export const ALBUM_FONT_LIST: AlbumFontTokens[] = [
  ALBUM_FONTS.gothic,
  ALBUM_FONTS.serif,
  ALBUM_FONTS.handwriting,
];

export function getAlbumFont(font?: AlbumFont): AlbumFontTokens {
  return ALBUM_FONTS[font ?? 'serif'] ?? ALBUM_FONTS.serif;
}
