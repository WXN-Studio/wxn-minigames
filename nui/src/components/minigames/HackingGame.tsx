import React, { useState, useEffect, useCallback } from 'react';
import { fetchNui } from '../../utils/fetchNui';

interface HackingSettings {
  timeLimit: number;
  charsToFind: number;
  matrixSize: number;
  shuffleInterval?: number;
}

interface Props {
  settings: HackingSettings;
  token: string;
}

const HEX_CHARS = "0123456789ABCDEF";

export const HackingGame: React.FC<Props> = ({ settings, token }) => {
  const [matrix, setMatrix] = useState<string[][]>([]);
  const [targetSequence, setTargetSequence] = useState<string[]>([]);
  const [currentProgress, setCurrentProgress] = useState<number>(0);
  const [timeLeft, setTimeLeft] = useState<number>(settings.timeLimit);
  const [gameState, setGameState] = useState<'playing' | 'won' | 'lost'>('playing');

  const generateMatrix = useCallback((guaranteedChar: string) => {
    const newMatrix: string[][] = [];
    const guaranteedR = Math.floor(Math.random() * settings.matrixSize);
    const guaranteedC = Math.floor(Math.random() * settings.matrixSize);

    for (let r = 0; r < settings.matrixSize; r++) {
      const row: string[] = [];
      for (let c = 0; c < settings.matrixSize; c++) {
        if (r === guaranteedR && c === guaranteedC) {
          row.push(guaranteedChar);
        } else {
          row.push(HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)]);
        }
      }
      newMatrix.push(row);
    }
    setMatrix(newMatrix);
  }, [settings.matrixSize]);

  // Generate Matrix
  useEffect(() => {
    // Generate Target Sequence
    const sequence: string[] = [];
    for (let i = 0; i < settings.charsToFind; i++) {
      sequence.push(HEX_CHARS[Math.floor(Math.random() * HEX_CHARS.length)]);
    }
    setTargetSequence(sequence);
    
    // Initial Matrix with the first char guaranteed
    generateMatrix(sequence[0]);
  }, [settings, generateMatrix]);

  const finishGame = useCallback((success: boolean) => {
    setTimeout(() => {
      fetchNui('gameFinished', { gameType: 'Hacking', result: success, token });
    }, 2500); // Wait 2.5s to show win/loss screen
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

  // Auto Shuffle
  useEffect(() => {
    if (gameState !== 'playing' || !settings.shuffleInterval || settings.shuffleInterval <= 0) return;
    if (targetSequence.length === 0) return;

    const shuffleTimer = setInterval(() => {
      // Make sure we guarantee the CURRENT target char
      generateMatrix(targetSequence[currentProgress]);
    }, settings.shuffleInterval);

    return () => clearInterval(shuffleTimer);
  }, [gameState, settings.shuffleInterval, targetSequence, currentProgress, generateMatrix]);

  const handleCellClick = (char: string) => {
    if (gameState !== 'playing') return;

    if (char === targetSequence[currentProgress]) {
      const nextProgress = currentProgress + 1;
      setCurrentProgress(nextProgress);
      
      if (nextProgress === settings.charsToFind) {
        setGameState('won');
        finishGame(true);
      } else {
        generateMatrix(targetSequence[nextProgress]);
      }
    } else {
      setGameState('lost');
      finishGame(false);
    }
  };

  return (
    <div className="flex flex-col items-center p-10 bg-wxn-bg border border-wxn-accent/30 rounded-xl shadow-[0_0_50px_rgba(0,184,234,0.1)] w-[850px] h-auto min-h-[650px] relative overflow-hidden">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 opacity-5 pointer-events-none" 
           style={{ backgroundImage: 'linear-gradient(#00b8ea 1px, transparent 1px), linear-gradient(90deg, #00b8ea 1px, transparent 1px)', backgroundSize: '20px 20px' }}></div>
      
      <div className="z-10 flex flex-col items-center w-full">
        <div className="flex flex-col w-full mb-12">
          <div className="flex justify-between w-full items-end mb-6">
            <div>
              <h1 className="text-wxn-accent text-3xl font-bold tracking-widest uppercase mb-1">System Override</h1>
              <p className="text-wxn-text/60 text-sm tracking-widest">Find the correct sequence</p>
            </div>
            <div className="text-right">
              <div className={`text-4xl font-bold tracking-wider ${timeLeft <= 5 ? 'text-red-500 glow-error' : 'text-wxn-text'}`}>
                00:{timeLeft.toString().padStart(2, '0')}
              </div>
              <div className="text-wxn-text/40 text-xs uppercase tracking-widest mt-1">Time Remaining</div>
            </div>
          </div>
          
          {/* Visual Progress Bar */}
          <div className="w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/10">
            <div 
              className={`h-full transition-all duration-1000 ease-linear ${timeLeft <= 5 ? 'bg-red-500 shadow-[0_0_10px_rgba(220,38,38,0.8)]' : 'bg-wxn-accent shadow-[0_0_10px_rgba(0,184,234,0.8)]'}`}
              style={{ width: `${(timeLeft / settings.timeLimit) * 100}%` }}
            ></div>
          </div>
        </div>

        <div className="flex w-full gap-8">
          {/* Matrix Board */}
          <div className={`grid gap-2 p-6 bg-black/40 rounded-lg border ${gameState === 'won' ? 'border-wxn-accent glow-accent' : gameState === 'lost' ? 'border-red-500 glow-error' : 'border-white/5'}`} 
               style={{ gridTemplateColumns: `repeat(${settings.matrixSize}, minmax(0, 1fr))` }}>
            {matrix.map((row, rIdx) => (
              row.map((cell, cIdx) => (
                <button
                  key={`${rIdx}-${cIdx}`}
                  className="w-12 h-12 flex items-center justify-center bg-white/5 hover:bg-wxn-accent/20 text-wxn-text font-mono text-xl transition-all duration-200 focus:outline-none hover:scale-105 rounded"
                  onClick={() => handleCellClick(cell)}
                  disabled={gameState !== 'playing'}
                >
                  {cell}
                </button>
              ))
            ))}
          </div>

          {/* Target Sequence Side */}
          <div className="flex-1 flex flex-col items-center justify-center bg-black/40 rounded-lg border border-white/5 p-6">
            <h2 className="text-wxn-text/60 text-sm uppercase tracking-widest mb-6">Target Sequence</h2>
            <div className="flex flex-wrap justify-center gap-2 max-w-[200px]">
              {targetSequence.map((char, idx) => {
                const isFound = idx < currentProgress;
                const isCurrent = idx === currentProgress;
                
                return (
                  <div 
                    key={idx} 
                    className={`flex items-center justify-center w-12 h-12 rounded border text-xl font-mono transition-all duration-300
                      ${isFound ? 'bg-wxn-accent/20 border-wxn-accent text-wxn-accent glow-accent' : 
                        isCurrent ? 'bg-white/10 border-white/30 text-white animate-pulse' : 
                        'bg-white/5 border-white/10 text-white/40'}`}
                  >
                    {char}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
        
        {/* End Game Overlay */}
        {gameState !== 'playing' && (
          <div className="absolute inset-0 z-50 flex flex-col items-center justify-center bg-black/90 backdrop-blur-sm transition-all duration-500">
            <div className={`text-5xl font-black uppercase tracking-[0.2em] animate-pulse ${gameState === 'won' ? 'text-wxn-accent drop-shadow-[0_0_20px_rgba(0,184,234,0.8)]' : 'text-red-500 drop-shadow-[0_0_20px_rgba(220,38,38,0.8)]'}`}>
              {gameState === 'won' ? 'ACCESS GRANTED' : 'ACCESS DENIED'}
            </div>
            <div className="text-white/40 mt-6 tracking-[0.3em] uppercase text-sm">
              {gameState === 'won' ? 'System firewall bypassed.' : 'Intrusion detected. Connection severed.'}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
