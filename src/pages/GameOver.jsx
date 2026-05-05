import { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, RotateCcw, BarChart3, Star, Share2, Building2 } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { CATEGORY_LOGOS } from '../utils/constants';
import confetti from 'canvas-confetti';

export default function GameOver() {
  const navigate = useNavigate();
  const score = parseInt(localStorage.getItem('trivia_score')) || 0;
  const playerName = localStorage.getItem('trivia_playerName');
  const category = localStorage.getItem('trivia_category');
  const avatar = localStorage.getItem('trivia_avatar') || '👤';
  const wrongQuestions = JSON.parse(localStorage.getItem('trivia_wrongQuestions') || '[]');
  
  const [isSaving, setIsSaving] = useState(true);
  const [showErrors, setShowErrors] = useState(false);
  const hasSaved = useRef(false);

  useEffect(() => {
    if (!playerName || !category) {
      navigate('/');
      return;
    }

    if (hasSaved.current) return;
    hasSaved.current = true;

    const saveScore = async () => {
      try {
        const { error } = await supabase
          .from('leaderboard')
          .insert([
            { player_name: playerName, score: score, category_played: category }
          ]);
        
        if (error) console.error("Error saving score:", error);
      } catch (err) {
        console.error("Exception saving score:", err);
      } finally {
        setIsSaving(false);
      }
    };

    saveScore();

    // Trigger confetti
    const duration = 3 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const randomInRange = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function() {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 } });
      confetti({ ...defaults, particleCount, origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 } });
    }, 250);
  }, [playerName, score, category, navigate]);

  return (
    <div className="flex-1 flex flex-col items-center justify-center py-4 md:py-12 px-4 md:px-6 w-full max-w-4xl mx-auto">
      <motion.div 
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        className="w-full glass-card p-6 md:p-20 rounded-[2.5rem] md:rounded-[4rem] text-center space-y-8 md:space-y-12 relative overflow-hidden"
      >
        {/* Background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-emerald-500/10 blur-[120px] pointer-events-none" />

        <div className="space-y-6 relative">
          <motion.div
            initial={{ rotate: -15, scale: 0 }}
            animate={{ rotate: 0, scale: 1 }}
            transition={{ type: "spring", damping: 10, delay: 0.2 }}
            className="w-24 h-24 bg-gradient-to-br from-amber-400 to-orange-500 rounded-3xl shadow-[0_0_50px_rgba(251,191,36,0.3)] flex items-center justify-center mx-auto mb-8 relative"
          >
            <div className="absolute -top-4 -left-4 bg-emerald-500 rounded-2xl w-12 h-12 flex items-center justify-center text-3xl shadow-xl z-20 border-4 border-slate-900">
              {avatar}
            </div>
            <Trophy size={48} className="text-white" />
          </motion.div>

          <h1 className="text-4xl md:text-8xl font-black text-white leading-none">
            ¡DESAFÍO <span className="text-gradient">COMPLETO!</span>
          </h1>
          
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 text-xl text-slate-400 font-medium">
            <span className="flex items-center gap-2 px-4 py-2 bg-slate-900/50 rounded-full border border-slate-800">
              <Star size={18} className="text-amber-400 fill-amber-400" />
              {playerName}
            </span>
            <div className="hidden md:block w-2 h-2 rounded-full bg-slate-700" />
            <span className="flex items-center gap-3 px-4 py-2 bg-slate-900/50 rounded-full border border-slate-800">
              <div className="w-8 h-8 rounded bg-white flex items-center justify-center p-1 overflow-hidden shadow-sm">
                {CATEGORY_LOGOS[category] ? (
                  <img src={`/logos/${CATEGORY_LOGOS[category]}`} alt={category} className="w-full h-full object-contain" />
                ) : (
                  <Building2 size={12} className="text-slate-500" />
                )}
              </div>
              {category}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="glass-card p-4 md:p-8 rounded-3xl bg-slate-950/40 border-emerald-500/20">
            <p className="text-[10px] md:text-xs font-black text-slate-500 uppercase tracking-[0.3em] mb-2">Puntuación Total</p>
            <p className="text-5xl md:text-7xl font-black text-white tabular-nums drop-shadow-[0_0_30px_rgba(16,185,129,0.2)]">
              {score.toLocaleString()}
            </p>
          </div>
          
          <div className="glass-card p-8 rounded-3xl bg-slate-950/40 border-cyan-500/20 flex flex-col justify-center items-center">
             <p className="text-xs font-black text-slate-500 uppercase tracking-[0.3em] mb-4">Estado del Servidor</p>
             {isSaving ? (
               <div className="flex items-center gap-3 text-cyan-400">
                 <div className="w-4 h-4 border-2 border-cyan-400 border-t-transparent rounded-full animate-spin" />
                 <span className="font-bold">GUARDANDO...</span>
               </div>
             ) : (
               <div className="flex items-center gap-2 text-emerald-400 font-bold">
                 <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                 PUNTUACIÓN REGISTRADA
               </div>
             )}
          </div>
        </div>

        <div className="flex flex-col md:flex-row gap-6 pt-8">
          <button
            onClick={() => navigate('/leaderboard')}
            className="btn-premium flex-1 flex items-center justify-center gap-3 bg-gradient-to-r from-blue-500 to-indigo-500 text-white text-sm md:text-xl py-3 md:py-4"
          >
            <BarChart3 size={20} /> VER RANKING GLOBAL
          </button>
          
          <button
            onClick={() => navigate('/categories')}
            className="flex-1 px-8 py-4 rounded-2xl font-black text-xl bg-slate-800 text-slate-200 border-2 border-slate-700 hover:bg-slate-700 hover:border-slate-600 transition-all flex items-center justify-center gap-3"
          >
            <RotateCcw /> REINTENTAR
          </button>
        </div>

        {wrongQuestions.length > 0 && (
          <div className="pt-4">
            <button
              onClick={() => setShowErrors(!showErrors)}
              className="text-slate-400 hover:text-white font-bold underline transition-colors"
            >
              {showErrors ? "Ocultar Errores" : `Ver los ${wrongQuestions.length} errores`}
            </button>
          </div>
        )}

        {showErrors && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            className="text-left space-y-6 pt-6 border-t border-slate-800"
          >
            {wrongQuestions.map((q, i) => (
              <div key={i} className="glass-card p-6 rounded-2xl bg-slate-950/30">
                <p className="font-bold text-white mb-3">{q.pregunta}</p>
                <div className="space-y-2">
                  <div className="text-rose-400 text-sm">
                    ❌ Tu respuesta: <span className="font-bold">{q.opciones[q.selected]}</span>
                  </div>
                  <div className="text-emerald-400 text-sm">
                    ✅ Correcta: <span className="font-bold">{q.opciones[q.respuesta_correcta]}</span>
                  </div>
                </div>
              </div>
            ))}
          </motion.div>
        )}

        <div className="pt-6">
           <button className="flex items-center gap-2 text-slate-500 hover:text-slate-300 font-bold transition-colors mx-auto text-sm">
             <Share2 size={16} /> COMPARTIR RESULTADOS
           </button>
        </div>
      </motion.div>
    </div>
  );
}
