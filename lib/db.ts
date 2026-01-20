
import type { DBSchema, IDBPDatabase } from 'idb';
import { openDB } from 'idb';
import type { Track } from '../types';

const DB_NAME = 'aura-music-player-db';
const DB_VERSION = 1;
const TRACKS_STORE = 'tracks';

interface MusicDB extends DBSchema {
  [TRACKS_STORE]: {
    key: string;
    value: Track;
    indexes: { 'by-artist': string; 'by-album': string; 'by-genre': string };
  };
}

let dbPromise: Promise<IDBPDatabase<MusicDB>>;

function getDb() {
  if (!dbPromise) {
    dbPromise = openDB<MusicDB>(DB_NAME, DB_VERSION, {
      upgrade(db) {
        const store = db.createObjectStore(TRACKS_STORE, {
          keyPath: 'id',
        });
        store.createIndex('by-artist', 'artist');
        store.createIndex('by-album', 'album');
        store.createIndex('by-genre', 'genre');
      },
    });
  }
  return dbPromise;
}

export async function saveTrack(track: Track): Promise<void> {
  const db = await getDb();
  await db.put(TRACKS_STORE, track);
}

export async function getTrack(id: string): Promise<Track | undefined> {
  const db = await getDb();
  return db.get(TRACKS_STORE, id);
}

export async function getAllTracks(): Promise<Track[]> {
  const db = await getDb();
  return db.getAll(TRACKS_STORE);
}

export async function clearAllTracks(): Promise<void> {
    const db = await getDb();
    await db.clear(TRACKS_STORE);
}
