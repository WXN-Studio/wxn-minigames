import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchNui } from '../../utils/fetchNui';

interface LockpickSettings {
  timeLimit: number;
  pinsToPick: number;
  needleSpeed: number; // degrees per second
  safeZoneSize: number; // degrees
  maxMistakes: number;
}

interface Props {
  settings: LockpickSettings;
  token: string;
}

export const LockpickGame: React.FC<Props> = ({ settings, token }) => {
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [timeLeft, setTimeLeft] = useState<number>(settings.timeLimit);
  const [pinsPicked, setPinsPicked] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  
  const [angle, setAngle] = useState<number>(0);
  const [safeZoneStart, setSafeZoneStart] = useState<number>(0);

  // Shake effect on mistake
  const [isShaking, setIsShaking] = useState(false);
  // Success effect
  const [isSuccess, setIsSuccess] = useState(false);

  const requestRef = useRef<number>(undefined);
  const lastTimeRef = useRef<number>(undefined);

  // Generate a new safe zone
  const generateSafeZone = useCallback(() => {
    // Random angle between 0 and 360 - safeZoneSize
    const newStart = Math.floor(Math.random() * (360 - settings.safeZoneSize));
    setSafeZoneStart(newStart);
  }, [settings.safeZoneSize]);

  useEffect(() => {
    generateSafeZone();
  }, [generateSafeZone]);

  const finishGame = useCallback((success: boolean) => {
    setGameState(success ? 'won' : 'lost');
    setTimeout(() => {
      fetchNui('gameFinished', { gameType: 'Lockpicking', result: success, token });
    }, 2500);
  }, [token]);

  // Timer
  useEffect(() => {
    if (gameState !== 'playing') return;

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameState('lost');
          finishGame(false);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [gameState, finishGame]);

  // Animation Loop
  const animate = useCallback((time: number) => {
    if (gameState !== 'playing') return;
    
    if (lastTimeRef.current != undefined) {
      const deltaTime = time - lastTimeRef.current;
      const speedPerMs = settings.needleSpeed / 1000;
      setAngle(prevAngle => (prevAngle + speedPerMs * deltaTime) % 360);
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, [gameState, settings.needleSpeed]);

  useEffect(() => {
    if (gameState === 'playing') {
      requestRef.current = requestAnimationFrame(animate);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [animate, gameState]);

  const handleInteraction = useCallback(() => {
    if (gameState !== 'playing' || isShaking || isSuccess) return;

    // Normalize safe zone end
    const safeZoneEnd = safeZoneStart + settings.safeZoneSize;
    let success = false;

    // Check if angle is within safe zone
    if (angle >= safeZoneStart && angle <= safeZoneEnd) {
      success = true;
    }

    if (success) {
      // Trigger success animation
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 500);

      const nextPins = pinsPicked + 1;
      setPinsPicked(nextPins);

      if (nextPins >= settings.pinsToPick) {
        finishGame(true);
      } else {
        generateSafeZone();
      }
    } else {
      // Trigger mistake animation
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);

      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);

      if (nextMistakes >= settings.maxMistakes) {
        finishGame(false);
      }
    }
  }, [gameState, angle, safeZoneStart, settings, pinsPicked, mistakes, finishGame, generateSafeZone, isShaking, isSuccess]);

  // Listen for spacebar
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Space') {
        e.preventDefault();
        handleInteraction();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleInteraction]);

  // Calculate SVG arc path for the safe zone
  const calculateArc = (startAngle: number, endAngle: number, radius: number, cx: number, cy: number) => {
    const startRad = (startAngle - 90) * (Math.PI / 180);
    const endRad = (endAngle - 90) * (Math.PI / 180);

    const x1 = cx + radius * Math.cos(startRad);
    const y1 = cy + radius * Math.sin(startRad);
    const x2 = cx + radius * Math.cos(endRad);
    const y2 = cy + radius * Math.sin(endRad);

    const largeArcFlag = endAngle - startAngle <= 180 ? "0" : "1";

    return [
      "M", cx, cy,
      "L", x1, y1,
      "A", radius, radius, 0, largeArcFlag, 1, x2, y2,
      "Z"
    ].join(" ");
  };

  const safeZonePath = calculateArc(safeZoneStart, safeZoneStart + settings.safeZoneSize, 120, 150, 150);

  return (
    <div className={`flex flex-col items-center p-10 bg-wxn-bg border border-wxn-accent/30 rounded-xl shadow-[0_0_50px_rgba(0,184,234,0.1)] w-[850px] h-auto min-h-[650px] relative overflow-hidden ${isShaking ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'radial-gradient(#00b8ea 1px, transparent 1px)', backgroundSize: '30px 30px' }}></div>
      
      <div className="z-10 flex flex-col items-center w-full h-full">
        <div className="flex flex-col w-full mb-12">
          <div className="flex justify-between w-full items-end mb-4">
            <div>
              <h1 className="text-wxn-accent text-3xl font-bold tracking-widest uppercase mb-1">Security Bypass</h1>
              <p className="text-wxn-text/60 text-sm tracking-widest">Press SPACE in the safe zone</p>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-bold tracking-wider ${timeLeft <= 5 ? 'text-red-500 glow-error' : 'text-wxn-text'}`}>
                00:{timeLeft.toString().padStart(2, '0')}
              </div>
              <div className="text-wxn-text/40 text-xs uppercase tracking-widest mt-1">Time Remaining</div>
            </div>
          </div>
          
          {/* Visual Progress Bar */}
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10 mb-6">
            <div 
              className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 5 ? 'bg-red-500 shadow-[0_0_10px_rgba(220,38,38,0.8)]' : 'bg-wxn-accent shadow-[0_0_10px_rgba(0,184,234,0.8)]'}`}
              style={{ width: `${(timeLeft / settings.timeLimit) * 100}%` }}
            ></div>
          </div>

          <div className="flex justify-end w-full">
            <div className="text-right">
              <div className="text-wxn-text/40 text-xs uppercase tracking-widest mb-1">Pins Picked</div>
              <div className="flex gap-2 justify-end">
                {Array.from({ length: settings.pinsToPick }).map((_, i) => (
                  <div key={i} className={`w-4 h-4 rounded-full border ${i < pinsPicked ? 'bg-wxn-accent border-wxn-accent shadow-[0_0_10px_rgba(0,184,234,0.8)]' : 'bg-transparent border-white/20'}`}></div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Lock Mechanism */}
        <div className="relative flex items-center justify-center my-auto w-[340px] h-[340px]">
          {/* Outer Ring */}
          <div className={`absolute w-[340px] h-[340px] rounded-full border-4 ${isSuccess ? 'border-wxn-accent drop-shadow-[0_0_15px_rgba(0,184,234,0.8)]' : isShaking ? 'border-red-500 drop-shadow-[0_0_15px_rgba(220,38,38,0.8)]' : 'border-white/10'}`}></div>
          
          {/* Inner Circle */}
          <div className="absolute w-[300px] h-[300px] rounded-full bg-black/60 border border-white/5 overflow-hidden">
            <svg width="300" height="300" className="absolute top-0 left-0">
              {/* Safe Zone Arc */}
              <path d={safeZonePath} fill="rgba(0, 184, 234, 0.3)" />
              {/* Stroke for Safe Zone edges */}
              <path d={safeZonePath} fill="none" stroke="#00b8ea" strokeWidth="2" />
            </svg>
          </div>

          {/* Needle */}
          <div 
            className="absolute w-1 h-[140px] origin-bottom left-1/2 bottom-1/2 -ml-[2px]"
            style={{ 
              transform: `rotate(${angle}deg)`, 
              background: 'linear-gradient(to top, rgba(253, 253, 253, 0), rgba(253, 253, 253, 1))',
              boxShadow: '0 0 10px rgba(255,255,255,0.8)'
            }}
          ></div>

          {/* Center Hub */}
          <div className="absolute w-12 h-12 rounded-full bg-wxn-bg border-2 border-wxn-accent shadow-[0_0_15px_rgba(0,184,234,0.4)] flex items-center justify-center cursor-pointer hover:bg-wxn-accent/20 transition-colors" onClick={handleInteraction}>
            <div className="w-4 h-4 rounded-full bg-wxn-text/80"></div>
          </div>
        </div>

        <div className="mt-12 text-center">
          <div className="text-wxn-text/40 text-xs uppercase tracking-widest mb-2">Structural Integrity</div>
          <div className="flex gap-2 justify-center">
            {Array.from({ length: settings.maxMistakes }).map((_, i) => (
              <div key={i} className={`w-8 h-2 rounded ${i < (settings.maxMistakes - mistakes) ? 'bg-wxn-text/80' : 'bg-red-500/40'}`}></div>
            ))}
          </div>
        </div>

        {/* End Game Overlay */}
        {gameState !== 'playing' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm transition-all duration-500">
            <div className={`text-5xl font-black uppercase tracking-[0.2em] animate-pulse ${gameState === 'won' ? 'text-wxn-accent drop-shadow-[0_0_20px_rgba(0,184,234,0.8)]' : 'text-red-500 drop-shadow-[0_0_20px_rgba(220,38,38,0.8)]'}`}>
              {gameState === 'won' ? 'LOCK BYPASSED' : 'LOCKPICK BROKEN'}
            </div>
            <div className="text-white/40 mt-6 tracking-[0.3em] uppercase text-sm">
              {gameState === 'won' ? 'Mechanism disengaged successfully.' : 'Structural integrity compromised.'}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
          20%, 40%, 60%, 80% { transform: translateX(10px); }
        }
      `}</style>
    </div>
  );
};
