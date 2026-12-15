import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  LayoutGrid,
  List,
  RotateCcw,
  Trophy,
} from 'lucide-react';
import {
  calculatePlayerScoreSummary,
  getActiveCategories,
} from '../engine/calculator';
import type {
  GameConfig,
  Language,
  Player,
  RawInputsMap,
  RawInputValue,
} from '../engine/types';
import { CategoryCard } from '../components/calculator/CategoryCard';
import { GameIcon } from '../components/common/GameIcon';
import { triggerHaptic } from '../utils/haptics';

interface ScoreEntryPageProps {
  game: GameConfig;
  players: Player[];
  expansionsUsed: string[];
  rawInputsByPlayer: Record<string, RawInputsMap>;
  lang: Language;
  onUpdateInput: (
    playerId: string,
    categoryId: string,
    value: RawInputValue,
  ) => void;
  onResetPlayer: (playerId: string) => void;
  onBack: () => void;
  onFinish: () => void;
}

export function ScoreEntryPage({
  game,
  players,
  expansionsUsed,
  rawInputsByPlayer,
  lang,
  onUpdateInput,
  onResetPlayer,
  onBack,
  onFinish,
}: ScoreEntryPageProps) {
  const [activePlayerIndex, setActivePlayerIndex] = useState(0);
  const [viewMode, setViewMode] = useState<'single' | 'grid'>('single');

  const activeCategories = useMemo(
    () => getActiveCategories(game, expansionsUsed),
    [game, expansionsUsed],
  );

  const summariesByPlayer = useMemo(() => {
    const map: Record<
      string,
      { categoryScores: Record<string, number>; totalScore: number }
    > = {};
    for (const player of players) {
      map[player.id] = calculatePlayerScoreSummary(
        game,
        rawInputsByPlayer[player.id] ?? {},
        expansionsUsed,
      );
    }
    return map;
  }, [game, players, rawInputsByPlayer, expansionsUsed]);

  const currentPlayer = players[activePlayerIndex] ?? players[0];
  const currentInputs = rawInputsByPlayer[currentPlayer.id] ?? {};
  const currentSummary = summariesByPlayer[currentPlayer.id] ?? {
    categoryScores: {},
    totalScore: 0,
  };

  const hasNextPlayer = activePlayerIndex < players.length - 1;

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas pb-28">
      {/* 상단 월넛 네비게이션 */}
      <header className="wood-walnut-surface safe-top sticky top-0 z-20 border-b border-[#b78738]/45 text-[#f7eedb]">
        <div className="flex items-center justify-between px-3 pb-2.5">
          <button
            id="score-back-btn"
            type="button"
            onClick={onBack}
            aria-label={lang === 'ko' ? '홈으로' : 'Back'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#f7eedb] transition active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="min-w-0 flex-1 px-2 text-center">
            <h1 className="font-serif-display truncate text-base font-bold">
              {game.title[lang]}
            </h1>
            {expansionsUsed.length > 0 && (
              <p className="truncate text-[11px] font-medium text-[#dfc084]">
                +{' '}
                {expansionsUsed
                  .map(
                    (id) =>
                      game.expansions?.find((e) => e.id === id)?.label[lang] ??
                      id,
                  )
                  .join(', ')}
              </p>
            )}
          </div>

          <div className="flex items-center gap-1.5">
            {viewMode === 'single' && (
              <button
                id="score-reset-player-btn"
                type="button"
                onClick={() => {
                  triggerHaptic(14);
                  onResetPlayer(currentPlayer.id);
                }}
                aria-label={
                  lang === 'ko'
                    ? '현재 플레이어 점수 초기화'
                    : 'Reset Current Player Scores'
                }
                className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#dfc084] transition active:scale-95"
              >
                <RotateCcw size={17} />
              </button>
            )}
            <button
              id="score-view-toggle-btn"
              type="button"
              onClick={() =>
                setViewMode((prev) => (prev === 'single' ? 'grid' : 'single'))
              }
              aria-label={
                lang === 'ko' ? '전체 비교 뷰 전환' : 'Toggle Grid Comparison'
              }
              className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border transition active:scale-95 ${
                viewMode === 'grid'
                  ? 'border-[#e5c27a] bg-[#b78738] text-[#fffaf0]'
                  : 'border-[#c59b52]/30 bg-black/20 text-[#dfc084]'
              }`}
            >
              {viewMode === 'grid' ? <List size={18} /> : <LayoutGrid size={18} />}
            </button>
          </div>
        </div>

        {/* 플레이어 전환 인덱스 탭 */}
        {viewMode === 'single' && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-[#c59b52]/20 bg-black/15 px-4 py-2.5">
            {players.map((player, idx) => {
              const active = idx === activePlayerIndex;
              const total = summariesByPlayer[player.id]?.totalScore ?? 0;
              return (
                <button
                  key={player.id}
                  id={`player-tab-${idx}`}
                  type="button"
                  onClick={() => setActivePlayerIndex(idx)}
                  className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-lg px-3.5 text-sm font-bold transition ${
                    active
                      ? 'wood-btn-brass'
                      : 'border border-[#c59b52]/25 bg-[#1f130b]/60 text-[#e4d0ad]'
                  }`}
                >
                  <span>{player.name}</span>
                  <span
                    className={`rounded px-1.5 py-0.5 text-xs font-extrabold tabular-nums ${
                      active
                        ? 'bg-black/20 text-[#fffaf0]'
                        : 'bg-black/30 text-[#dfc084]'
                    }`}
                  >
                    {total}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* 본문 영역 */}
      <main className="flex-1 px-4 pt-4">
        {viewMode === 'single' ? (
          <div className="space-y-3">
            {activeCategories.map((category) => (
              <CategoryCard
                key={category.id}
                category={category}
                rawInput={currentInputs[category.id]}
                score={currentSummary.categoryScores[category.id] ?? 0}
                lang={lang}
                onChange={(nextVal) =>
                  onUpdateInput(currentPlayer.id, category.id, nextVal)
                }
              />
            ))}
          </div>
        ) : (
          <div className="linen-sheet overflow-hidden rounded-2xl">
            <div className="border-b border-[#d8c7ab] bg-[#efe4ce]/70 px-4 py-2.5 text-xs font-semibold text-[#67503d]">
              {lang === 'ko'
                ? '플레이어 이름을 탭하면 해당 플레이어 입력 화면으로 이동합니다.'
                : 'Tap a player name to jump to their score sheet.'}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-[#d8c7ab] bg-[#efe4ce]/45">
                    <th className="sticky left-0 z-10 bg-[#f1e7d2] px-3 py-3 font-extrabold text-[#5a4330]">
                      {lang === 'ko' ? '항목' : 'Category'}
                    </th>
                    {players.map((player, idx) => (
                      <th
                        key={player.id}
                        className="min-w-[72px] px-2 py-2 text-center"
                      >
                        <button
                          type="button"
                          onClick={() => {
                            setActivePlayerIndex(idx);
                            setViewMode('single');
                          }}
                          className="min-h-[36px] rounded-lg px-2 font-extrabold text-[#7d4f16] underline decoration-[#c59b52] underline-offset-2"
                        >
                          {player.name}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e3d5bd]">
                  {activeCategories.map((category) => (
                    <tr key={category.id}>
                      <td className="sticky left-0 z-10 bg-[#f7f0e2] px-3 py-2.5 font-bold text-[#24170f]">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded text-white"
                            style={{ backgroundColor: category.color }}
                          >
                            <GameIcon name={category.icon} size={13} />
                          </span>
                          <span className="truncate">{category.label[lang]}</span>
                        </div>
                      </td>
                      {players.map((player) => {
                        const score =
                          summariesByPlayer[player.id]?.categoryScores[
                            category.id
                          ] ?? 0;
                        return (
                          <td
                            key={player.id}
                            className={`px-2 py-2.5 text-center font-bold tabular-nums ${
                              score < 0 ? 'text-[#a93f2e]' : 'text-[#24170f]'
                            }`}
                          >
                            {score}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="border-t-2 border-[#cbb695] bg-[#ecdec3]">
                    <td className="sticky left-0 z-10 bg-[#ecdec3] px-3 py-3 font-extrabold text-[#24170f]">
                      {lang === 'ko' ? '총점' : 'Total'}
                    </td>
                    {players.map((player) => (
                      <td
                        key={player.id}
                        className="font-serif-display px-2 py-3 text-center text-sm font-black tabular-nums text-[#7d4f16]"
                      >
                        {summariesByPlayer[player.id]?.totalScore ?? 0}
                      </td>
                    ))}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* 하단 월넛 고정 총점 바 */}
      <footer className="wood-walnut-surface safe-bottom fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-[#b78738]/55 px-4 pt-3 text-[#f7eedb] shadow-[0_-8px_22px_rgba(20,11,5,0.32)]">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-[#d4bc92]">
              {viewMode === 'single'
                ? `${currentPlayer.name} ${lang === 'ko' ? '실시간 총점' : 'Live Total'}`
                : lang === 'ko'
                  ? `전체 ${players.length}명 비교 중`
                  : `Comparing ${players.length} players`}
            </p>
            <div className="flex items-baseline gap-1">
              <span
                id="score-live-total"
                className="font-serif-display text-2xl font-black tabular-nums text-[#fff8eb]"
              >
                {viewMode === 'single'
                  ? currentSummary.totalScore
                  : Math.max(
                      ...players.map(
                        (p) => summariesByPlayer[p.id]?.totalScore ?? 0,
                      ),
                    )}
              </span>
              <span className="text-xs font-bold text-[#dfc084]">
                {viewMode === 'single'
                  ? lang === 'ko'
                    ? '점'
                    : 'pts'
                  : lang === 'ko'
                    ? '점 (현재 1위)'
                    : 'pts (Lead)'}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {viewMode === 'single' && hasNextPlayer && (
              <button
                id="score-next-player-btn"
                type="button"
                onClick={() => setActivePlayerIndex((prev) => prev + 1)}
                className="flex min-h-[48px] items-center gap-1 rounded-xl border border-[#c59b52]/40 bg-black/25 px-3.5 text-sm font-bold text-[#f3e1bc] transition active:scale-95"
              >
                <span>{lang === 'ko' ? '다음' : 'Next'}</span>
                <ChevronRight size={16} />
              </button>
            )}

            <button
              id="score-finish-btn"
              type="button"
              onClick={onFinish}
              className="wood-btn-brass flex min-h-[48px] items-center gap-1.5 rounded-xl px-4 text-sm font-extrabold"
            >
              <Trophy size={16} />
              <span>{lang === 'ko' ? '최종 결과 보기' : 'View Results'}</span>
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
