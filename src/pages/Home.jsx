import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Trophy, ArrowRight, BarChart3, QrCode, X } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';

export default function Home() {
  const [playerName, setPlayerName] = useState('');
  const [selectedAvatar, setSelectedAvatar] = useState('👤');
  const [showQR, setShowQR] = useState(false);
  const navigate = useNavigate();

  const avatars = ['👤', '🚀', '🔥', '💎', '🎮', '💡', '🌟', '🏆', '👾', '🤖'];

  const handleStart = (e) => {
    e.preventDefault();
    if (playerName.trim() === '') return;

    localStorage.setItem('trivia_playerName', playerName.trim());
    localStorage.setItem('trivia_avatar', selectedAvatar);
    navigate('/categories');
  };

  return (
    <div className="flex-1 flex flex-col items-center justify-center p-4 w-full max-w-4xl mx-auto h-full">
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="w-full text-center space-y-4 md:space-y-8"
      >
        <div className="space-y-3 md:space-y-6">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] md:text-sm font-bold uppercase tracking-widest mx-auto"
          >
            <Trophy size={14} />
            Speed Dating de Talento
          </motion.div>

          <h1 className="text-5xl md:text-8xl font-black tracking-tight leading-none">
            <span className="block text-white">TRIVIA</span>
            <span className="text-gradient">QUIZZ</span>
          </h1>

          <p className="text-base md:text-xl text-slate-400 max-w-2xl mx-auto font-medium px-4">
            Demuestra tu conocimiento sobre las empresas más importantes en este desafío interactivo.
          </p>
        </div>

        <motion.form
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          onSubmit={handleStart}
          className="glass-card p-6 md:p-10 rounded-[2rem] w-full max-w-xl mx-auto space-y-6 relative overflow-hidden group"
        >
          {/* Decorative element */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-3xl -mr-16 -mt-16 group-hover:bg-emerald-500/20 transition-colors" />

          <div className="space-y-3 text-left relative">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
              Elige tu Avatar
            </label>
            <div className="grid grid-cols-5 md:grid-cols-10 gap-2">
              {avatars.map(avatar => (
                <button
                  key={avatar}
                  type="button"
                  onClick={() => setSelectedAvatar(avatar)}
                  className={`text-xl md:text-2xl w-9 h-9 md:w-11 md:h-11 flex items-center justify-center rounded-xl transition-all ${
                    selectedAvatar === avatar 
                      ? 'bg-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.4)] scale-110' 
                      : 'bg-slate-900/50 hover:bg-slate-800'
                  }`}
                >
                  {avatar}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-3 text-left relative">
            <label htmlFor="playerName" className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
              Ingresa tu nombre
            </label>
            <input
              id="playerName"
              type="text"
              value={playerName}
              onChange={(e) => setPlayerName(e.target.value)}
              placeholder="Ej: Alex Smith"
              className="input-premium text-xl md:text-2xl font-bold py-3 px-5"
              autoComplete="off"
              maxLength={20}
              required
            />
          </div>

          <button
            type="submit"
            disabled={!playerName.trim()}
            className="btn-premium w-full flex items-center justify-center gap-3 group/btn py-3 md:py-4 mb-4"
          >
            COMENZAR DESAFÍO
            <ArrowRight size={18} className="group-hover/btn:translate-x-1 transition-transform" />
          </button>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mt-4">
            <button
              type="button"
              onClick={() => navigate('/leaderboard')}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 glass-card border border-emerald-500/30 text-emerald-400 font-bold rounded-2xl hover:bg-emerald-500/10 transition-colors"
            >
              <BarChart3 size={18} />
              <span className="text-sm">VER RANKING</span>
            </button>
            
            <button
              type="button"
              onClick={() => setShowQR(true)}
              className="w-full flex items-center justify-center gap-2 py-3 px-4 glass-card border border-cyan-500/30 text-cyan-400 font-bold rounded-2xl hover:bg-cyan-500/10 transition-colors"
            >
              <QrCode size={18} />
              <span className="text-sm">JUGAR EN MÓVIL</span>
            </button>
          </div>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="flex justify-center items-center gap-4 md:gap-8 text-slate-500 font-bold text-[10px] uppercase tracking-[0.2em]"
        >
          <span>8 Empresas</span>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
          <span>800 Preguntas</span>
          <div className="w-1 h-1 rounded-full bg-slate-700" />
          <span>Ranking Global</span>
        </motion.div>
      </motion.div>

      {/* Modal QR Code */}
      <AnimatePresence>
        {showQR && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="relative bg-slate-900 border border-slate-700 rounded-3xl p-8 max-w-sm w-full text-center shadow-2xl flex flex-col items-center"
            >
              <button 
                onClick={() => setShowQR(false)}
                className="absolute top-4 right-4 text-slate-400 hover:text-white transition-colors bg-slate-800 p-2 rounded-full"
              >
                <X size={20} />
              </button>
              
              <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 text-cyan-400 flex items-center justify-center mb-4">
                <QrCode size={32} />
              </div>
              
              <h3 className="text-2xl font-black text-white mb-2">Escanea y Juega</h3>
              <p className="text-slate-400 text-sm mb-6">Apunta la cámara de tu celular a este código para jugar desde tu dispositivo.</p>
              
              <div className="bg-white p-4 rounded-2xl shadow-inner shadow-slate-200">
                <QRCodeSVG 
                  value={window.location.origin} 
                  size={200}
                  level="H"
                  bgColor="#ffffff"
                  fgColor="#020617"
                />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
