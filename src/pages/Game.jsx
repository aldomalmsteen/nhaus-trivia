import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, HeartCrack, Clock, Trophy, AlertCircle, Building2 } from 'lucide-react';
import questionsData from '../data/questions.json';
import { CATEGORY_LOGOS } from '../utils/constants';
import { useAudio } from '../contexts/AudioContext';

const TIMER_SECONDS = 20; // Increased slightly for better experience

// Audio cache to prevent re-instantiation and stuttering
const audioCache = {
  correct: new Audio('/audio/correct.mp3'),
  wrong: new Audio('/audio/wrong.mp3'),
  tick: new Audio('/audio/tick.mp3')
};
Object.values(audioCache).forEach(a => a.volume = 0.4);

const playSound = (type) => {
  const audio = audioCache[type];
  if (audio) {
    audio.currentTime = 0;
    audio.play().catch(e => console.log("Audio play blocked"));
  }
};

export default function Game() {
  const navigate = useNavigate();
  const { isMuted } = useAudio();
  const category = localStorage.getItem('trivia_category');
  const playerName = localStorage.getItem('trivia_playerName');
  const playerAvatar = localStorage.getItem('trivia_avatar') || '👤';

  useEffect(() => {
    // Sync global mute state with local audio elements
    Object.values(audioCache).forEach(a => a.muted = isMuted);
  }, [isMuted]);
    
  useEffect(() => {
    if (!category || !playerName) {
      navigate('/');
    }
  }, [category, playerName, navigate]);

  const [shuffledQuestions, setShuffledQuestions] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [streak, setStreak] = useState(0);
  const [lives, setLives] = useState(3);
  const [timeLeft, setTimeLeft] = useState(TIMER_SECONDS);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const [isScreenShaking, setIsScreenShaking] = useState(false);
  const [flashColor, setFlashColor] = useState(null);
  const [feedbackMsg, setFeedbackMsg] = useState('');
  const [lastScoreGain, setLastScoreGain] = useState(null);
  const [showMilestone, setShowMilestone] = useState(false);
  const [currentAvatar, setCurrentAvatar] = useState(playerAvatar);
  const [wrongQuestions, setWrongQuestions] = useState([]);
  const [showCheatWarning, setShowCheatWarning] = useState(false);
  const [lifelines, setLifelines] = useState({
    fiftyFifty: true,
    extraTime: true,
    skip: true
  });
  const [disabledOptions, setDisabledOptions] = useState([]);

  const triggerVibration = (pattern) => {
    if (navigator.vibrate && !isMuted) {
      try {
        navigator.vibrate(pattern);
      } catch (e) {
        // Ignorar si el navegador bloquea la vibración
      }
    }
  };

  const categoryQuestions = questionsData[category] || [];

  useEffect(() => {
    if (categoryQuestions.length > 0) {
      const shuffled = [...categoryQuestions].sort(() => Math.random() - 0.5);
      setShuffledQuestions(shuffled);
    }
  }, [category]);

  const question = shuffledQuestions[currentIndex];

  useEffect(() => {
    if (timeLeft === 0 && selectedAnswer === null) {
      handleAnswer(-1);
      return;
    }
    
    if (selectedAnswer !== null || lives === 0 || !question) return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 6 && prev > 0) {
          playSound('tick');
          triggerVibration(30);
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, selectedAnswer, lives, question]);

  // Anti-cheat system
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && timeLeft > 0 && selectedAnswer === null && lives > 0) {
        setShowCheatWarning(true);
        playSound('wrong');
        triggerVibration([200, 100, 200]);
        
        setTimeLeft(prev => {
          const newTime = prev - 5;
          return newTime < 0 ? 0 : newTime;
        });

        setTimeout(() => setShowCheatWarning(false), 2500);
      }
    };

    document.addEventListener("visibilitychange", handleVisibilityChange);
    return () => document.removeEventListener("visibilitychange", handleVisibilityChange);
  }, [timeLeft, selectedAnswer, lives]);

  const handleAnswer = (index) => {
    if (selectedAnswer !== null) return;
    
    setSelectedAnswer(index);
    const correct = index === question.respuesta_correcta;
    setIsCorrect(correct);

    if (correct) {
      playSound('correct');
      triggerVibration([50, 50, 50]);
      setFlashColor('rgba(16, 185, 129, 0.2)');
      setCurrentAvatar('🎉');
      const newStreak = streak + 1;
      setStreak(newStreak);
      
      if (newStreak > 0 && newStreak % 5 === 0) {
        setShowMilestone(true);
        setTimeout(() => setShowMilestone(false), 2000);
      }

      const msgs = ["¡Excelente!", "¡Increíble!", "¡Estás en racha!", "¡Nivel Dios!", "¡FUEGO ABSOLUTO!"];
      setFeedbackMsg(msgs[Math.min(Math.floor(newStreak / 2), msgs.length - 1)]);
      
      const multiplier = newStreak >= 5 ? 2 : newStreak >= 3 ? 1.5 : 1;
      const timeBonus = Math.floor(timeLeft * 15);
      const gain = Math.floor((1000 + timeBonus) * multiplier);
      setLastScoreGain(gain);
      setScore(prev => prev + gain);
    } else {
      playSound('wrong');
      triggerVibration([200, 100, 200]);
      setFlashColor('rgba(244, 63, 94, 0.2)');
      setCurrentAvatar('😵');
      setFeedbackMsg("¡Casi lo tienes!");
      setLastScoreGain(null);
      setStreak(0);
      setLives(prev => prev - 1);
      setIsScreenShaking(true);
      setTimeout(() => setIsScreenShaking(false), 500);
    }

    setTimeout(() => {
      setFlashColor(null);
      setFeedbackMsg('');
      setLastScoreGain(null);
      setCurrentAvatar(playerAvatar);
      const finalLives = lives - (correct ? 0 : 1);
      
      if (!correct && index !== -1) {
        setWrongQuestions(prev => [...prev, { ...question, selected: index }]);
      }

      if (finalLives <= 0 || currentIndex + 1 >= shuffledQuestions.length) {
        const finalScore = score + (correct ? (1000 + Math.floor(timeLeft * 15) + Math.min((streak + 1) * 100, 1000)) : 0);
        localStorage.setItem('trivia_score', finalScore);
        localStorage.setItem('trivia_wrongQuestions', JSON.stringify([...wrongQuestions, ...(!correct && index !== -1 ? [{ ...question, selected: index }] : [])]));
        navigate('/game-over');
      } else {
        setCurrentIndex(prev => prev + 1);
        setSelectedAnswer(null);
        setIsCorrect(null);
        setDisabledOptions([]);
        setTimeLeft(TIMER_SECONDS);
      }
    }, 1500);
  };

  const use5050 = () => {
    if (!lifelines.fiftyFifty || selectedAnswer !== null) return;
    const correctIdx = question.respuesta_correcta;
    const incorrectIndices = [0, 1, 2, 3].filter(i => i !== correctIdx);
    const toDisable = incorrectIndices.sort(() => Math.random() - 0.5).slice(0, 2);
    setDisabledOptions(toDisable);
    setLifelines(prev => ({ ...prev, fiftyFifty: false }));
    playSound('tick');
  };

  const useExtraTime = () => {
    if (!lifelines.extraTime || selectedAnswer !== null) return;
    setTimeLeft(prev => prev + 15);
    setLifelines(prev => ({ ...prev, extraTime: false }));
    playSound('tick');
  };

  const useSkip = () => {
    if (!lifelines.skip || selectedAnswer !== null) return;
    setLifelines(prev => ({ ...prev, skip: false }));
    playSound('correct');
    if (currentIndex + 1 >= shuffledQuestions.length) {
      localStorage.setItem('trivia_score', score);
      localStorage.setItem('trivia_wrongQuestions', JSON.stringify(wrongQuestions));
      navigate('/game-over');
    } else {
      setCurrentIndex(prev => prev + 1);
      setTimeLeft(TIMER_SECONDS);
    }
  };

  if (!question) return null;

  const timerColor = timeLeft <= 5 ? 'text-rose-500' : 'text-emerald-400';
  const timerProgress = (timeLeft / TIMER_SECONDS) * 100;
  const showResult = selectedAnswer !== null;
  const currentMultiplier = streak >= 5 ? 2 : streak >= 3 ? 1.5 : 1;

  return (
    <div className={`flex-1 flex flex-col items-center justify-center py-4 px-4 w-full max-w-5xl mx-auto gap-4 md:gap-6 transition-all duration-500 ${currentMultiplier > 1 ? 'shadow-[inset_0_0_100px_rgba(249,115,22,0.1)]' : ''}`}>
      
      {/* Anti-cheat Warning Overlay */}
      <AnimatePresence>
        {showCheatWarning && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-rose-950/90 backdrop-blur-md p-4"
          >
            <motion.div
              initial={{ scale: 0.8 }}
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: Infinity, duration: 0.5 }}
              className="text-center space-y-4"
            >
              <div className="text-7xl mb-4">🚨</div>
              <h2 className="text-4xl md:text-6xl font-black text-rose-500 uppercase">¡Ojo ahí!</h2>
              <p className="text-xl md:text-2xl text-white font-bold max-w-md mx-auto">
                Las trampas no están permitidas. Has perdido 5 segundos.
              </p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* HUD Premium */}
      <div className={`w-full grid grid-cols-3 items-center glass-card p-3 md:p-5 rounded-2xl relative overflow-hidden shrink-0 border transition-colors duration-500 ${currentMultiplier === 2 ? 'border-orange-500/50 shadow-[0_0_30px_rgba(249,115,22,0.3)]' : currentMultiplier === 1.5 ? 'border-amber-500/30' : 'border-slate-700/50'}`}>
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-800">
           <motion.div 
             className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500" 
             initial={{ width: "0%" }}
             animate={{ width: `${((currentIndex + 1) / (shuffledQuestions.length || 1)) * 100}%` }}
           />
        </div>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 md:w-14 md:h-14 rounded-xl bg-white flex items-center justify-center p-1.5 border border-white/20 shadow-lg overflow-hidden shrink-0 relative">
            <motion.div 
              key={currentAvatar}
              initial={{ scale: 0.5, rotate: -20 }}
              animate={{ scale: 1, rotate: 0 }}
              className="absolute -top-1.5 -left-1.5 bg-emerald-500 rounded-full w-6 h-6 md:w-8 md:h-8 flex items-center justify-center text-xs md:text-sm shadow-lg z-20 border-2 border-white/20"
            >
              {currentAvatar}
            </motion.div>
            {CATEGORY_LOGOS[category] ? (
              <img src={`/logos/${CATEGORY_LOGOS[category]}`} alt={category} className="w-full h-full object-contain" />
            ) : (
              <Building2 size={16} className="text-slate-500" />
            )}
          </div>
          <div className="flex flex-col min-w-0">
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em] truncate">{category}</span>
            <span className="text-sm md:text-lg font-black text-white truncate">{playerName}</span>
          </div>
        </div>

        <div className="flex justify-center">
          <div className="flex items-center gap-1 bg-slate-950/50 px-3 py-1.5 rounded-xl border border-slate-800">
            {[...Array(3)].map((_, i) => (
              <motion.div
                key={i}
                animate={i < lives ? { scale: 1 } : { scale: 0.8, opacity: 0.3 }}
              >
                {i < lives ? 
                  <Heart className="text-rose-500 fill-rose-500 w-5 h-5 md:w-7 md:h-7" /> : 
                  <HeartCrack className="text-slate-700 w-5 h-5 md:w-7 md:h-7" />
                }
              </motion.div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-end relative">
          <AnimatePresence>
            {lastScoreGain && (
              <motion.span
                initial={{ opacity: 0, y: 0 }}
                animate={{ opacity: 1, y: -20 }}
                exit={{ opacity: 0 }}
                className="absolute -top-6 right-0 text-emerald-400 font-black text-sm"
              >
                +{lastScoreGain}
              </motion.span>
            )}
          </AnimatePresence>
          <div className="flex items-center gap-1.5">
            <AnimatePresence>
              {currentMultiplier > 1 && (
                <motion.div 
                  initial={{ scale: 0, rotate: -10 }} 
                  animate={{ scale: 1, rotate: 0 }} 
                  exit={{ scale: 0 }}
                  className={`flex items-center gap-1 px-2 py-0.5 rounded-lg border ${currentMultiplier === 2 ? 'bg-orange-500 text-white border-orange-400 shadow-[0_0_15px_rgba(249,115,22,0.5)]' : 'bg-amber-500 text-slate-900 border-amber-400'}`}
                >
                  <span className="text-xs">🔥</span>
                  <span className="text-[10px] font-black tracking-widest">x{currentMultiplier}</span>
                </motion.div>
              )}
            </AnimatePresence>
            <Trophy size={14} className={currentMultiplier > 1 ? "text-orange-400" : "text-emerald-400"} />
            <span className="text-[8px] font-black text-slate-500 uppercase tracking-[0.2em]">Puntos</span>
          </div>
          <span className="text-xl md:text-2xl font-black text-white tabular-nums">{score.toLocaleString()}</span>
        </div>
      </div>

      {/* Lifelines */}
      <div className="w-full grid grid-cols-3 gap-3 md:gap-4 shrink-0">
        <motion.button
          animate={lifelines.fiftyFifty && selectedAnswer === null ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2 }}
          onClick={use5050}
          disabled={!lifelines.fiftyFifty || selectedAnswer !== null}
          className={`group flex flex-col items-center justify-center p-3 md:p-4 glass-card rounded-2xl border-2 transition-all relative overflow-hidden ${
            lifelines.fiftyFifty 
              ? 'border-blue-500/30 hover:border-blue-400 bg-blue-500/5 hover:bg-blue-500/10 shadow-[0_0_15px_rgba(59,130,246,0.1)]' 
              : 'opacity-40 grayscale cursor-not-allowed border-slate-800 bg-transparent'
          }`}
        >
          {lifelines.fiftyFifty && (
            <div className="absolute inset-0 bg-gradient-to-t from-blue-500/10 to-transparent pointer-events-none" />
          )}
          <span className="text-2xl md:text-3xl mb-1">🌓</span>
          <div className="text-center">
            <span className={`block text-[10px] md:text-xs font-black uppercase tracking-tighter ${lifelines.fiftyFifty ? 'text-blue-400' : 'text-slate-500'}`}>50:50</span>
            <span className={`block text-[7px] md:text-[8px] font-bold opacity-60 uppercase ${lifelines.fiftyFifty ? 'text-blue-300' : 'text-slate-600'}`}>Quitar 2</span>
          </div>
        </motion.button>

        <motion.button
          animate={lifelines.extraTime && selectedAnswer === null ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2, delay: 0.3 }}
          onClick={useExtraTime}
          disabled={!lifelines.extraTime || selectedAnswer !== null}
          className={`group flex flex-col items-center justify-center p-3 md:p-4 glass-card rounded-2xl border-2 transition-all relative overflow-hidden ${
            lifelines.extraTime 
              ? 'border-amber-500/30 hover:border-amber-400 bg-amber-500/5 hover:bg-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.1)]' 
              : 'opacity-40 grayscale cursor-not-allowed border-slate-800 bg-transparent'
          }`}
        >
          {lifelines.extraTime && (
            <div className="absolute inset-0 bg-gradient-to-t from-amber-500/10 to-transparent pointer-events-none" />
          )}
          <span className="text-2xl md:text-3xl mb-1">⏳</span>
          <div className="text-center">
            <span className={`block text-[10px] md:text-xs font-black uppercase tracking-tighter ${lifelines.extraTime ? 'text-amber-400' : 'text-slate-500'}`}>+15 SEG</span>
            <span className={`block text-[7px] md:text-[8px] font-bold opacity-60 uppercase ${lifelines.extraTime ? 'text-amber-300' : 'text-slate-600'}`}>Más tiempo</span>
          </div>
        </motion.button>

        <motion.button
          animate={lifelines.skip && selectedAnswer === null ? { scale: [1, 1.02, 1] } : {}}
          transition={{ repeat: Infinity, duration: 2, delay: 0.6 }}
          onClick={useSkip}
          disabled={!lifelines.skip || selectedAnswer !== null}
          className={`group flex flex-col items-center justify-center p-3 md:p-4 glass-card rounded-2xl border-2 transition-all relative overflow-hidden ${
            lifelines.skip 
              ? 'border-emerald-500/30 hover:border-emerald-400 bg-emerald-500/5 hover:bg-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.1)]' 
              : 'opacity-40 grayscale cursor-not-allowed border-slate-800 bg-transparent'
          }`}
        >
          {lifelines.skip && (
            <div className="absolute inset-0 bg-gradient-to-t from-emerald-500/10 to-transparent pointer-events-none" />
          )}
          <span className="text-2xl md:text-3xl mb-1">⏭️</span>
          <div className="text-center">
            <span className={`block text-[10px] md:text-xs font-black uppercase tracking-tighter ${lifelines.skip ? 'text-emerald-400' : 'text-slate-500'}`}>SALTAR</span>
            <span className={`block text-[7px] md:text-[8px] font-bold opacity-60 uppercase ${lifelines.skip ? 'text-emerald-300' : 'text-slate-600'}`}>Siguiente</span>
          </div>
        </motion.button>
      </div>

      <motion.div 
        animate={{ 
          x: isScreenShaking ? [-5, 5, -5, 5, 0] : 0,
          scale: timeLeft <= 5 ? [1, 1.02, 1] : 1
        }}
        transition={timeLeft <= 5 ? { repeat: Infinity, duration: 0.5 } : {}}
        className={`w-full glass-card p-6 md:p-8 rounded-[2rem] relative overflow-hidden flex flex-col items-center shrink-0 transition-all ${
          timeLeft <= 5 ? 'animate-pulse-red border-rose-500/50' : ''
        }`}
      >
        <div className="absolute top-0 left-0 w-full h-1 bg-slate-900">
          <motion.div 
            className={`h-full transition-colors duration-500 ${timeLeft <= 5 ? 'bg-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.5)]' : 'bg-emerald-500 shadow-[0_0_15px_rgba(16,185,129,0.5)]'}`}
            initial={{ width: "100%" }}
            animate={{ width: `${timerProgress}%` }}
            transition={{ ease: "linear", duration: 1 }}
          />
        </div>

        <div className="mb-4 flex flex-col items-center">
          <div className={`flex items-center gap-2 font-black text-3xl md:text-5xl ${timerColor} tabular-nums`}>
            <Clock size={24} />
            {timeLeft}
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full text-center space-y-3"
          >
            <span className="inline-block px-3 py-0.5 rounded-full bg-slate-800 text-slate-500 text-[10px] font-bold uppercase tracking-widest border border-slate-700">
              P{currentIndex + 1} / {shuffledQuestions.length}
            </span>
            <h2 className="text-xl md:text-3xl font-black text-white leading-tight max-w-3xl mx-auto">
              {question.pregunta}
            </h2>
          </motion.div>
        </AnimatePresence>
      </motion.div>

      {/* Opciones */}
      <div className="w-full grid grid-cols-1 md:grid-cols-2 gap-3 md:gap-4 shrink-0">
        {question.opciones.map((opcion, index) => {
          const isSelected = selectedAnswer === index;
          const isCorrectAnswer = index === question.respuesta_correcta;
          const showResult = selectedAnswer !== null;
          
          let stateStyles = "bg-slate-900/50 border-slate-800 text-slate-300 hover:border-emerald-500/30 hover:bg-slate-800/30";
          
          if (showResult) {
            if (isCorrectAnswer) {
              stateStyles = "bg-emerald-500 border-emerald-400 text-slate-950 font-bold shadow-[0_0_20px_rgba(16,185,129,0.3)]";
            } else if (isSelected) {
              stateStyles = "bg-rose-500 border-rose-400 text-white font-bold opacity-90";
            } else {
              stateStyles = "bg-slate-900/20 border-slate-900 text-slate-700 opacity-30";
            }
          }

          return (
            <motion.button
              key={index}
              disabled={showResult || disabledOptions.includes(index)}
              onClick={() => handleAnswer(index)}
              whileHover={!showResult && !disabledOptions.includes(index) ? { x: 4 } : {}}
              className={`group flex items-center p-4 md:p-5 text-base md:text-xl rounded-2xl border-2 transition-all duration-300 text-left relative overflow-hidden ${
                disabledOptions.includes(index) ? 'opacity-0 pointer-events-none' : stateStyles
              }`}
            >
              <div className={`w-8 h-8 md:w-10 md:h-10 rounded-lg flex items-center justify-center font-black text-sm mr-4 shrink-0 transition-colors ${
                showResult && isCorrectAnswer ? 'bg-slate-950/20' : 'bg-slate-800'
              }`}>
                {String.fromCharCode(64 + index + 1)}
              </div>
              <span className="flex-1 leading-tight">{opcion}</span>
            </motion.button>
          );
        })}
      </div>

      <div className="h-6 flex items-center justify-center shrink-0">
        {showResult && (
          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            className={`font-black text-lg uppercase tracking-tighter italic ${isCorrect ? 'text-emerald-400' : 'text-rose-400'}`}
          >
            {feedbackMsg}
          </motion.div>
        )}
      </div>

      {/* Streak Milestone Overlay */}
      <AnimatePresence>
        {showMilestone && (
          <motion.div 
            initial={{ opacity: 0, scale: 0, rotate: -20 }}
            animate={{ opacity: 1, scale: 1, rotate: 0 }}
            exit={{ opacity: 0, scale: 2 }}
            className="fixed inset-0 flex items-center justify-center z-[200] pointer-events-none"
          >
            <div className="bg-gradient-to-br from-amber-400 to-orange-600 p-8 rounded-[3rem] shadow-[0_0_100px_rgba(251,191,36,0.6)] border-4 border-white text-center">
              <h2 className="text-6xl font-black text-white italic tracking-tighter mb-2">¡{streak} RACHA!</h2>
              <p className="text-2xl font-bold text-white/90 uppercase tracking-widest">Estás On Fire 🔥</p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen Flash Overlay */}
      <AnimatePresence>
        {flashColor && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 pointer-events-none z-[100]"
            style={{ backgroundColor: flashColor }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
