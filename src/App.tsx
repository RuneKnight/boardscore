import { useEffect, useState } from 'react';
import { Dices, History } from 'lucide-react';
import { GAMES } from './data/games';
import {
  addPlayer,
  deleteMatchRecord,
  ensureSeedPlayers,
  getAllMatches,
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
import { ProUnlockModal } from './components/ProUnlockModal';
import { FirstPlayerTool } from './components/tools/FirstPlayerTool';
import { TurnTimerTool } from './components/tools/TurnTimerTool';
import { UniversalScoreboardTool } from './components/tools/UniversalScoreboardTool';
import { HistoryPage } from './pages/HistoryPage';
import { HomePage, type MiniToolId } from './pages/HomePage';
import { ResultPage } from './pages/ResultPage';
import { ScoreEntryPage } from './pages/ScoreEntryPage';

type Screen =
  | 'home'
  | 'history'
  | 'score'
  | 'result'
  | 'tool-first-player'
  | 'tool-turn-timer'
  | 'tool-universal-board';

const FAVORITES_KEY = 'boardscore_favorites_v1';
const PRO_UNLOCKED_KEY = 'boardscore_pro_unlocked_v1';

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
  const [matches, setMatches] = useState<MatchRecord[]>([]);
  const [favoriteGameIds, setFavoriteGameIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(FAVORITES_KEY);
      return saved ? (JSON.parse(saved) as string[]) : ['7-wonders', 'azul'];
    } catch {
      return ['7-wonders', 'azul'];
    }
  });
  const [proUnlocked, setProUnlocked] = useState<boolean>(() => {
    try {
      return localStorage.getItem(PRO_UNLOCKED_KEY) === 'true';
    } catch {
      return false;
    }
  });

  const [lockedProGame, setLockedProGame] = useState<GameConfig | null>(null);
  const [setupGame, setSetupGame] = useState<GameConfig | null>(null);
  const [session, setSession] = useState<ActiveMatchSession | null>(null);

  useEffect(() => {
    let active = true;
    async function bootstrap() {
      const [loadedPlayers, loadedMatches] = await Promise.all([
        ensureSeedPlayers(),
        getAllMatches(),
      ]);
      if (!active) return;
      setPlayers(loadedPlayers);
      setMatches(loadedMatches);
    }
    void bootstrap();
    return () => {
      active = false;
    };
  }, []);

  const persistProUnlocked = (next: boolean) => {
    setProUnlocked(next);
    try {
      localStorage.setItem(PRO_UNLOCKED_KEY, String(next));
    } catch {
      // ignore storage errors
    }
  };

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

  const handleSelectGame = (game: GameConfig) => {
    if (game.isPro && !proUnlocked) {
      setLockedProGame(game);
      return;
    }
    setSetupGame(game);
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

  const handleSaveMatch = async (record: MatchRecord) => {
    await saveMatchRecord(record);
    const updatedMatches = await getAllMatches();
    setMatches(updatedMatches);
    setSession(null);
    setScreen('history');
  };

  const handleDeleteMatch = async (matchId: string) => {
    await deleteMatchRecord(matchId);
    const updatedMatches = await getAllMatches();
    setMatches(updatedMatches);
  };

  const handleOpenTool = (tool: MiniToolId) => {
    if (tool === 'first-player') setScreen('tool-first-player');
    else if (tool === 'turn-timer') setScreen('tool-turn-timer');
    else setScreen('tool-universal-board');
  };

  const showBottomDock = screen === 'home' || screen === 'history';

  return (
    <div className="wood-outer-desk min-h-dvh">
      <div className="relative mx-auto min-h-dvh w-full max-w-md border-x border-[#1a0f08] shadow-[0_0_40px_rgba(0,0,0,0.55)]">
        {screen === 'home' && (
          <HomePage
            games={GAMES}
            recentMatches={matches}
            favoriteGameIds={favoriteGameIds}
            proUnlocked={proUnlocked}
            lang={lang}
            onToggleLang={() =>
              setLang((prev) => (prev === 'ko' ? 'en' : 'ko'))
            }
            onToggleProUnlocked={() => persistProUnlocked(!proUnlocked)}
            onToggleFavorite={handleToggleFavorite}
            onSelectGame={handleSelectGame}
            onOpenTool={handleOpenTool}
            onOpenHistory={() => setScreen('history')}
          />
        )}

        {screen === 'history' && (
          <HistoryPage
            games={GAMES}
            matches={matches}
            lang={lang}
            onDeleteMatch={handleDeleteMatch}
            onGoHome={() => setScreen('home')}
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
            onSaveMatch={handleSaveMatch}
          />
        )}

        {screen === 'tool-first-player' && (
          <FirstPlayerTool lang={lang} onBack={() => setScreen('home')} />
        )}

        {screen === 'tool-turn-timer' && (
          <TurnTimerTool
            players={players}
            lang={lang}
            onBack={() => setScreen('home')}
          />
        )}

        {screen === 'tool-universal-board' && (
          <UniversalScoreboardTool
            players={players}
            lang={lang}
            onBack={() => setScreen('home')}
          />
        )}

        {/* 월넛 하단 내비게이션 독 (홈 / 전적) */}
        {showBottomDock && (
          <nav
            aria-label={lang === 'ko' ? '메인 내비게이션' : 'Main Navigation'}
            className="wood-walnut-surface fixed bottom-0 left-1/2 z-30 grid w-full max-w-md -translate-x-1/2 grid-cols-2 border-t border-[#b78738]/50 px-3 py-2 shadow-[0_-6px_20px_rgba(18,10,4,0.35)]"
          >
            <button
              id="nav-home-btn"
              type="button"
              onClick={() => setScreen('home')}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-bold transition ${
                screen === 'home'
                  ? 'bg-[#b78738]/25 text-[#f6d998] ring-1 ring-[#dfc084]/40'
                  : 'text-[#cbb694]'
              }`}
            >
              <Dices size={18} />
              <span>{lang === 'ko' ? '테이블 홈' : 'Table'}</span>
            </button>

            <button
              id="nav-history-btn"
              type="button"
              onClick={() => setScreen('history')}
              className={`flex min-h-[48px] flex-col items-center justify-center gap-0.5 rounded-lg text-xs font-bold transition ${
                screen === 'history'
                  ? 'bg-[#b78738]/25 text-[#f6d998] ring-1 ring-[#dfc084]/40'
                  : 'text-[#cbb694]'
              }`}
            >
              <History size={18} />
              <span>
                {lang === 'ko'
                  ? `전적 · 통계${matches.length > 0 ? ` (${matches.length})` : ''}`
                  : `Ledger${matches.length > 0 ? ` (${matches.length})` : ''}`}
              </span>
            </button>
          </nav>
        )}

        {lockedProGame && (
          <ProUnlockModal
            game={lockedProGame}
            lang={lang}
            onClose={() => setLockedProGame(null)}
            onUnlockAndContinue={() => {
              const target = lockedProGame;
              persistProUnlocked(true);
              setLockedProGame(null);
              setSetupGame(target);
            }}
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
