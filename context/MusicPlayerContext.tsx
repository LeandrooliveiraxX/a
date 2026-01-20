
import React, { createContext, useState, useCallback, useRef, useEffect } from 'react';
import type { Track } from '../types';
import { getAllTracks, saveTrack, clearAllTracks } from '../lib/db';
import { readMetadata } from '../lib/metadata';

interface MusicPlayerContextType {
  tracks: Track[];
  currentTrack: Track | null;
  isPlaying: boolean;
  playTrack: (track: Track, playlist?: Track[]) => void;
  togglePlay: () => void;
  playNext: () => void;
  playPrev: () => void;
  scanMusic: () => Promise<void>;
  isScanning: boolean;
  scanProgress: number;
  scanTotal: number;
  audioElement: HTMLAudioElement | null;
  audioContext: AudioContext | null;
  audioSource: MediaElementAudioSourceNode | null;
  analyserNode: AnalyserNode | null;
  volume: number;
  setVolume: (volume: number) => void;
  duration: number;
  currentTime: number;
  seek: (time: number) => void;
  repeatMode: 'off' | 'one' | 'all';
  toggleRepeatMode: () => void;
  isShuffled: boolean;
  toggleShuffle: () => void;
  loadDefaultPlaylist: () => Promise<void>;
}

export const MusicPlayerContext = createContext<MusicPlayerContextType>({} as MusicPlayerContextType);

