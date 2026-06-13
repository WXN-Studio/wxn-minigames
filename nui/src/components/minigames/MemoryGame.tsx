import React, { useState, useEffect, useCallback } from 'react';
import { fetchNui } from '../../utils/fetchNui';

interface MemorySettings {
  gridSize: number;
  blocksToRemember: number;
  previewTime: number;
  timeLimit: number;
  maxMistakes: number;
}

interface Props {
  settings: MemorySettings;
  token: string;
}

export const MemoryGame: React.FC<Props> = ({ settings, token }) => {
  const [gameState, setGameState] = useState<'preview' | 'playing' | 'won' | 'lost'>('preview');
  const [timeLeft, setTimeLeft] = useState<number>(settings.timeLimit);
  const [mistakes, setMistakes] = useState<number>(0);
  
  const [targetBlocks, setTargetBlocks] = useState<Set<number>>(new Set());
  const [clickedBlocks, setClickedBlocks] = useState<Set<number>>(new Set());
  const [wrongBlock, setWrongBlock] = useState<number | null>(null);

  // Shake effect on mistake
  const [isShaking, setIsShaking] = useState(false);

  const finishGame = useCallback((success: boolean) => {
    setGameState(success ? 'won' : 'lost');
    setTimeout(() => {
      fetchNui('gameFinished', { gameType: 'Memory', result: success, token });
    }, 2500);
  }, [token]);

  // Initialize Game
  useEffect(() => {
    const totalBlocks = settings.gridSize * settings.gridSize;
    const newTargets = new Set<number>();
    
    while (newTargets.size < settings.blocksToRemember) {
      newTargets.add(Math.floor(Math.random() * totalBlocks));
    }
    
    setTargetBlocks(newTargets);
    setGameState('preview');

    // End preview after previewTime
    const previewTimer = setTimeout(() => {
      setGameState('playing');
    }, settings.previewTime);

    return () => clearTimeout(previewTimer);
  }, [settings]);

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

  const handleBlockClick = (index: number) => {
    if (gameState !== 'playing' || clickedBlocks.has(index)) return;

    if (targetBlocks.has(index)) {
      const newClicked = new Set(clickedBlocks);
      newClicked.add(index);
      setClickedBlocks(newClicked);

      if (newClicked.size === targetBlocks.size) {
        finishGame(true);
      }
    } else {
      // Mistake
      setIsShaking(true);
      setWrongBlock(index);
      setTimeout(() => {
        setIsShaking(false);
        setWrongBlock(null);
      }, 500);

      const nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);

      if (nextMistakes >= settings.maxMistakes) {
        finishGame(false);
      }
    }
  };

  const totalBlocks = settings.gridSize * settings.gridSize;

  return (
    <div className={`flex flex-col items-center p-10 bg-wxn-bg border border-wxn-accent/30 rounded-xl shadow-[0_0_50px_rgba(0,184,234,0.1)] w-[850px] h-auto min-h-[650px] relative overflow-hidden ${isShaking ? 'animate-[shake_0.5s_ease-in-out]' : ''}`}>
      {/* Background Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(45deg, #00b8ea 25%, transparent 25%, transparent 75%, #00b8ea 75%, #00b8ea), linear-gradient(45deg, #00b8ea 25%, transparent 25%, transparent 75%, #00b8ea 75%, #00b8ea)', backgroundSize: '20px 20px', backgroundPosition: '0 0, 10px 10px' }}></div>
      
      <div className="z-10 flex flex-col items-center w-full h-full">
        {/* Header Section */}
        <div className="flex flex-col w-full mb-12">
          <div className="flex justify-between w-full items-end mb-4">
            <div>
              <h1 className="text-wxn-accent text-3xl font-bold tracking-widest uppercase mb-1">Thermite Charge</h1>
              <p className="text-wxn-text/60 text-sm tracking-widest">
                {gameState === 'preview' ? 'Memorize the pattern' : 'Input the sequence'}
              </p>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-bold tracking-wider ${timeLeft <= 5 && gameState === 'playing' ? 'text-red-500 glow-error' : 'text-wxn-text'}`}>
                00:{timeLeft.toString().padStart(2, '0')}
              </div>
              <div className="text-wxn-text/40 text-xs uppercase tracking-widest mt-1">Time Remaining</div>
            </div>
          </div>
          
          {/* Visual Progress Bar */}
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10 mb-6">
            <div 
              className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 5 && gameState === 'playing' ? 'bg-red-500 shadow-[0_0_10px_rgba(220,38,38,0.8)]' : 'bg-wxn-accent shadow-[0_0_10px_rgba(0,184,234,0.8)]'}`}
              style={{ width: `${(timeLeft / settings.timeLimit) * 100}%` }}
            ></div>
          </div>

          <div className="flex justify-between w-full">
            <div className="text-left">
              <div className="text-wxn-text/40 text-xs uppercase tracking-widest mb-1">Integrity</div>
              <div className="flex gap-2">
                {Array.from({ length: settings.maxMistakes }).map((_, i) => (
                  <div key={i} className={`w-6 h-2 rounded ${i < (settings.maxMistakes - mistakes) ? 'bg-wxn-text/80' : 'bg-red-500/40'}`}></div>
                ))}
              </div>
            </div>
            
            <div className="text-right">
              <div className="text-wxn-text/40 text-xs uppercase tracking-widest mb-1">Nodes Connected</div>
              <div className="text-wxn-accent font-bold tracking-widest">
                {clickedBlocks.size} / {targetBlocks.size}
              </div>
            </div>
          </div>
        </div>

        {/* Grid Mechanism */}
        <div className="flex-1 flex items-center justify-center w-full">
          <div 
            className="grid gap-2 p-6 bg-black/40 rounded-lg border border-white/5 shadow-inner"
            style={{ 
              gridTemplateColumns: `repeat(${settings.gridSize}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${settings.gridSize}, minmax(0, 1fr))`
            }}
          >
            {Array.from({ length: totalBlocks }).map((_, index) => {
              const isTarget = targetBlocks.has(index);
              const isClicked = clickedBlocks.has(index);
              const isWrong = wrongBlock === index;
              
              // In preview mode, highlight target blocks
              const showPreview = gameState === 'preview' && isTarget;
              
              // In won/lost state, reveal everything
              const showReveal = (gameState === 'won' || gameState === 'lost') && isTarget;

              let blockStyle = "bg-white/5 border-white/10 hover:bg-white/10";
              
              if (showPreview || isClicked || showReveal) {
                blockStyle = "bg-wxn-accent/30 border-wxn-accent shadow-[0_0_15px_rgba(0,184,234,0.6)]";
              } else if (isWrong) {
                blockStyle = "bg-red-500/50 border-red-500 shadow-[0_0_15px_rgba(220,38,38,0.8)]";
              } else if ((gameState === 'won' || gameState === 'lost') && !isTarget && !isClicked) {
                 blockStyle = "bg-white/5 border-white/5 opacity-50";
              }

              return (
                <div
                  key={index}
                  onClick={() => handleBlockClick(index)}
                  className={`w-14 h-14 rounded-md border transition-all duration-300 cursor-pointer ${blockStyle} ${gameState !== 'playing' ? 'pointer-events-none' : ''}`}
                ></div>
              );
            })}
          </div>
        </div>

        {/* End Game Overlay */}
        {gameState === 'won' || gameState === 'lost' ? (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm transition-all duration-500">
            <div className={`text-5xl font-black uppercase tracking-[0.2em] animate-pulse ${gameState === 'won' ? 'text-wxn-accent drop-shadow-[0_0_20px_rgba(0,184,234,0.8)]' : 'text-red-500 drop-shadow-[0_0_20px_rgba(220,38,38,0.8)]'}`}>
              {gameState === 'won' ? 'CHARGE PLANTED' : 'CHARGE FAILED'}
            </div>
            <div className="text-white/40 mt-6 tracking-[0.3em] uppercase text-sm">
              {gameState === 'won' ? 'Thermite sequence accepted.' : 'Circuit shorted. Device disabled.'}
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
