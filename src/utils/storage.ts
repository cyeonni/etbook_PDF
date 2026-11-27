import type { AlbumPhoto, AlbumSettings } from '../types/album';

const DB_NAME = 'archive_photobook_db';
const DB_VERSION = 1;
const STORE_NAME = 'album_state';
const STATE_KEY = 'current_album';

export interface PersistedAlbumState {
  photos: AlbumPhoto[];
  settings: AlbumSettings;
}

function getTodayFormatted(): string {
  const today = new Date();
  return `${today.getFullYear()}.${String(today.getMonth() + 1).padStart(2, '0')}.${String(today.getDate()).padStart(2, '0')}`;
}

export const DEFAULT_SETTINGS: AlbumSettings = {
  albumTitle: '계절의 여백',
  albumSubtitle: '한 장의 사진과 짧은 기록으로 묶은 개인 포토북',
  authorName: '',
  albumDate: getTodayFormatted(),
  endingMessage: '함께한 시간과 빛을 오래도록 기억하며.',
  orientation: 'landscape',
  theme: 'white',
  font: 'serif',
  includeCover: true,
  includeEnding: true,
};

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function loadAlbumState(): Promise<PersistedAlbumState | null> {
  try {
    const db = await openDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const store = tx.objectStore(STORE_NAME);
      const req = store.get(STATE_KEY);
      req.onsuccess = () => resolve((req.result as PersistedAlbumState | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

export async function saveAlbumState(state: PersistedAlbumState): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      const store = tx.objectStore(STORE_NAME);
      const req = store.put(state, STATE_KEY);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  } catch {
    // Ignore storage quota / private mode failures gracefully
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        resolve(reader.result);
      } else {
        reject(new Error('이미지 데이터를 읽을 수 없습니다.'));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error('파일 읽기 오류'));
    reader.readAsDataURL(file);
  });
}

function optimizeImageDataUrl(dataUrl: string, maxDimension = 2400): Promise<string> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const { naturalWidth: w, naturalHeight: h } = img;
      if (!w || !h) {
        resolve(dataUrl);
        return;
      }
      const scale = Math.min(1, maxDimension / Math.max(w, h));
      if (scale >= 1 && dataUrl.length < 1_800_000) {
        resolve(dataUrl);
        return;
      }
      const canvas = document.createElement('canvas');
      canvas.width = Math.round(w * scale);
      canvas.height = Math.round(h * scale);
      const ctx = canvas.getContext('2d');
      if (!ctx) {
        resolve(dataUrl);
        return;
      }
      ctx.fillStyle = '#FFFFFF';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      resolve(canvas.toDataURL('image/jpeg', 0.9));
    };
    img.onerror = () => resolve(dataUrl);
    img.src = dataUrl;
  });
}

function stripExtension(name: string): string {
  return name.replace(/\.[^/.]+$/, '').replace(/[_-]+/g, ' ').trim();
}

export async function readPhotoFiles(files: FileList | File[]): Promise<AlbumPhoto[]> {
  const fileArray = Array.from(files).filter((file) => file.type.startsWith('image/'));
  const results: AlbumPhoto[] = [];

  for (let i = 0; i < fileArray.length; i++) {
    const file = fileArray[i];
    try {
      const rawUrl = await fileToDataUrl(file);
      const optimizedUrl = await optimizeImageDataUrl(rawUrl);
      const baseTitle = stripExtension(file.name);
      results.push({
        id: `photo-${Date.now()}-${i}-${Math.random().toString(36).slice(2, 7)}`,
        imageUrl: optimizedUrl,
        title: baseTitle || `사진 ${i + 1}`,
        description: '',
        fitMode: 'contain',
        fileName: file.name,
        createdAt: Date.now() + i,
      });
    } catch {
      // Skip unreadable files
    }
  }

  return results;
}
