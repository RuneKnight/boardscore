import { useEffect, useState } from 'react';
import { GAMES } from './data/games';
import {
  addPlayer,
  ensureSeedPlayers,
  getRecentMatches,
  saveMatchRecord,
} from './db';
import { createInitialRawInputs } from './engine/calculator';
import type {
  GameConfig,
  Language,
  MatchRecord,
  Player,
  RawInputsMap,
  RawInputValue,
} from './engine/types';
import { PlayerSetupSheet } from './components/PlayerSetupSheet';
import { HomePage } from './pages/HomePage';
import { ResultPage } from './pages/ResultPage';
import { ScoreEntryPage } from './pages/ScoreEntryPage';

type Screen = 'home' | 'score' | 'result';

const FAVORITES_KEY = 'boardscore_favorites_v1';

interface ActiveMatchSession {
  game: GameConfig;
  players: Player[];
  expansionsUsed: string[];
  rawInputsByPlayer: Record<string, RawInputsMap>;
}

export function App() {
  const [screen, setScreen] = useState<Screen>('home');
  const [lang, setLang] = useState<Language>('ko');
  const [players, setPlayers] = useState<Player[]>([]);
  const [recentMatches, setRecentMatches] = useState<MatchRecord[]>([]);
  const [favoriteGameIds, setFavoriteGameIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['7-wonders'];
    } catch {
      return ['7-wonders'];
    }
  });

  const [setupGame, setSetupGame] = useState<GameConfig | null>(null);
  const [session, setSession] = useState<ActiveMatchSession | null>(null);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      const [loadedPlayers, loadedMatches] = await Promise.all([
        ensureSeedPlayers(),
        getRecentMatches(10),
      ]);
      if (!active) return;
      setPlayers(loadedPlayers);
      setRecentMatches(loadedMatches);
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const handleToggleFavorite = (gameId: string) => {
    setFavoriteGameIds((prev) => {
      const next = prev.includes(gameId)
        ? prev.filter((id) => id !== gameId)
        : [gameId, ...prev];
      try {
        localStorage.setItem(FAVORITES_KEY, JSON.stringify(next));
      } catch {
        // ignore storage quota errors
      }
      return next;
    });
  };

  const handleAddPlayer = async (name: string): Promise<Player> => {
    const created = await addPlayer(name);
    setPlayers((prev) => [...prev, created]);
    return created;
  };

  const handleStartSession = (
    selectedPlayers: Player[],
    expansionsUsed: string[],
  ) => {
    if (!setupGame) return;

    const rawInputsByPlayer: Record<string, RawInputsMap> = {};
    for (const player of selectedPlayers) {
      rawInputsByPlayer[player.id] = createInitialRawInputs(
        setupGame,
        expansionsUsed,
      );
    }

    setSession({
      game: setupGame,
      players: selectedPlayers,
      expansionsUsed,
      rawInputsByPlayer,
    });
    setSetupGame(null);
    setScreen('score');
  };

  const handleUpdateInput = (
    playerId: string,
    categoryId: string,
    value: RawInputValue,
  ) => {
    setSession((prev) => {
      if (!prev) return prev;
      return {
        ...prev,
        rawInputsByPlayer: {
          ...prev.rawInputsByPlayer,
          [playerId]: {
            ...(prev.rawInputsByPlayer[playerId] ?? {}),
            [categoryId]: value,
          },
        },
      };
    });
  };

  const handleSaveAndGoHome = async (record: MatchRecord) => {
    await saveMatchRecord(record);
    const updatedMatches = await getRecentMatches(10);
    setRecentMatches(updatedMatches);
    setSession(null);
    setScreen('home');
  };

  return (
    <div className="min-h-dvh bg-slate-200/70">
      <div className="mx-auto min-h-dvh w-full max-w-md bg-slate-50 shadow-xl shadow-slate-900/5">
        {screen === 'home' && (
          <HomePage
            games={GAMES}
            recentMatches={recentMatches}
            favoriteGameIds={favoriteGameIds}
            lang={lang}
            onToggleLang={() =>
              setLang((prev) => (prev === 'ko' ? 'en' : 'ko'))
            }
            onToggleFavorite={handleToggleFavorite}
            onSelectGame={(game) => setSetupGame(game)}
          />
        )}

        {screen === 'score' && session && (
          <ScoreEntryPage
            game={session.game}
            players={session.players}
            expansionsUsed={session.expansionsUsed}
            rawInputsByPlayer={session.rawInputsByPlayer}
            lang={lang}
            onUpdateInput={handleUpdateInput}
            onBack={() => setScreen('home')}
            onFinish={() => setScreen('result')}
          />
        )}

        {screen === 'result' && session && (
          <ResultPage
            game={session.game}
            players={session.players}
            expansionsUsed={session.expansionsUsed}
            rawInputsByPlayer={session.rawInputsByPlayer}
            lang={lang}
            onEditScores={() => setScreen('score')}
            onSaveAndGoHome={handleSaveAndGoHome}
          />
        )}

        {setupGame && (
          <PlayerSetupSheet
            game={setupGame}
            players={players}
            lang={lang}
            onAddPlayer={handleAddPlayer}
            onClose={() => setSetupGame(null)}
            onStart={handleStartSession}
          />
        )}
      </div>
    </div>
  );
}

export default App;
