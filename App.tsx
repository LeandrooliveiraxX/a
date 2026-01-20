
import React, { useState, useEffect, useContext, useRef } from 'react';
import { Header } from './components/Header';
import { Library } from './components/Library';
import { PlayerControls } from './components/PlayerControls';
import { MusicPlayerContext } from './context/MusicPlayerContext';
import { Settings } from './components/Settings';

export default function App() {
  const [backgroundImage, setBackgroundImage] = useState<string>('https://picsum.photos/1920/1080');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const { loadDefaultPlaylist } = useContext(MusicPlayerContext);
  
  // Use a ref to ensure this runs only once.
  const didMountRef = useRef(false);

  useEffect(() => {
    if (didMountRef.current) return;
    didMountRef.current = true;
    
    const savedBg = localStorage.getItem('aura-music-player-bg');
    if (savedBg) {
      setBackgroundImage(savedBg);
    }
    
    // Load the last played tracks as the default playlist on startup
    loadDefaultPlaylist();
  }, [loadDefaultPlaylist]);

  const handleBackgroundChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        setBackgroundImage(result);
        localStorage.setItem('aura-music-player-bg', result);
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div
      className="relative h-screen w-screen overflow-hidden flex flex-col bg-cover bg-center transition-all duration-500"
      style={{ backgroundImage: `url(${backgroundImage})` }}
    >
      <div className="absolute inset-0 bg-black/50 backdrop-blur-xl -z-10"></div>

      <Header onSettingsClick={() => setIsSettingsOpen(true)} />
      
      <main className="flex-grow overflow-y-auto pb-32">
        <Library />
      </main>

      <div className="absolute bottom-0 left-0 right-0">
        <PlayerControls />
      </div>

      <Settings
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        onBackgroundChange={handleBackgroundChange}
      />
    </div>
  );
}
