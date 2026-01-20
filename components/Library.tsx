
import React, { useState, useContext, useMemo } from 'react';
import { MusicPlayerContext } from '../context/MusicPlayerContext';
import { Tabs } from './Tabs';
import type { Tab, Track } from '../types';
import { PlayIcon, MusicNoteIcon } from './Icons';

export const Library: React.FC = () => {
  const [activeTab, setActiveTab] = useState<Tab>('TRACKS');
  const { tracks, isScanning, scanProgress, scanTotal, currentTrack, playTrack } = useContext(MusicPlayerContext);
  
  const groupedData = useMemo(() => {
    if (activeTab === 'ARTISTS') {
      return tracks.reduce((acc, track) => {
        (acc[track.artist] = acc[track.artist] || []).push(track);
        return acc;
      }, {} as Record<string, Track[]>);
    }
    if (activeTab === 'ALBUMS') {
        return tracks.reduce((acc, track) => {
          (acc[track.album] = acc[track.album] || []).push(track);
          return acc;
        }, {} as Record<string, Track[]>);
    }
    if (activeTab === 'GENRES') {
        return tracks.reduce((acc, track) => {
          (acc[track.genre] = acc[track.genre] || []).push(track);
          return acc;
        }, {} as Record<string, Track[]>);
    }
    return null;
  }, [tracks, activeTab]);

  if (isScanning) {
    return (
      <div className="h-full flex flex-col items-center justify-center text-center p-8">
        <h2 className="text-2xl font-bold mb-4">Scanning your library...</h2>
        <p className="text-lg mb-4">{scanProgress} / {scanTotal} files processed</p>
        <div className="w-full max-w-md bg-white/10 rounded-full h-4">
          <div
            className="bg-accent h-4 rounded-full transition-all duration-200"
            style={{ width: `${scanTotal > 0 ? (scanProgress / scanTotal) * 100 : 0}%` }}
          ></div>
        </div>
      </div>
    );
  }

  if (tracks.length === 0) {
      return (
          <div className="h-full flex flex-col items-center justify-center text-center p-8">
              <h2 className="text-3xl font-bold mb-2">Welcome to Aura Player</h2>
              <p className="text-lg text-gray-300">Click "Scan Music" to begin building your library.</p>
          </div>
      )
  }

  return (
    <div className="text-white">
      <Tabs activeTab={activeTab} setActiveTab={setActiveTab} />
      <div className="p-4 md:p-8">
        {activeTab === 'TRACKS' && <TrackListView tracks={tracks} />}
        {groupedData && activeTab !== 'TRACKS' && activeTab !== 'PLAYLISTS' && (
           <GroupedListView title={activeTab} data={groupedData} />
        )}
        {activeTab === 'PLAYLISTS' && (
            <div className="text-center py-16">
                <h3 className="text-xl font-semibold">Playlists are coming soon!</h3>
                <p className="text-gray-400 mt-2">Create and manage your custom playlists here.</p>
            </div>
        )}
      </div>
    </div>
  );
};

const formatDuration = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`;
}

const TrackListView: React.FC<{ tracks: Track[] }> = ({ tracks }) => {
    const { playTrack, currentTrack } = useContext(MusicPlayerContext);

    return (
        <div className="space-y-2">
            {tracks.map((track, index) => (
                <div
                    key={track.id}
                    className={`group flex items-center p-3 rounded-lg cursor-pointer transition-colors ${
                        currentTrack?.id === track.id ? 'bg-accent/30' : 'hover:bg-white/10'
                    }`}
                    onClick={() => playTrack(track, tracks)}
                >
                    <div className="w-8 text-center text-gray-400 mr-4">{index + 1}</div>
                    {track.picture ? (
                        <img src={track.picture} alt={track.album} className="h-10 w-10 rounded object-cover mr-4" />
                    ) : (
                        <div className="h-10 w-10 rounded bg-white/10 flex items-center justify-center mr-4">
                            <MusicNoteIcon className="h-5 w-5 text-gray-400" />
                        </div>
                    )}
                    <div className="flex-grow">
                        <p className={`font-medium ${currentTrack?.id === track.id ? 'text-accent' : ''}`}>{track.title}</p>
                        <p className="text-sm text-gray-400">{track.artist}</p>
                    </div>
                    <div className="hidden md:block text-sm text-gray-400 w-1/4 truncate">{track.album}</div>
                    <div className="text-sm text-gray-400">{formatDuration(track.duration)}</div>
                    <div className="w-12 flex justify-end">
                        <button className="opacity-0 group-hover:opacity-100 transition-opacity p-2 rounded-full bg-accent text-white">
                            <PlayIcon className="h-5 w-5"/>
                        </button>
                    </div>
                </div>
            ))}
        </div>
    );
}

const GroupedListView: React.FC<{ title: string, data: Record<string, Track[]> }> = ({ title, data }) => {
    const [selectedGroup, setSelectedGroup] = useState<string | null>(null);

    if (selectedGroup && data[selectedGroup]) {
        return (
            <div>
                <button onClick={() => setSelectedGroup(null)} className="mb-4 px-4 py-2 bg-white/10 rounded-full hover:bg-white/20 transition">&larr; Back to {title}</button>
                <h2 className="text-2xl font-bold mb-4">{selectedGroup}</h2>
                <TrackListView tracks={data[selectedGroup]}/>
            </div>
        )
    }

    return (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-6">
            {/* FIX: Explicitly type map parameters to ensure correct type inference for tracksInGroup. */}
            {Object.entries(data).sort().map(([groupName, tracksInGroup]: [string, Track[]]) => (
                <div key={groupName} onClick={() => setSelectedGroup(groupName)} className="group cursor-pointer">
                    <div className="aspect-square bg-white/5 rounded-lg flex items-center justify-center p-4 relative overflow-hidden">
                       {tracksInGroup[0]?.picture ? (
                           <img src={tracksInGroup[0].picture} alt={groupName} className="w-full h-full object-cover transition-transform group-hover:scale-110" />
                       ) : (
                           <MusicNoteIcon className="h-1/2 w-1/2 text-gray-500" />
                       )}
                       <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent"></div>
                       <button className="absolute bottom-4 right-4 p-3 bg-accent rounded-full text-white shadow-lg transform translate-y-14 group-hover:translate-y-0 transition-transform duration-300">
                           <PlayIcon className="h-6 w-6"/>
                       </button>
                    </div>
                    <div className="mt-2">
                        <p className="font-semibold truncate">{groupName}</p>
                        <p className="text-sm text-gray-400">{tracksInGroup.length} track{tracksInGroup.length > 1 && 's'}</p>
                    </div>
                </div>
            ))}
        </div>
    )
}
