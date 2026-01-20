
import React from 'react';
import { CloseIcon } from './Icons';

interface SettingsProps {
  isOpen: boolean;
  onClose: () => void;
  onBackgroundChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export const Settings: React.FC<SettingsProps> = ({ isOpen, onClose, onBackgroundChange }) => {
  return (
    <div
      className={`fixed inset-0 bg-black/50 z-40 transition-opacity ${
        isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
      }`}
      onClick={onClose}
    >
      <div
        className={`fixed top-0 right-0 h-full w-full max-w-sm bg-zinc-900/80 backdrop-blur-xl shadow-2xl transition-transform transform ${
          isOpen ? 'translate-x-0' : 'translate-x-full'
        } duration-300 ease-in-out`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6 flex items-center justify-between border-b border-white/10">
          <h2 className="text-2xl font-bold">Settings</h2>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-white/10">
            <CloseIcon className="h-6 w-6" />
          </button>
        </div>
        
        <div className="p-6 space-y-8 overflow-y-auto h-[calc(100vh-73px)]">
            <section>
                <h3 className="text-lg font-semibold text-accent mb-4">Appearance</h3>
                <div className="space-y-4">
                    <div>
                        <label htmlFor="bg-upload" className="block text-sm font-medium text-gray-300 mb-2">
                            Custom Background
                        </label>
                        <div className="mt-1">
                            <input
                                id="bg-upload"
                                type="file"
                                accept="image/*"
                                onChange={onBackgroundChange}
                                className="block w-full text-sm text-gray-400
                                file:mr-4 file:py-2 file:px-4
                                file:rounded-full file:border-0
                                file:text-sm file:font-semibold
                                file:bg-accent file:text-white
                                hover:file:bg-accent-hover cursor-pointer"
                            />
                        </div>
                         <p className="text-xs text-gray-500 mt-1">Upload an image to personalize your player.</p>
                    </div>
                </div>
            </section>
             <section>
                <h3 className="text-lg font-semibold text-accent mb-4">Theme</h3>
                 <div className="opacity-50 cursor-not-allowed">
                     <p className="text-sm text-gray-400">Theme customization coming soon...</p>
                 </div>
            </section>
             <section>
                <h3 className="text-lg font-semibold text-accent mb-4">Playback</h3>
                 <div className="opacity-50 cursor-not-allowed">
                     <p className="text-sm text-gray-400">Advanced playback settings coming soon...</p>
                 </div>
            </section>
        </div>
      </div>
    </div>
  );
};
