import type { AlbumTheme } from '../types/album';

export interface AlbumThemeTokens {
  id: AlbumTheme;
  label: string;
  swatchColor: string;
  paperBg: string;
  paperBorder: string;
  innerBorder: string;
  matBg: string;
  titleColor: string;
  bodyColor: string;
  mutedColor: string;
  dividerColor: string;
  placeholderClass: string;
  inputHoverClass: string;
  inputFocusBgClass: string;
}

export const ALBUM_THEMES: Record<AlbumTheme, AlbumThemeTokens> = {
  white: {
    id: 'white',
    label: '흰색(깔끔)',
    swatchColor: '#FFFFFF',
    paperBg: '#FFFFFF',
    paperBorder: '#E4E4E7',
    innerBorder: '#E4E4E7',
    matBg: '#F7F7F5',
    titleColor: '#141413',
    bodyColor: '#3F3F46',
    mutedColor: '#71717A',
    dividerColor: '#D4D4D8',
    placeholderClass: 'placeholder:text-zinc-300',
    inputHoverClass: 'hover:border-zinc-200',
    inputFocusBgClass: 'focus:bg-zinc-50/40',
  },
  beige: {
    id: 'beige',
    label: '베이지(따뜻한 종이)',
    swatchColor: '#F5EFE6',
    paperBg: '#F5EFE6',
    paperBorder: '#DFD3C3',
    innerBorder: '#DDD0BE',
    matBg: '#ECE3D5',
    titleColor: '#2B241D',
    bodyColor: '#52463B',
    mutedColor: '#827364',
    dividerColor: '#CFC1AE',
    placeholderClass: 'placeholder:text-[#B5A695]',
    inputHoverClass: 'hover:border-[#D5C7B5]',
    inputFocusBgClass: 'focus:bg-[#EFE7DA]/70',
  },
  navy: {
    id: 'navy',
    label: '네이비(차분함)',
    swatchColor: '#141E30',
    paperBg: '#141E30',
    paperBorder: '#24344D',
    innerBorder: '#2A3B56',
    matBg: '#0E1624',
    titleColor: '#F4F6FA',
    bodyColor: '#CBD5E1',
    mutedColor: '#94A3B8',
    dividerColor: '#334663',
    placeholderClass: 'placeholder:text-slate-500',
    inputHoverClass: 'hover:border-slate-600',
    inputFocusBgClass: 'focus:bg-slate-800/40',
  },
};

export const ALBUM_THEME_LIST: AlbumThemeTokens[] = [
  ALBUM_THEMES.white,
  ALBUM_THEMES.beige,
  ALBUM_THEMES.navy,
];

export function getAlbumTheme(theme?: AlbumTheme): AlbumThemeTokens {
  return ALBUM_THEMES[theme ?? 'white'] ?? ALBUM_THEMES.white;
}
