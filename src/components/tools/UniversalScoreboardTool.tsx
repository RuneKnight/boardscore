import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowUpDown,
  Crown,
  Plus,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  rankUniversalPlayers,
  type UniversalPlayer,
} from '../../engine/tools';
import type { Language, Player } from '../../engine/types';

interface UniversalScoreboardToolProps {
  players: Player[];
  lang: Language;
  onBack: () => void;
}

const DELTAS = [-5, -1, 1, 5, 10];

export function UniversalScoreboardTool({
  players,
  lang,
  onBack,
}: UniversalScoreboardToolProps) {
  const [boardPlayers, setBoardPlayers] = useState<UniversalPlayer[]>(() => {
    const base = players.slice(0, Math.min(4, Math.max(2, players.length)));
    if (base.length >= 2) {
      return base.map((p) => ({ id: p.id, name: p.name, score: 0 }));
    }
    return [
      { id: 'u-1', name: '플레이어 1', score: 0 },
      { id: 'u-2', name: '플레이어 2', score: 0 },
    ];
  });
  const [sortByRank, setSortByRank] = useState(false);
  const [newName, setNewName] = useState('');

  const rankedMap = useMemo(() => {
    const ranked = rankUniversalPlayers(boardPlayers);
    return new Map(ranked.map((r) => [r.id, r.rank]));
  }, [boardPlayers]);

  const displayedPlayers = useMemo(() => {
    if (!sortByRank) return boardPlayers;
    return rankUniversalPlayers(boardPlayers);
  }, [boardPlayers, sortByRank]);

  const applyDelta = (id: string, delta: number) => {
    setBoardPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, score: p.score + delta } : p)),
    );
  };

  const updateName = (id: string, name: string) => {
    setBoardPlayers((prev) =>
      prev.map((p) => (p.id === id ? { ...p, name } : p)),
    );
  };

  const handleAddPlayer = (e: React.FormEvent) => {
    e.preventDefault();
    if (boardPlayers.length >= 8) return;
    const trimmed =
      newName.trim() ||
      `${lang === 'ko' ? '플레이어' : 'Player'} ${boardPlayers.length + 1}`;
    setBoardPlayers((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, name: trimmed, score: 0 },
    ]);
    setNewName('');
  };

  const removePlayer = (id: string) => {
    if (boardPlayers.length <= 2) return;
    setBoardPlayers((prev) => prev.filter((p) => p.id !== id));
  };

  const resetAllScores = () => {
    setBoardPlayers((prev) => prev.map((p) => ({ ...p, score: 0 })));
  };

  const hasNonZero = boardPlayers.some((p) => p.score !== 0);

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas pb-8">
      <header className="wood-walnut-surface sticky top-0 z-20 flex items-center justify-between border-b border-[#b78738]/40 px-3 py-3 text-[#f7eedb]">
        <button
          id="universal-back-btn"
          type="button"
          onClick={onBack}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#f7eedb] transition active:scale-95"
          aria-label={lang === 'ko' ? '홈으로' : 'Back'}
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center">
          <h1 className="font-serif-display text-lg font-bold">
            {lang === 'ko' ? '범용 점수판' : 'Universal Scoreboard'}
          </h1>
          <p className="text-[11px] text-[#dfc084]">
            {lang === 'ko'
              ? `${boardPlayers.length}명 · 자유 점수 계산`
              : `${boardPlayers.length} Players · Free Tally`}
          </p>
        </div>

        <button
          id="universal-reset-btn"
          type="button"
          onClick={resetAllScores}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#dfc084] transition active:scale-95"
          aria-label={lang === 'ko' ? '점수 초기화' : 'Reset scores'}
        >
          <RotateCcw size={18} />
        </button>
      </header>

      <main className="flex-1 space-y-3.5 px-4 pt-4">
        {/* 상단 정렬 바 */}
        <div className="flex items-center justify-between gap-2">
          <button
            id="universal-sort-toggle"
            type="button"
            onClick={() => setSortByRank((prev) => !prev)}
            className={`flex min-h-[44px] items-center gap-1.5 rounded-xl px-3.5 text-xs font-bold ${
              sortByRank ? 'wood-btn-primary' : 'wood-btn-secondary'
            }`}
          >
            <ArrowUpDown size={15} />
            <span>
              {sortByRank
                ? lang === 'ko'
                  ? '순위순 정렬 중'
                  : 'Sorted by Rank'
                : lang === 'ko'
                  ? '입력순 보기'
                  : 'Order Entered'}
            </span>
          </button>

          <span className="text-xs font-semibold text-[#4e3826]">
            {lang === 'ko' ? '2~8인 지원' : '2–8 Players'}
          </span>
        </div>

        {/* 리넨 스코어 원장 카드 */}
        <div className="linen-sheet divide-y divide-[#d8c7ab] overflow-hidden rounded-2xl">
          {displayedPlayers.map((player) => {
            const rank = rankedMap.get(player.id) ?? 1;
            const isLeader = hasNonZero && rank === 1;

            return (
              <div
                key={player.id}
                className={`p-3.5 transition-colors ${
                  isLeader ? 'bg-[#f1e3c4]/70' : ''
                }`}
              >
                <div className="mb-3 flex items-center justify-between gap-2">
                  <div className="flex min-w-0 flex-1 items-center gap-2">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-xs font-black tabular-nums ${
                        isLeader
                          ? 'bg-[#b78738] text-white'
                          : 'bg-[#e6d8be] text-[#59422e]'
                      }`}
                    >
                      {isLeader ? <Crown size={14} /> : rank}
                    </span>

                    <input
                      type="text"
                      value={player.name}
                      onChange={(e) => updateName(player.id, e.target.value)}
                      maxLength={14}
                      aria-label={lang === 'ko' ? '플레이어 이름' : 'Player name'}
                      className="min-w-0 flex-1 border-b border-transparent bg-transparent py-0.5 text-base font-bold text-[#24170f] focus:border-[#a87424] focus:outline-none"
                    />
                  </div>

                  <div className="flex items-center gap-2">
                    <span
                      data-player-score={player.id}
                      className={`font-serif-display text-2xl font-black tabular-nums ${
                        player.score < 0 ? 'text-[#a93f2e]' : 'text-[#24170f]'
                      }`}
                    >
                      {player.score}
                    </span>

                    {boardPlayers.length > 2 && (
                      <button
                        type="button"
                        onClick={() => removePlayer(player.id)}
                        aria-label={lang === 'ko' ? '플레이어 제거' : 'Remove player'}
                        className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8c7158] hover:bg-[#e6d7bd] hover:text-[#a93f2e]"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>
                </div>

                {/* 빠른 +/- 목재 버튼 5종 */}
                <div className="grid grid-cols-5 gap-1.5">
                  {DELTAS.map((delta) => {
                    const isPositive = delta > 0;
                    return (
                      <button
                        key={delta}
                        type="button"
                        onClick={() => applyDelta(player.id, delta)}
                        className={`min-h-[44px] rounded-lg text-sm font-extrabold tabular-nums ${
                          delta === 10
                            ? 'wood-btn-brass'
                            : isPositive
                              ? 'wood-btn-primary'
                              : 'wood-btn-secondary text-[#7f3124]'
                        }`}
                      >
                        {delta > 0 ? `+${delta}` : delta}
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* 신규 플레이어 추가 */}
        {boardPlayers.length < 8 && (
          <form
            onSubmit={handleAddPlayer}
            className="linen-sheet flex gap-2 rounded-xl p-2.5"
          >
            <input
              type="text"
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder={
                lang === 'ko'
                  ? '플레이어 추가 (최대 8명)...'
                  : 'Add player (up to 8)...'
              }
              maxLength={14}
              className="min-h-[44px] flex-1 rounded-lg border border-[#d2be9e] bg-[#fbf7ee] px-3 text-sm text-[#24170f] placeholder:text-[#9a8268] focus:border-[#8c5d23] focus:outline-none"
            />
            <button
              id="universal-add-player-btn"
              type="submit"
              className="wood-btn-primary flex min-h-[44px] shrink-0 items-center gap-1 whitespace-nowrap rounded-lg px-3.5 text-sm font-bold"
            >
              <Plus size={16} />
              <span>{lang === 'ko' ? '추가' : 'Add'}</span>
            </button>
          </form>
        )}
      </main>
    </div>
  );
}
