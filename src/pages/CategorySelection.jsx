import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { LayoutGrid, Building2, ChevronLeft, Dices, Sparkles } from 'lucide-react';
import questionsData from '../data/questions.json';
import { CATEGORY_LOGOS } from '../utils/constants';

export default function CategorySelection() {
  const navigate = useNavigate();
  const categories = Object.keys(questionsData);
  const [randomizingCategory, setRandomizingCategory] = useState(null);
  const [isRandomizing, setIsRandomizing] = useState(false);

  const handleSelectCategory = (category) => {
    localStorage.setItem('trivia_category', category);
    navigate('/game');
  };

  const handleRandomSelect = () => {
    if (isRandomizing) return;
    setIsRandomizing(true);
    
    let currentIdx = 0;
    let cycles = 0;
    const targetCycles = 2; // Da dos vueltas completas
    const targetWinner = Math.floor(Math.random() * categories.length);
    
    const interval = setInterval(() => {
      setRandomizingCategory(categories[currentIdx]);
      
      currentIdx++;
      if (currentIdx >= categories.length) {
        currentIdx = 0;
        cycles++;
      }

      // Stop condition: Reached target cycles and landed on the winner
      if (cycles >= targetCycles && currentIdx === targetWinner) {
        clearInterval(interval);
        setTimeout(() => {
          handleSelectCategory(categories[targetWinner]);
        }, 1200); // Pausa más larga para que el ganador sea visible
      }
    }, 150); // Más lento y fluido
  };

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: { y: 0, opacity: 1 }
  };

  return (
    <div className="flex-1 flex flex-col items-center py-6 px-6 w-full max-w-7xl mx-auto space-y-6">
      <div className="w-full flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-center md:text-left">
          <button 
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-slate-400 hover:text-emerald-400 font-bold transition-colors mb-2 mx-auto md:mx-0 text-sm"
          >
            <ChevronLeft size={16} /> VOLVER
          </button>
          <h2 className="text-3xl md:text-6xl font-black text-white leading-tight">
            Selecciona una <span className="text-gradient">Empresa</span>
          </h2>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleRandomSelect}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-600 rounded-xl text-slate-950 font-black text-[10px] md:text-xs uppercase tracking-widest hover:scale-105 active:scale-95 transition-all shadow-[0_0_20px_rgba(245,158,11,0.3)] hover:shadow-[0_0_30px_rgba(245,158,11,0.5)]"
          >
            <Dices size={18} />
            Sorteo Aleatorio
            <Sparkles size={14} className="animate-pulse" />
          </button>

          <div className="hidden md:flex items-center gap-3 px-4 py-2 glass-card rounded-xl">
            <LayoutGrid size={18} className="text-emerald-400" />
            <span className="font-bold text-[10px] text-slate-300 uppercase tracking-widest">{categories.length} CATEGORÍAS</span>
          </div>
        </div>
      </div>

      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-2 lg:grid-cols-4 gap-4 w-full"
      >
        {categories.map((category) => (
          <motion.button
            key={category}
            variants={itemVariants}
            whileHover={!isRandomizing ? { y: -4, scale: 1.01 } : {}}
            whileTap={!isRandomizing ? { scale: 0.99 } : {}}
            onClick={() => !isRandomizing && handleSelectCategory(category)}
            disabled={isRandomizing}
            className={`group relative flex flex-col items-center justify-center p-6 glass-card rounded-2xl overflow-hidden transition-all text-center ${
              randomizingCategory === category 
                ? 'ring-4 ring-emerald-500 bg-emerald-500/20 glow-emerald scale-105 z-20' 
                : isRandomizing ? 'opacity-30' : 'hover:glow-emerald'
            }`}
          >
            {/* Background Glow */}
            <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-cyan-500/10 transition-colors" />
            
            <div className="relative z-10 space-y-4 w-full flex flex-col items-center">
              <div className="w-16 h-16 md:w-20 md:h-20 rounded-xl bg-white flex items-center justify-center p-3 shadow-xl transition-all duration-300 mx-auto border border-white/20 group-hover:border-emerald-500/50 overflow-hidden">
                {CATEGORY_LOGOS[category] ? (
                  <img 
                    src={`/logos/${CATEGORY_LOGOS[category]}`} 
                    alt={category} 
                    className="w-full h-full object-contain filter brightness-100 group-hover:scale-110 transition-transform duration-300"
                  />
                ) : (
                  <Building2 size={32} className="text-slate-400 group-hover:text-emerald-400" />
                )}
              </div>
              
              <div className="space-y-1">
                <h3 className="text-lg md:text-xl font-black text-white group-hover:text-gradient transition-all">
                  {category}
                </h3>
                <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                  100 Preguntas
                </p>
              </div>
            </div>
          </motion.button>
        ))}
      </motion.div>
    </div>
  );
}
