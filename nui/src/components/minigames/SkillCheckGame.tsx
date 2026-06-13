import React, { useState, useEffect, useCallback, useRef } from 'react';
import { fetchNui } from '../../utils/fetchNui';

interface SkillCheckSettings {
  requiredHits: number;
  sliderSpeed: number; // Percentage per second
  safeZoneWidth: number; // Percentage (0-100)
  maxMistakes: number;
  speedMultiplier: number;
}

interface Props {
  settings: SkillCheckSettings;
  token: string;
}

export const SkillCheckGame: React.FC<Props> = ({ settings, token }) => {
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');
  const [hits, setHits] = useState<number>(0);
  const [mistakes, setMistakes] = useState<number>(0);
  
  const [sliderPos, setSliderPos] = useState<number>(0);
  const [safeZoneStart, setSafeZoneStart] = useState<number>(50);

  // Shake effect on mistake
  const [isShaking, setIsShaking] = useState(false);
  // Success effect
  const [isSuccess, setIsSuccess] = useState(false);

  const requestRef = useRef<number>(undefined);
  const lastTimeRef = useRef<number>(undefined);
  const movingRightRef = useRef<boolean>(true);
  const posRef = useRef<number>(0);

  // Generate a new safe zone
  const generateSafeZone = useCallback(() => {
    // Random position avoiding the edges slightly to be fair
    const newStart = 5 + Math.random() * (90 - settings.safeZoneWidth);
    setSafeZoneStart(newStart);
  }, [settings.safeZoneWidth]);

  useEffect(() => {
    generateSafeZone();
  }, [generateSafeZone]);

  const finishGame = useCallback((success: boolean) => {
    setGameState(success ? 'won' : 'lost');
    setTimeout(() => {
      fetchNui('gameFinished', { gameType: 'SkillCheck', result: success, token });
    }, 2500);
  }, [token]);

  // Animation Loop
  const animate = useCallback((time: number) => {
    if (gameState !== 'playing') return;
    
    if (lastTimeRef.current != undefined) {
      const deltaTime = time - lastTimeRef.current;
      
      // Calculate current speed
      const currentSpeed = settings.sliderSpeed * Math.pow(settings.speedMultiplier, hits);
      const moveAmount = (currentSpeed / 1000) * deltaTime;
      
      let newPos = posRef.current;
      
      if (movingRightRef.current) {
        newPos += moveAmount;
        if (newPos >= 100) {
          newPos = 100 - (newPos - 100); // Bounce back accurately
          movingRightRef.current = false;
        }
      } else {
        newPos -= moveAmount;
        if (newPos <= 0) {
          newPos = Math.abs(newPos); // Bounce back accurately
          movingRightRef.current = true;
        }
      }

      posRef.current = newPos;
      setSliderPos(newPos);
    }
    lastTimeRef.current = time;
    requestRef.current = requestAnimationFrame(animate);
  }, [gameState, settings, hits]);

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

    const safeZoneEnd = safeZoneStart + settings.safeZoneWidth;
    let success = false;

    // Check if slider is within safe zone (giving a tiny 1% margin of error for smoothness)
    if (sliderPos >= safeZoneStart - 1 && sliderPos <= safeZoneEnd + 1) {
      success = true;
    }

    if (success) {
      setIsSuccess(true);
      setTimeout(() => setIsSuccess(false), 300);

      const nextHits = hits + 1;
      setHits(nextHits);

      if (nextHits >= settings.requiredHits) {
        finishGame(true);
      } else {
        generateSafeZone();
      }
    } else {
      setIsShaking(true);
      setTimeout(() => setIsShaking(false), 500);

      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);

      if (nextMistakes >= settings.maxMistakes) {
        finishGame(false);
      }
    }
  }, [gameState, sliderPos, safeZoneStart, settings, hits, mistakes, finishGame, generateSafeZone, isShaking, isSuccess]);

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

  return (
    <div className={`flex flex-col items-center p-10 bg-wxn-bg border border-wxn-accent/30 rounded-xl shadow-[0_0_50px_rgba(0,184,234,0.1)] w-[850px] h-auto min-h-[450px] relative overflow-hidden ${isShaking ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'repeating-linear-gradient(0deg, transparent, transparent 19px, #00b8ea 19px, #00b8ea 20px), repeating-linear-gradient(-90deg, transparent, transparent 19px, #00b8ea 19px, #00b8ea 20px)', backgroundSize: '20px 20px' }}></div>
      
      <div className="z-10 flex flex-col items-center w-full h-full">
        {/* Header Section */}
        <div className="flex flex-col w-full mb-16">
          <div className="flex justify-between w-full items-end mb-4">
            <div>
              <h1 className="text-wxn-accent text-3xl font-bold tracking-widest uppercase mb-1">Timing Matrix</h1>
              <p className="text-wxn-text/60 text-sm tracking-widest">Strike SPACE to synchronize</p>
            </div>
            
            <div className="text-right flex gap-8">
              <div>
                <div className="text-wxn-text/40 text-xs uppercase tracking-widest mb-1">Integrity</div>
                <div className="flex gap-2">
                  {Array.from({ length: settings.maxMistakes }).map((_, i) => (
                    <div key={i} className={`w-6 h-2 rounded ${i < (settings.maxMistakes - mistakes) ? 'bg-wxn-text/80' : 'bg-red-500/40'}`}></div>
                  ))}
                </div>
              </div>
              
              <div>
                <div className="text-wxn-text/40 text-xs uppercase tracking-widest mb-1">Nodes Synced</div>
                <div className="flex gap-2 justify-end">
                  {Array.from({ length: settings.requiredHits }).map((_, i) => (
                    <div key={i} className={`w-4 h-4 rounded-full border ${i < hits ? 'bg-wxn-accent border-wxn-accent shadow-[0_0_10px_rgba(0,184,234,0.8)]' : 'bg-transparent border-white/20'}`}></div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Skill Check Mechanism */}
        <div className="w-full flex-1 flex items-center justify-center relative">
          <div className={`w-[700px] h-16 bg-black/60 rounded-full border relative overflow-hidden transition-all duration-300 ${isSuccess ? 'border-wxn-accent shadow-[0_0_20px_rgba(0,184,234,0.4)]' : isShaking ? 'border-red-500 shadow-[0_0_20px_rgba(220,38,38,0.4)]' : 'border-white/10'}`}>
            
            {/* Safe Zone */}
            <div 
              className="absolute top-0 bottom-0 bg-wxn-accent/30 border-x-2 border-wxn-accent/80"
              style={{ 
                left: `${safeZoneStart}%`, 
                width: `${settings.safeZoneWidth}%`,
                boxShadow: 'inset 0 0 15px rgba(0,184,234,0.5)'
              }}
            >
              {/* Center target line of safe zone */}
              <div className="absolute top-0 bottom-0 w-[2px] bg-white/30 left-1/2 -ml-[1px]"></div>
            </div>

            {/* Moving Slider */}
            <div 
              className="absolute top-0 bottom-0 w-2 bg-white rounded-full drop-shadow-[0_0_8px_rgba(255,255,255,0.9)]"
              style={{ 
                left: `${sliderPos}%`,
                transform: 'translateX(-50%)'
              }}
            ></div>

          </div>
        </div>

        {/* End Game Overlay */}
        {gameState === 'won' || gameState === 'lost' ? (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm transition-all duration-500">
            <div className={`text-5xl font-black uppercase tracking-[0.2em] animate-pulse ${gameState === 'won' ? 'text-wxn-accent drop-shadow-[0_0_20px_rgba(0,184,234,0.8)]' : 'text-red-500 drop-shadow-[0_0_20px_rgba(220,38,38,0.8)]'}`}>
              {gameState === 'won' ? 'SYNC COMPLETE' : 'SYNC FAILED'}
            </div>
            <div className="text-white/40 mt-6 tracking-[0.3em] uppercase text-sm">
              {gameState === 'won' ? 'Mechanism bypassed.' : 'Critical error detected.'}
            </div>
          </div>
        ) : null}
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
