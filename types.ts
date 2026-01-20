
export interface Track {
  id: string; // A unique ID, e.g., path hash or db key
  fileHandle: FileSystemFileHandle;
  title: string;
  artist: string;
  album: string;
  genre: string;
  year: string;
  duration: number;
  picture?: string; // base64 encoded image
}

export interface Playlist {
  id: string;
  name: string;
  trackIds: string[];
}

export type Tab = 'TRACKS' | 'ARTISTS' | 'ALBUMS' | 'PLAYLISTS' | 'GENRES';
