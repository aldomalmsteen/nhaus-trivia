import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Medal, Crown, ArrowLeft, Users, Zap, Building2, Radio } from 'lucide-react';
import { supabase } from '../utils/supabase';
import { CATEGORY_LOGOS } from '../utils/constants';

export default function Leaderboard() {
  const navigate = useNavigate();
  const [topScores, setTopScores] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaderboard = async () => {
      try {
        const { data, error } = await supabase
          .from('leaderboard')
          .select('player_name, score, category_played')
          .order('score', { ascending: false })
          .limit(10);
        
        if (error) throw error;
        setTopScores(data || []);
      } catch (err) {
        console.error("Error fetching leaderboard:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaderboard();

    // Auto-refresh every 5 seconds
    const interval = setInterval(fetchLeaderboard, 5000);
    return () => clearInterval(interval);
  }, []);

  const handlePlayAgain = () => {
    localStorage.removeItem('trivia_score');
    localStorage.removeItem('trivia_category');
    navigate('/');
  };

  const getRankIcon = (index) => {
    if (index === 0) return <div className="p-2 bg-amber-400 rounded-lg shadow-[0_0_15px_rgba(251,191,36,0.5)]"><Crown size={24} className="text-slate-900" /></div>;
    if (index === 1) return <div className="p-2 bg-slate-300 rounded-lg shadow-[0_0_15px_rgba(203,213,225,0.5)]"><Medal size={24} className="text-slate-900" /></div>;
    if (index === 2) return <div className="p-2 bg-amber-600 rounded-lg shadow-[0_0_15px_rgba(217,119,6,0.5)]"><Medal size={24} className="text-slate-900" /></div>;
    return <span className="text-lg font-black text-slate-500 w-10 text-center">{index + 1}</span>;
  };

  return (
    <div className="flex-1 flex flex-col items-center py-12 px-6 w-full max-w-5xl mx-auto space-y-12">
      <div className="w-full flex flex-col md:flex-row justify-between items-end gap-8">
        <div className="space-y-4 text-center md:text-left">
           <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-400 hover:text-emerald-400 font-bold transition-colors group mb-2 mx-auto md:mx-0"
          >
            <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" /> VOLVER
          </button>
          <h1 className="text-5xl md:text-7xl font-black text-white leading-none">
            RANKING <span className="text-gradient">GLOBAL</span>
          </h1>
          <div className="flex items-center gap-3 justify-center md:justify-start">
            <p className="text-xl text-slate-400 font-medium">Los mejores 10 puntajes de toda la plataforma.</p>
            <div className="flex items-center gap-1.5 px-2 py-1 bg-rose-500/10 border border-rose-500/20 rounded-md text-rose-400 text-[10px] font-black uppercase tracking-widest">
              <Radio size={12} className="animate-pulse" />
              En Vivo
            </div>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="text-right hidden md:block">
            <p className="text-xs font-black text-slate-500 uppercase tracking-widest">Total Jugadores</p>
            <p className="text-2xl font-black text-white">2.4k+</p>
          </div>
          <div className="w-16 h-16 glass-card rounded-2xl flex items-center justify-center text-emerald-400">
             <Users size={32} />
          </div>
        </div>
      </div>

      <div className="w-full glass-card rounded-[2.5rem] overflow-hidden relative">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-emerald-500 to-cyan-500 opacity-50" />
        
        {loading ? (
          <div className="p-24 text-center flex flex-col items-center gap-4">
             <div className="w-12 h-12 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin" />
             <span className="text-xl font-bold text-slate-400">CARGANDO POSICIONES...</span>
          </div>
        ) : topScores.length === 0 ? (
          <div className="p-24 text-center space-y-6">
             <div className="w-20 h-20 bg-slate-800 rounded-3xl flex items-center justify-center mx-auto text-slate-600">
               <Trophy size={40} />
             </div>
             <p className="text-2xl font-bold text-slate-400">Aún no hay puntajes. ¡Sé el primero en conquistar la cima!</p>
             <button onClick={handlePlayAgain} className="btn-premium">JUGAR AHORA</button>
          </div>
        ) : (
          <div className="flex flex-col">
            {/* Header */}
            <div className="grid grid-cols-12 gap-4 p-8 bg-slate-900/50 border-b border-slate-800 text-slate-500 font-black text-xs uppercase tracking-[0.3em]">
              <div className="col-span-2 text-center">Pos</div>
              <div className="col-span-6 md:col-span-5">Jugador</div>
              <div className="hidden md:col-span-3 md:block">Categoría</div>
              <div className="col-span-4 md:col-span-2 text-right">Puntaje</div>
            </div>
            
            {/* Rows */}
            <div className="divide-y divide-slate-800/50">
              {topScores.map((score, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className={`grid grid-cols-12 gap-4 p-6 md:p-8 items-center transition-all hover:bg-slate-800/30 group ${
                    idx === 0 ? 'bg-emerald-500/5' : ''
                  }`}
                >
                  <div className="col-span-2 flex justify-center items-center">
                    {getRankIcon(idx)}
                  </div>
                  <div className="col-span-6 md:col-span-5 flex flex-col">
                    <span className={`text-xl md:text-2xl font-black truncate transition-colors ${idx === 0 ? 'text-emerald-400' : 'text-slate-100'}`}>
                      {score.player_name}
                    </span>
                    <span className="md:hidden text-xs font-bold text-slate-500 uppercase tracking-widest mt-1">
                      {score.category_played}
                    </span>
                  </div>
                  <div className="hidden md:col-span-3 md:flex items-center gap-3">
                    <div className="w-8 h-8 rounded bg-white flex items-center justify-center p-1 border border-white/20 overflow-hidden shrink-0 shadow-sm">
                      {CATEGORY_LOGOS[score.category_played] ? (
                        <img src={`/logos/${CATEGORY_LOGOS[score.category_played]}`} alt={score.category_played} className="w-full h-full object-contain" />
                      ) : (
                        <Building2 size={14} className="text-slate-500" />
                      )}
                    </div>
                    <span className="text-slate-400 font-bold uppercase text-xs tracking-widest truncate">
                      {score.category_played}
                    </span>
                  </div>
                  <div className="col-span-4 md:col-span-2 text-right">
                    <div className="flex flex-col items-end">
                       <span className={`text-2xl md:text-3xl font-black tabular-nums ${idx === 0 ? 'text-emerald-400' : 'text-white'}`}>
                        {score.score.toLocaleString()}
                      </span>
                      {idx < 3 && (
                        <div className="flex items-center gap-1 text-[10px] font-black text-amber-500 uppercase tracking-tighter mt-1">
                           <Zap size={10} className="fill-current" /> ELITE
                        </div>
                      )}
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="w-full flex flex-col md:flex-row items-center justify-center gap-8">
        <button
          onClick={handlePlayAgain}
          className="btn-premium px-12 py-6 text-2xl group flex items-center gap-4"
        >
          <RotateCcw className="group-hover:rotate-180 transition-transform duration-500" />
          NUEVA PARTIDA
        </button>
      </div>

      <p className="text-slate-600 font-bold text-xs uppercase tracking-[0.4em] text-center pt-8">
        NHaus Trivia System v2.0 • Data Secured by Supabase
      </p>
    </div>
  );
}

const RotateCcw = ({ className }) => (
  <svg className={className} width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"><path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8"/><path d="M3 3v5h5"/></svg>
);
