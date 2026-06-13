import React, { useState, useEffect } from 'react';
import { useNuiEvent } from './hooks/useNuiEvent';
import { fetchNui } from './utils/fetchNui';
import { HackingGame } from './components/minigames/HackingGame';
import { LockpickGame } from './components/minigames/LockpickGame';
import { MemoryGame } from './components/minigames/MemoryGame';
import { SkillCheckGame } from './components/minigames/SkillCheckGame';

interface MinigameState {
  isActive: boolean;
  gameType: string | null;
  settings: any;
  token: string | null;
}

const App: React.FC = () => {
  const [minigameState, setMinigameState] = useState<MinigameState>({
    isActive: false,
    gameType: null,
    settings: null,
    token: null
  });

  useNuiEvent('START_MINIGAME', (data: { gameType: string, settings: any, token: string }) => {
    setMinigameState({
      isActive: true,
      gameType: data.gameType,
      settings: data.settings,
      token: data.token
    });
  });

  // Handle Escape key to close UI
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && minigameState.isActive) {
        fetchNui('closeUI', { 
          gameType: minigameState.gameType, 
          token: minigameState.token 
        });
        setMinigameState({ isActive: false, gameType: null, settings: null, token: null });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [minigameState]);

  // Handle closing from the minigame component itself
  useNuiEvent('gameFinished', () => {
    setMinigameState({ isActive: false, gameType: null, settings: null, token: null });
  });

  // Also close UI when the NUI callback is triggered by the component directly
  // We can just trust the `isActive` to handle rendering, but we need to intercept
  // the state change. For simplicity, the component calls fetchNui('gameFinished'). 
  // Let's add a wrapper or simply let the component hide by sending a message back to client
  // and the client can send a message to close. Actually, when client receives 'gameFinished',
  // it removes focus. The UI should also hide. So we should listen for an event to hide.
  useNuiEvent('HIDE_UI', () => {
    setMinigameState({ isActive: false, gameType: null, settings: null, token: null });
  });

  if (!minigameState.isActive) return null;

  return (
    <div className="w-screen h-screen flex items-center justify-center bg-black/60 backdrop-blur-sm">
      {minigameState.gameType === 'Hacking' && (
        <HackingGame settings={minigameState.settings} token={minigameState.token!} />
      )}
      {minigameState.gameType === 'Lockpicking' && (
        <LockpickGame settings={minigameState.settings} token={minigameState.token!} />
      )}
      {minigameState.gameType === 'Memory' && (
        <MemoryGame settings={minigameState.settings} token={minigameState.token!} />
      )}
      {minigameState.gameType === 'SkillCheck' && (
        <SkillCheckGame settings={minigameState.settings} token={minigameState.token!} />
      )}
      {/* Other minigames will be added here */}
      {minigameState.gameType !== 'Hacking' && minigameState.gameType !== 'Lockpicking' && minigameState.gameType !== 'Memory' && minigameState.gameType !== 'SkillCheck' && (
        <div className="text-white p-4 bg-red-500 rounded">
          Minigame {minigameState.gameType} not implemented yet!
        </div>
      )}
    </div>
  );
};

export default App;
