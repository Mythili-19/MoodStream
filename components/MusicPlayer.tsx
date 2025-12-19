
import React, { useState } from 'react';
import { Song } from '../types';

interface MusicPlayerProps {
  songs: Song[];
  activeMoodColor: string;
}

const MusicPlayer: React.FC<MusicPlayerProps> = ({ songs, activeMoodColor }) => {
  const [currentSongIndex, setCurrentSongIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const currentSong = songs[currentSongIndex];

  if (!songs.length) return (
    <div className="flex flex-col items-center justify-center h-full p-8 text-center text-slate-400">
      <i className="fas fa-music text-4xl mb-4"></i>
      <p>No songs recommended yet. Analyze your mood to start!</p>
    </div>
  );

  return (
    <div className="flex flex-col h-full">
      <div className="flex-1 overflow-y-auto pr-2 space-y-4 mb-6 custom-scrollbar">
        {songs.map((song, idx) => (
          <div
            key={song.id}
            onClick={() => { setCurrentSongIndex(idx); setIsPlaying(true); }}
            className={`flex items-center gap-4 p-3 rounded-xl cursor-pointer transition-all ${
              currentSongIndex === idx 
                ? 'bg-white/10 shadow-lg border-l-4' 
                : 'hover:bg-white/5'
            }`}
            style={{ borderLeftColor: currentSongIndex === idx ? activeMoodColor : 'transparent' }}
          >
            <img src={song.coverUrl} className="w-14 h-14 rounded-lg object-cover" alt={song.title} />
            <div className="flex-1 min-w-0">
              <h4 className="font-semibold text-white truncate">{song.title}</h4>
              <p className="text-sm text-slate-400 truncate">{song.artist}</p>
            </div>
            <div className="text-slate-500 text-xs">
               <span className="bg-slate-800 px-2 py-1 rounded">{song.genre}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Now Playing Bar */}
      <div className="glass rounded-2xl p-4 mt-auto">
        <div className="flex items-center gap-4 mb-4">
          <img 
            src={currentSong.coverUrl} 
            className={`w-12 h-12 rounded-lg object-cover ${isPlaying ? 'animate-[spin_10s_linear_infinite]' : ''}`} 
            alt="Current" 
          />
          <div className="min-w-0">
            <h5 className="font-bold text-sm text-white truncate">{currentSong.title}</h5>
            <p className="text-xs text-slate-400 truncate">{currentSong.artist}</p>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <div className="w-full bg-slate-700 h-1 rounded-full overflow-hidden">
             <div 
               className="h-full bg-white transition-all duration-300" 
               style={{ width: isPlaying ? '35%' : '0%', backgroundColor: activeMoodColor }}
             ></div>
          </div>
          
          <div className="flex items-center justify-between">
            <button className="text-slate-400 hover:text-white"><i className="fas fa-random"></i></button>
            <div className="flex items-center gap-6">
              <button 
                onClick={() => setCurrentSongIndex(prev => (prev > 0 ? prev - 1 : songs.length - 1))}
                className="text-white hover:text-indigo-400 transition"
              >
                <i className="fas fa-step-backward text-xl"></i>
              </button>
              <button 
                onClick={() => setIsPlaying(!isPlaying)}
                className="w-12 h-12 rounded-full flex items-center justify-center text-slate-900 transition transform hover:scale-110"
                style={{ backgroundColor: activeMoodColor || '#4f46e5' }}
              >
                <i className={`fas ${isPlaying ? 'fa-pause' : 'fa-play'} text-xl`}></i>
              </button>
              <button 
                onClick={() => setCurrentSongIndex(prev => (prev < songs.length - 1 ? prev + 1 : 0))}
                className="text-white hover:text-indigo-400 transition"
              >
                <i className="fas fa-step-forward text-xl"></i>
              </button>
            </div>
            <button className="text-slate-400 hover:text-white"><i className="fas fa-redo"></i></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MusicPlayer;
