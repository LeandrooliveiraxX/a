
import type { Track } from '../types';

declare const window: any;

function arrayBufferToBase64(buffer: ArrayBuffer): string {
  let binary = '';
  const bytes = new Uint8Array(buffer);
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return window.btoa(binary);
}

export function readMetadata(file: File): Promise<Partial<Track>> {
  return new Promise((resolve, reject) => {
    window.jsmediatags.read(file, {
      onSuccess: (tag: any) => {
        const tags = tag.tags;
        const metadata: Partial<Track> = {
          title: tags.title || file.name.replace(/\.[^/.]+$/, ""),
          artist: tags.artist || 'Unknown Artist',
          album: tags.album || 'Unknown Album',
          year: tags.year || 'N/A',
          genre: (Array.isArray(tags.genre) ? tags.genre.join(', ') : tags.genre) || 'Unknown Genre',
        };

        if (tags.picture) {
          const { data, format } = tags.picture;
          const base64String = arrayBufferToBase64(data);
          metadata.picture = `data:${format};base64,${base64String}`;
        }
        
        resolve(metadata);
      },
      onError: (error: any) => {
        console.error('Error reading metadata for', file.name, error);
        // Resolve with basic info even if metadata fails
        resolve({
          title: file.name.replace(/\.[^/.]+$/, ""),
          artist: 'Unknown Artist',
          album: 'Unknown Album',
          year: 'N/A',
          genre: 'Unknown Genre',
        });
      },
    });
  });
}
