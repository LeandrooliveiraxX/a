
import React, { useContext, useState, useMemo } from 'react';
import { MusicPlayerContext } from '../context/MusicPlayerContext';
import {
  PlayIcon,
  PauseIcon,
  SkipNextIcon,
  SkipPreviousIcon,
  VolumeUpIcon,
  VolumeDownIcon,
  VolumeOffIcon,
  RepeatIcon,
  RepeatOneIcon,
  ShuffleIcon,
  MusicNoteIcon,
} from './Icons';
import { Visualizer } from './Visualizer';

const formatTime = (seconds: number) => {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = Math.floor(seconds % 60);
  return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
};

export const PlayerControls: React.FC = () => {
  const {
    currentTrack,
    isPlaying,
    togglePlay,
    playNext,
    playPrev,
    volume,
    setVolume,
    duration,
    currentTime,
    seek,
    repeatMode,
    toggleRepeatMode,
    isShuffled,
    toggleShuffle,
  } = useContext(MusicPlayerContext);

  const [lastVolume, setLastVolume] = useState(1);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setVolume(Number(e.target.value));
  };

  const toggleMute = () => {
      if(volume > 0) {
          setLastVolume(volume);
          setVolume(0);
      } else {
          setVolume(lastVolume);
      }
  }

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    seek(Number(e.target.value));
  };
  
  const VolumeIcon = useMemo(() => {
    if (volume === 0) return VolumeOffIcon;
    if (volume < 0.5) return VolumeDownIcon;
    return VolumeUpIcon;
  }, [volume]);

  return (
    <div className="bg-black/40 backdrop-blur-lg text-white p-4 shadow-[0_-10px_30px_rgba(0,0,0,0.3)]">
      <div className="w-full max-w-7xl mx-auto">
        {/* Progress Bar */}
        <div className="flex items-center gap-3 text-xs">
          <span>{formatTime(currentTime)}</span>
          <input
            type="range"
            min="0"
            max={duration || 0}
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-accent"
          />
          <span>{formatTime(duration)}</span>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between mt-2">
            {/* Track Info */}
            <div className="flex items-center gap-4 w-1/4">
                {currentTrack?.picture ? (
                    <img src={currentTrack.picture} alt={currentTrack.album} className="h-14 w-14 rounded-md object-cover" />
                ) : (
                    <div className="h-14 w-14 rounded-md bg-white/10 flex items-center justify-center">
                        <MusicNoteIcon className="h-8 w-8 text-white/50" />
                    </div>
                )}
                <div>
                    <p className="font-bold truncate">{currentTrack?.title || 'No song selected'}</p>
                    <p className="text-sm text-gray-300 truncate">{currentTrack?.artist || ' '}</p>
                </div>
            </div>

            {/* Main Controls */}
            <div className="flex items-center gap-4">
                <button onClick={toggleShuffle} className={`p-2 rounded-full transition-colors ${isShuffled ? 'text-accent' : 'text-gray-300 hover:text-white'}`}>
                    <ShuffleIcon className="h-5 w-5" />
                </button>
                <button onClick={playPrev} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <SkipPreviousIcon className="h-6 w-6" />
                </button>
                <button onClick={togglePlay} className="p-4 bg-accent rounded-full text-white hover:scale-105 transition-transform">
                    {isPlaying ? <PauseIcon className="h-8 w-8" /> : <PlayIcon className="h-8 w-8" />}
                </button>
                <button onClick={playNext} className="p-2 rounded-full hover:bg-white/10 transition-colors">
                    <SkipNextIcon className="h-6 w-6" />
                </button>
                <button onClick={toggleRepeatMode} className={`p-2 rounded-full transition-colors ${repeatMode !== 'off' ? 'text-accent' : 'text-gray-300 hover:text-white'}`}>
                    {repeatMode === 'one' ? <RepeatOneIcon className="h-5 w-5" /> : <RepeatIcon className="h-5 w-5" />}
                </button>
            </div>
            
            {/* Visualizer & Volume */}
            <div className="flex items-center gap-4 w-1/4 justify-end">
                <div className="w-48 h-10 hidden md:block">
                  <Visualizer />
                </div>
                <div className="flex items-center gap-2 w-32">
                  <button onClick={toggleMute}><VolumeIcon className="h-5 w-5" /></button>
                  <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.01"
                      value={volume}
                      onChange={handleVolumeChange}
                      className="w-full h-1 bg-white/20 rounded-lg appearance-none cursor-pointer accent-white"
                  />
                </div>
            </div>
        </div>
      </div>
    </div>
  );
};
