import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ChevronRight,
  LayoutGrid,
  List,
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
    <div className="flex min-h-dvh flex-col bg-slate-50 pb-28">
      {/* 상단 네비게이션 */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 backdrop-blur-md">
        <div className="flex items-center justify-between px-3 py-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label={lang === 'ko' ? '홈으로' : 'Back'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-slate-700 transition hover:bg-slate-100 active:scale-95"
          >
            <ArrowLeft size={20} />
          </button>

          <div className="min-w-0 flex-1 px-2 text-center">
            <h1 className="truncate text-base font-extrabold text-slate-900">
              {game.title[lang]}
            </h1>
            {expansionsUsed.length > 0 && (
              <p className="truncate text-[11px] font-medium text-indigo-600">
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

          <button
            type="button"
            onClick={() =>
              setViewMode((prev) => (prev === 'single' ? 'grid' : 'single'))
            }
            aria-label={
              lang === 'ko' ? '전체 비교 뷰 전환' : 'Toggle Grid Comparison'
            }
            className={`flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border transition active:scale-95 ${
              viewMode === 'grid'
                ? 'border-indigo-600 bg-indigo-600 text-white'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            {viewMode === 'grid' ? <List size={18} /> : <LayoutGrid size={18} />}
          </button>
        </div>

        {/* 플레이어 전환 탭 */}
        {viewMode === 'single' && (
          <div className="no-scrollbar flex gap-2 overflow-x-auto border-t border-slate-100 px-4 py-2.5">
            {players.map((player, idx) => {
              const active = idx === activePlayerIndex;
              const total = summariesByPlayer[player.id]?.totalScore ?? 0;
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => setActivePlayerIndex(idx)}
                  className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-xl border px-3.5 text-sm font-bold transition active:scale-95 ${
                    active
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700'
                  }`}
                >
                  <span>{player.name}</span>
                  <span
                    className={`rounded-lg px-2 py-0.5 text-xs font-extrabold tabular-nums ${
                      active
                        ? 'bg-white/20 text-white'
                        : 'bg-white text-slate-900'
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
          /* 전체 플레이어 한눈에 비교 그리드 뷰 */
          <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
            <div className="border-b border-slate-100 bg-slate-50/70 px-4 py-2.5 text-xs font-medium text-slate-500">
              {lang === 'ko'
                ? '플레이어 이름을 탭하면 해당 플레이어 입력 화면으로 이동합니다.'
                : 'Tap a player name to jump to their score sheet.'}
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    <th className="sticky left-0 z-10 bg-slate-50 px-3 py-3 font-bold text-slate-600">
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
                          className="min-h-[36px] rounded-lg px-2 font-extrabold text-indigo-700 hover:bg-indigo-50"
                        >
                          {player.name}
                        </button>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {activeCategories.map((category) => (
                    <tr key={category.id}>
                      <td className="sticky left-0 z-10 bg-white px-3 py-2.5 font-semibold text-slate-800">
                        <div className="flex items-center gap-2">
                          <span
                            className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md text-white"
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
                              score < 0 ? 'text-rose-600' : 'text-slate-800'
                            }`}
                          >
                            {score}
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                  <tr className="border-t-2 border-slate-200 bg-indigo-50/60">
                    <td className="sticky left-0 z-10 bg-indigo-50/90 px-3 py-3 font-extrabold text-indigo-950">
                      {lang === 'ko' ? '총점' : 'Total'}
                    </td>
                    {players.map((player) => (
                      <td
                        key={player.id}
                        className="px-2 py-3 text-center text-sm font-black tabular-nums text-indigo-700"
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

      {/* 하단 고정 바 */}
      <footer className="fixed bottom-0 left-1/2 z-30 w-full max-w-md -translate-x-1/2 border-t border-slate-200 bg-white/95 px-4 py-3 shadow-[0_-6px_20px_rgba(15,23,42,0.06)] backdrop-blur-md">
        <div className="flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="truncate text-xs font-semibold text-slate-500">
              {viewMode === 'single'
                ? `${currentPlayer.name} ${lang === 'ko' ? '실시간 총점' : 'Live Total'}`
                : lang === 'ko'
                  ? `전체 ${players.length}명 비교 중`
                  : `Comparing ${players.length} players`}
            </p>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl font-black tabular-nums text-slate-900">
                {viewMode === 'single'
                  ? currentSummary.totalScore
                  : Math.max(
                      ...players.map(
                        (p) => summariesByPlayer[p.id]?.totalScore ?? 0,
                      ),
                    )}
              </span>
              <span className="text-xs font-bold text-slate-500">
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
                type="button"
                onClick={() => setActivePlayerIndex((prev) => prev + 1)}
                className="flex min-h-[48px] items-center gap-1 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 text-sm font-bold text-slate-700 transition active:scale-95"
              >
                <span>{lang === 'ko' ? '다음' : 'Next'}</span>
                <ChevronRight size={16} />
              </button>
            )}

            <button
              type="button"
              onClick={onFinish}
              className="flex min-h-[48px] items-center gap-1.5 rounded-2xl bg-indigo-600 px-4 text-sm font-bold text-white shadow-md shadow-indigo-600/25 transition active:scale-95"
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
