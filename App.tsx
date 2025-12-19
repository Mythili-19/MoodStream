
import React, { useState, useCallback, useEffect } from 'react';
import { DetectionMode, MoodAnalysis, Song } from './types';
import { gemini } from './services/geminiService';
import CameraModule from './components/CameraModule';
import MusicPlayer from './components/MusicPlayer';

const App: React.FC = () => {
  const [mode, setMode] = useState<DetectionMode>(DetectionMode.TEXT);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [textInput, setTextInput] = useState('');
  const [analysis, setAnalysis] = useState<MoodAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleMoodDetection = async (input: string | { data: string; mimeType: string }) => {
    setIsAnalyzing(true);
    setError(null);
    try {
      const result = await gemini.analyzeMood(input);
      setAnalysis(result);
    } catch (err) {
      console.error(err);
      setError("Failed to analyze mood. Please try again.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const onCameraCapture = (base64: string) => {
    handleMoodDetection({ data: base64, mimeType: 'image/jpeg' });
  };

  const onTextSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (textInput.trim()) {
      handleMoodDetection(textInput);
    }
  };

  const bgStyle = analysis 
    ? { backgroundColor: `${analysis.color}22` }
    : { backgroundColor: '#0f172a' };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-1000" style={bgStyle}>
      {/* Dynamic Background Glow */}
      {analysis && (
        <div 
          className="fixed inset-0 pointer-events-none opacity-20 blur-[120px]"
          style={{ 
            background: `radial-gradient(circle at 50% 50%, ${analysis.color}, transparent 60%)` 
          }}
        />
      )}

      {/* Header */}
      <header className="glass sticky top-0 z-50 px-6 py-4 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <i className="fas fa-headphones-alt text-white"></i>
          </div>
          <h1 className="text-xl font-bold tracking-tight">MoodStream <span className="text-indigo-400">AI</span></h1>
        </div>
        <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-400">
          <a href="#" className="text-white hover:text-indigo-400 transition">Dashboard</a>
          <a href="#" className="hover:text-indigo-400 transition">Discover</a>
          <a href="#" className="hover:text-indigo-400 transition">Community</a>
        </nav>
        <div className="flex items-center gap-4">
          <button className="w-10 h-10 rounded-full border border-white/10 flex items-center justify-center hover:bg-white/5 transition">
             <i className="fas fa-bell"></i>
          </button>
          <div className="w-10 h-10 rounded-full bg-slate-800 border border-white/10 overflow-hidden">
            <img src="https://picsum.photos/seed/user/100/100" alt="Avatar" />
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl mx-auto w-full p-4 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Column: Input Methods */}
        <div className="lg:col-span-7 space-y-6">
          <div className="glass rounded-3xl p-6 md:p-8 space-y-8">
            <div className="space-y-2">
              <h2 className="text-3xl font-bold">How are you feeling?</h2>
              <p className="text-slate-400">Choose a method to detect your current mood.</p>
            </div>

            {/* Mode Switcher */}
            <div className="flex p-1 bg-slate-900/50 rounded-2xl border border-white/5">
              {[
                { id: DetectionMode.TEXT, icon: 'fa-keyboard', label: 'Text' },
                { id: DetectionMode.CAMERA, icon: 'fa-video', label: 'Face' },
                { id: DetectionMode.VOICE, icon: 'fa-microphone', label: 'Voice' }
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => setMode(m.id as DetectionMode)}
                  className={`flex-1 py-3 px-4 rounded-xl flex items-center justify-center gap-2 transition-all font-medium ${
                    mode === m.id 
                      ? 'bg-indigo-600 text-white shadow-lg' 
                      : 'text-slate-400 hover:bg-white/5'
                  }`}
                >
                  <i className={`fas ${m.icon}`}></i>
                  {m.label}
                </button>
              ))}
            </div>

            {/* Input Areas */}
            <div className="min-h-[300px] flex items-center justify-center">
              {mode === DetectionMode.TEXT && (
                <form onSubmit={onTextSubmit} className="w-full space-y-4">
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Type about your day, your thoughts, or just a few words..."
                    className="w-full h-48 bg-slate-800/50 border border-white/10 rounded-2xl p-4 focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none resize-none transition-all placeholder:text-slate-600"
                  />
                  <button
                    type="submit"
                    disabled={isAnalyzing || !textInput.trim()}
                    className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-700 py-4 rounded-2xl font-bold shadow-xl shadow-indigo-500/20 transform transition active:scale-95 flex items-center justify-center gap-3"
                  >
                    {isAnalyzing ? (
                      <><i className="fas fa-circle-notch animate-spin"></i> Analyzing Mood...</>
                    ) : (
                      <><i className="fas fa-magic"></i> Generate Personalized Playlist</>
                    )}
                  </button>
                </form>
              )}

              {mode === DetectionMode.CAMERA && (
                <div className="w-full">
                  <CameraModule onCapture={onCameraCapture} isAnalyzing={isAnalyzing} />
                  <p className="text-center text-sm text-slate-500 mt-4">
                    <i className="fas fa-info-circle mr-1"></i> 
                    We'll analyze your expression to pick the perfect track.
                  </p>
                </div>
              )}

              {mode === DetectionMode.VOICE && (
                <div className="flex flex-col items-center gap-6 text-center py-10">
                   <div className="w-24 h-24 rounded-full bg-indigo-600/20 flex items-center justify-center animate-pulse">
                      <div className="w-16 h-16 rounded-full bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/50">
                        <i className="fas fa-microphone text-3xl text-white"></i>
                      </div>
                   </div>
                   <div className="space-y-2">
                     <h3 className="text-xl font-bold">Voice Emotion Detection</h3>
                     <p className="text-slate-400 max-w-xs">Analysis of pitch and tone for real-time empathy.</p>
                   </div>
                   <button className="bg-white/5 border border-white/10 hover:bg-white/10 px-8 py-3 rounded-full font-medium transition">
                      Start Voice Analysis
                   </button>
                   <p className="text-xs text-slate-500 italic">(Coming soon: Full Live API integration)</p>
                </div>
              )}
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl flex items-center gap-3">
                <i className="fas fa-exclamation-triangle"></i>
                {error}
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Recommendations & Playback */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          <div className="glass rounded-3xl p-6 flex flex-col h-full min-h-[600px]">
            {analysis ? (
              <>
                <div className="flex items-start justify-between mb-8">
                  <div>
                    <span 
                      className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest text-white mb-2 inline-block"
                      style={{ backgroundColor: analysis.color }}
                    >
                      {analysis.mood}
                    </span>
                    <h3 className="text-2xl font-bold">Mood Report</h3>
                  </div>
                  <div 
                    className="w-12 h-12 rounded-full flex items-center justify-center"
                    style={{ backgroundColor: `${analysis.color}33`, color: analysis.color }}
                  >
                    <i className="fas fa-chart-pie text-xl"></i>
                  </div>
                </div>
                
                <p className="text-slate-300 leading-relaxed mb-8 italic">
                  "{analysis.description}"
                </p>

                <div className="flex-1">
                  <MusicPlayer songs={analysis.recommendations} activeMoodColor={analysis.color} />
                </div>
              </>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-center p-8 space-y-6">
                <div className="w-32 h-32 bg-slate-800/50 rounded-full flex items-center justify-center border-4 border-dashed border-slate-700">
                  <i className="fas fa-compact-disc text-5xl text-slate-600 animate-spin-slow"></i>
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-bold">Waiting for Vibes</h3>
                  <p className="text-slate-500 text-sm">
                    Start by describing how you feel or letting our AI see your expression.
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Stats/Extras */}
          <div className="glass rounded-3xl p-6 flex items-center gap-4">
             <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
                <i className="fas fa-brain text-white"></i>
             </div>
             <div>
               <h4 className="font-bold text-sm">AI Training Status</h4>
               <p className="text-xs text-slate-400">Personalizing recommendations... 88%</p>
             </div>
             <div className="ml-auto flex items-center gap-1 text-indigo-400">
                <div className="w-1 h-3 bg-current rounded-full animate-[bounce_1s_infinite_0.1s]"></div>
                <div className="w-1 h-5 bg-current rounded-full animate-[bounce_1s_infinite_0.2s]"></div>
                <div className="w-1 h-4 bg-current rounded-full animate-[bounce_1s_infinite_0.3s]"></div>
             </div>
          </div>
        </div>
      </main>

      <footer className="mt-auto py-8 px-6 text-center text-slate-500 text-sm border-t border-white/5 bg-slate-950/50">
        <p>&copy; 2025 MoodStream AI. Built with Gemini 2.5/3.0 & React.</p>
      </footer>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.1); border-radius: 10px; }
        @keyframes spin-slow { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .animate-spin-slow { animation: spin-slow 15s linear infinite; }
      `}</style>
    </div>
  );
};

export default App;