export const MusicPlayerProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [tracks, setTracks] = useState<Track[]>([]);
  const [playlist, setPlaylist] = useState<Track[]>([]);
  const [shuffledPlaylist, setShuffledPlaylist] = useState<Track[]>([]);
  const [currentTrackIndex, setCurrentTrackIndex] = useState(-1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanTotal, setScanTotal] = useState(0);
  const [volume, setVolumeState] = useState(1);
  const [duration, setDuration] = useState(0);
  const [currentTime, setCurrentTime] = useState(0);
  const [repeatMode, setRepeatMode] = useState<'off' | 'one' | 'all'>('all');
  const [isShuffled, setIsShuffled] = useState(false);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<MediaElementAudioSourceNode | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  
  const currentTrack = currentTrackIndex >= 0 ? (isShuffled ? shuffledPlaylist[currentTrackIndex] : playlist[currentTrackIndex]) : null;

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const audio = new Audio();
      audio.crossOrigin = "anonymous";
      audioRef.current = audio;
      
      const context = new (window.AudioContext || (window as any).webkitAudioContext)();
      const analyser = context.createAnalyser();
      analyser.fftSize = 256;

      audioContextRef.current = context;
      analyserRef.current = analyser;

      audio.addEventListener('loadedmetadata', () => setDuration(audio.duration));
      audio.addEventListener('timeupdate', () => setCurrentTime(audio.currentTime));
      audio.addEventListener('ended', handleTrackEnd);
      
      return () => {
        audio.removeEventListener('loadedmetadata', () => setDuration(audio.duration));
        audio.removeEventListener('timeupdate', () => setCurrentTime(audio.currentTime));
        audio.removeEventListener('ended', handleTrackEnd);
        context.close();
      };
    }
  }, []);
  
  const handleTrackEnd = useCallback(() => {
    if (repeatMode === 'one') {
      audioRef.current?.play();
    } else {
      playNext();
    }
  }, [repeatMode]);

  useEffect(() => {
    if (audioRef.current) {
        audioRef.current.removeEventListener('ended', handleTrackEnd);
        audioRef.current.addEventListener('ended', handleTrackEnd);
    }
  }, [handleTrackEnd]);


  const loadMusicFromDB = useCallback(async () => {
    const dbTracks = await getAllTracks();
    setTracks(dbTracks);
    if(dbTracks.length > 0 && playlist.length === 0){
        setPlaylist(dbTracks);
    }
  }, [playlist.length]);

  useEffect(() => {
    loadMusicFromDB();
  }, [loadMusicFromDB]);

  const loadDefaultPlaylist = async () => {
      const dbTracks = await getAllTracks();
      if(dbTracks.length > 0) {
          setPlaylist(dbTracks);
      }
  }

  const shuffleArray = <T,>(array: T[]): T[] => {
    let currentIndex = array.length, randomIndex;
    const newArray = [...array];
    while (currentIndex !== 0) {
      randomIndex = Math.floor(Math.random() * currentIndex);
      currentIndex--;
      [newArray[currentIndex], newArray[randomIndex]] = [newArray[randomIndex], newArray[currentIndex]];
    }
    return newArray;
  };
  
  const playTrack = useCallback(async (track: Track, newPlaylist?: Track[]) => {
    const targetPlaylist = newPlaylist || playlist;
    if (newPlaylist) {
        setPlaylist(newPlaylist);
    }

    const playlistToUse = isShuffled ? shuffledPlaylist : targetPlaylist;
    const index = playlistToUse.findIndex(t => t.id === track.id);

    if (index !== -1 && audioRef.current && audioContextRef.current) {
      setCurrentTrackIndex(index);
      
      const file = await track.fileHandle.getFile();
      const url = URL.createObjectURL(file);
      audioRef.current.src = url;
      audioRef.current.load();
      
      if (audioContextRef.current.state === 'suspended') {
        await audioContextRef.current.resume();
      }
      
      if (!audioSourceRef.current) {
        const source = audioContextRef.current.createMediaElementSource(audioRef.current);
        source.connect(analyserRef.current!);
        analyserRef.current!.connect(audioContextRef.current.destination);
        audioSourceRef.current = source;
      }

      await audioRef.current.play();
      setIsPlaying(true);
    }
  }, [playlist, isShuffled, shuffledPlaylist]);

  const togglePlay = () => {
    if (!currentTrack) {
        if (playlist.length > 0) playTrack(playlist[0]);
        return;
    }

    if (isPlaying) {
      audioRef.current?.pause();
    } else {
      audioContextRef.current?.resume();
      audioRef.current?.play();
    }
    setIsPlaying(!isPlaying);
  };
  
  const playNext = useCallback(() => {
    if (playlist.length === 0) return;
    
    const currentPlaylist = isShuffled ? shuffledPlaylist : playlist;
    let nextIndex = currentTrackIndex + 1;

    if (repeatMode === 'all' && nextIndex >= currentPlaylist.length) {
      nextIndex = 0;
    } else if (nextIndex >= currentPlaylist.length) {
      setIsPlaying(false);
      return;
    }

    playTrack(currentPlaylist[nextIndex], playlist);
  }, [currentTrackIndex, playlist, isShuffled, shuffledPlaylist, repeatMode, playTrack]);
  
  const playPrev = () => {
    if (playlist.length === 0) return;

    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      return;
    }

    const currentPlaylist = isShuffled ? shuffledPlaylist : playlist;
    let prevIndex = currentTrackIndex - 1;
    if (prevIndex < 0) {
      prevIndex = currentPlaylist.length - 1;
    }
    playTrack(currentPlaylist[prevIndex], playlist);
  };

  const setVolume = (vol: number) => {
    if (audioRef.current) {
      audioRef.current.volume = vol;
      setVolumeState(vol);
    }
  };

  const seek = (time: number) => {
    if (audioRef.current) {
      audioRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const toggleRepeatMode = () => {
    setRepeatMode(prev => prev === 'off' ? 'all' : prev === 'all' ? 'one' : 'off');
  };

  const toggleShuffle = () => {
    const newShuffleState = !isShuffled;
    setIsShuffled(newShuffleState);

    if (newShuffleState) {
        const newShuffledPlaylist = shuffleArray(playlist);
        setShuffledPlaylist(newShuffledPlaylist);
        if (currentTrack) {
            const newIndex = newShuffledPlaylist.findIndex(t => t.id === currentTrack.id);
            setCurrentTrackIndex(newIndex);
        }
    } else {
        if (currentTrack) {
            const newIndex = playlist.findIndex(t => t.id === currentTrack.id);
            setCurrentTrackIndex(newIndex);
        }
    }
  };

  const scanMusic = async () => {
    try {
      if (!('showDirectoryPicker' in window)) {
        alert('Your browser does not support the File System Access API. Please use a modern browser like Chrome or Edge.');
        return;
      }

      setIsScanning(true);
      setScanProgress(0);
      setScanTotal(0);
      await clearAllTracks();

      // FIX: Use type assertion for window.showDirectoryPicker to avoid call signature errors.
      const dirHandle = await (window as any).showDirectoryPicker();
      const filesToProcess: FileSystemFileHandle[] = [];

      // FIX: Restructure function to help TypeScript correctly narrow FileSystemHandle types.
      async function* getFilesRecursively(entry: FileSystemDirectoryHandle): AsyncGenerator<FileSystemFileHandle> {
        for await (const handle of entry.values()) {
          if (handle.kind === 'directory') {
            yield* getFilesRecursively(handle);
          } else if (handle.kind === 'file') {
            if (/\.(mp3|flac|wav|aac|ogg|m4a)$/i.test(handle.name)) {
                yield handle;
            }
          }
        }
      }
      
      for await (const fileHandle of getFilesRecursively(dirHandle)) {
        filesToProcess.push(fileHandle);
      }
      
      setScanTotal(filesToProcess.length);
      const newTracks: Track[] = [];

      for (let i = 0; i < filesToProcess.length; i++) {
        const fileHandle = filesToProcess[i];
        const file = await fileHandle.getFile();

        const metadata = await readMetadata(file);

        // Simple hash for ID
        const id = `${file.name}-${file.size}-${file.lastModified}`;

        const audio = document.createElement('audio');
        const url = URL.createObjectURL(file);
        
        const duration: number = await new Promise(resolve => {
            audio.addEventListener('loadedmetadata', () => {
                URL.revokeObjectURL(url);
                resolve(audio.duration);
            });
            audio.src = url;
        });

        const track: Track = {
          id,
          fileHandle,
          title: metadata.title || file.name,
          artist: metadata.artist || 'Unknown Artist',
          album: metadata.album || 'Unknown Album',
          genre: metadata.genre || 'Unknown Genre',
          year: metadata.year || 'N/A',
          picture: metadata.picture,
          duration,
        };
        await saveTrack(track);
        newTracks.push(track);
        setScanProgress(i + 1);
      }
      setTracks(newTracks);
      setPlaylist(newTracks);

    } catch (error) {
      console.error('Error scanning music:', error);
      // FIX: Use `instanceof` for safer type checking in catch block.
      if (!(error instanceof DOMException && error.name === 'AbortError')) {
          alert('An error occurred while scanning for music.');
      }
    } finally {
      setIsScanning(false);
    }
  };

  const value = {
    tracks,
    currentTrack,
    isPlaying,
    playTrack,
    togglePlay,
    playNext,
    playPrev,
    scanMusic,
    isScanning,
    scanProgress,
    scanTotal,
    audioElement: audioRef.current,
    audioContext: audioContextRef.current,
    audioSource: audioSourceRef.current,
    analyserNode: analyserRef.current,
    volume,
    setVolume,
    duration,
    currentTime,
    seek,
    repeatMode,
    toggleRepeatMode,
    isShuffled,
    toggleShuffle,
    loadDefaultPlaylist,
  };

  return <MusicPlayerContext.Provider value={value}>{children}</MusicPlayerContext.Provider>;
};
