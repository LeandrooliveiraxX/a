
import React from 'react';
import type { Tab } from '../types';

interface TabsProps {
  activeTab: Tab;
  setActiveTab: (tab: Tab) => void;
}

const tabItems: Tab[] = ['TRACKS', 'ARTISTS', 'ALBUMS', 'PLAYLISTS', 'GENRES'];

export const Tabs: React.FC<TabsProps> = ({ activeTab, setActiveTab }) => {
  return (
    <div className="px-4 md:px-8">
        <div className="border-b border-white/10">
            <nav className="-mb-px flex space-x-8" aria-label="Tabs">
            {tabItems.map((tab) => (
                <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`${
                    activeTab === tab
                    ? 'border-accent text-accent'
                    : 'border-transparent text-gray-300 hover:text-white hover:border-gray-300'
                } whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors`}
                >
                {tab}
                </button>
            ))}
            </nav>
        </div>
    </div>
  );
};
