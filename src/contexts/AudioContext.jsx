import { createContext, useState, useContext, useEffect } from 'react';

const AudioContext = createContext();

export function AudioProvider({ children }) {
  const [isMuted, setIsMuted] = useState(() => {
    return localStorage.getItem('trivia_isMuted') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('trivia_isMuted', isMuted);
  }, [isMuted]);

  const toggleMute = () => setIsMuted(prev => !prev);

  return (
    <AudioContext.Provider value={{ isMuted, toggleMute }}>
      {children}
    </AudioContext.Provider>
  );
}

export function useAudio() {
  return useContext(AudioContext);
}
