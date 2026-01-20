
import React, { useContext } from 'react';
import { MusicPlayerContext } from '../context/MusicPlayerContext';
import { MusicNoteIcon, SettingsIcon } from './Icons';

interface HeaderProps {
    onSettingsClick: () => void;
}

export const Header: React.FC<HeaderProps> = ({ onSettingsClick }) => {
  const { scanMusic } = useContext(MusicPlayerContext);

  return (
    <header className="flex-shrink-0 flex items-center justify-between p-4 bg-black/20 backdrop-blur-sm text-white shadow-lg">
      <div className="flex items-center gap-3">
        <MusicNoteIcon className="h-8 w-8 text-accent" />
        <h1 className="text-xl font-bold tracking-wider">Aura Player</h1>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={scanMusic}
          className="px-4 py-2 bg-accent hover:bg-accent-hover text-white font-semibold rounded-full transition-colors"
        >
          Scan Music
        </button>
        <button onClick={onSettingsClick} className="p-2 rounded-full hover:bg-white/10 transition-colors">
          <SettingsIcon className="h-6 w-6" />
        </button>
      </div>
    </header>
  );
};
