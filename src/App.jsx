import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useEffect, useState } from 'react';
import Home from './pages/Home';
import CategorySelection from './pages/CategorySelection';
import Game from './pages/Game';
import GameOver from './pages/GameOver';
import Leaderboard from './pages/Leaderboard';
import Admin from './pages/Admin';
import { CATEGORY_LOGOS } from './utils/constants';
import { useAudio } from './contexts/AudioContext';
import { Volume2, VolumeX, Maximize, Minimize } from 'lucide-react';

function App() {
  const { isMuted, toggleMute } = useAudio();
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen().catch(err => {
        console.log(`Error attempting to enable fullscreen: ${err.message}`);
      });
      setIsFullscreen(true);
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
        setIsFullscreen(false);
      }
    }
  };

  useEffect(() => {
    // Preload logos
    Object.values(CATEGORY_LOGOS).forEach(logoName => {
      const img = new Image();
      img.src = `/logos/${logoName}`;
    });
  }, []);

  return (
    <Router>
      <div className="min-h-[100dvh] w-full flex flex-col items-center relative overflow-x-hidden bg-[#020617] bg-mesh">
        {/* Background Music */}
        <audio
          src="/audio/bgm.mp3"
          autoPlay
          loop
          muted={isMuted}
          onCanPlay={(e) => e.target.volume = 0.1}
        />

        {/* Global Controls */}
        <div className="absolute top-4 right-4 md:top-6 md:right-6 z-50 flex items-center gap-2">
          <button 
            onClick={toggleFullscreen}
            className="p-3 glass-card rounded-full hover:scale-110 active:scale-95 transition-all shadow-lg"
            title="Pantalla Completa"
          >
            {isFullscreen ? <Minimize size={20} className="text-slate-400" /> : <Maximize size={20} className="text-slate-400 hover:text-white" />}
          </button>
          <button 
            onClick={toggleMute}
            className="p-3 glass-card rounded-full hover:scale-110 active:scale-95 transition-all shadow-lg"
            title="Silenciar Audio"
          >
            {isMuted ? <VolumeX size={20} className="text-slate-400" /> : <Volume2 size={20} className="text-emerald-400" />}
          </button>
        </div>

        {/* Main Header Logo */}
        <div className="w-full flex justify-center py-3 md:py-8 shrink-0">
          <img
            src="/logos/Logotipo INHAUS.png"
            alt="INHAUS Logo"
            className="h-8 md:h-20 w-auto object-contain drop-shadow-2xl"
          />
        </div>

        <div className="flex-1 w-full overflow-y-auto overflow-x-hidden flex flex-col items-center">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/categories" element={<CategorySelection />} />
            <Route path="/game" element={<Game />} />
            <Route path="/game-over" element={<GameOver />} />
            <Route path="/leaderboard" element={<Leaderboard />} />
            <Route path="/admin" element={<Admin />} />
          </Routes>
        </div>

        {/* Footer */}
        <footer className="w-full bg-slate-950/40 backdrop-blur-md border-t border-white/5 py-3 md:py-4 px-4 md:px-12 shrink-0">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 md:gap-4">
            <div className="flex items-center gap-4 md:gap-6">
              <img
                src="/logos/Logotipo INHAUS.png"
                alt="INHAUS"
                className="h-4 md:h-8 w-auto grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all"
              />
              <div className="h-4 w-[1px] bg-white/10 hidden md:block" />
              <img
                src="/logos/Aumenta Logo.webp"
                alt="Aumenta"
                className="h-4 md:h-8 w-auto grayscale opacity-50 hover:grayscale-0 hover:opacity-100 transition-all"
              />
            </div>

            <div className="text-center md:text-right space-y-0.5">
              <p className="text-[9px] md:text-xs font-black text-emerald-400 uppercase tracking-widest">
                Speed Dating de Talento
              </p>
              <p className="text-[8px] md:text-[10px] text-slate-500 font-medium max-w-md ml-auto uppercase tracking-wider leading-relaxed hidden md:block">
                Experiencias diseñadas para convertir presencia en conexión real.
              </p>
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}

export default App;
