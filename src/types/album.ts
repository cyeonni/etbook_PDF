export type PhotoFitMode = 'contain' | 'cover';
export type PdfOrientation = 'landscape' | 'portrait';
export type WorkspaceView = 'single' | 'grid';
export type AlbumTheme = 'white' | 'beige' | 'navy';
export type AlbumFont = 'gothic' | 'serif' | 'handwriting';

export interface AlbumPhoto {
  id: string;
  imageUrl: string;
  title: string;
  description: string;
  fitMode: PhotoFitMode;
  fileName: string;
  createdAt: number;
}

export interface AlbumSettings {
  albumTitle: string;
  albumSubtitle: string;
  authorName: string;
  albumDate: string;
  endingMessage: string;
  orientation: PdfOrientation;
  theme: AlbumTheme;
  font: AlbumFont;
  includeCover: boolean;
  includeEnding: boolean;
}
