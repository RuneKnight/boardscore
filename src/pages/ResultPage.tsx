import { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Crown,
  Download,
  History,
  Medal,
  Scale,
} from 'lucide-react';
import {
  calculateMatchResults,
  getActiveCategories,
  getCategoryLeaders,
} from '../engine/calculator';
import type {
  GameConfig,
  Language,
  MatchRecord,
  Player,
  RawInputsMap,
} from '../engine/types';
import { GameIcon } from '../components/common/GameIcon';

interface ResultPageProps {
  game: GameConfig;
  players: Player[];
  expansionsUsed: string[];
  rawInputsByPlayer: Record<string, RawInputsMap>;
  lang: Language;
  onEditScores: () => void;
  onSaveMatch: (record: MatchRecord) => Promise<void>;
}

export function ResultPage({
  game,
  players,
  expansionsUsed,
  rawInputsByPlayer,
  lang,
  onEditScores,
  onSaveMatch,
}: ResultPageProps) {
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const activeCategories = useMemo(
    () => getActiveCategories(game, expansionsUsed),
    [game, expansionsUsed],
  );

  const results = useMemo(
    () =>
      calculateMatchResults(
        game,
        players.map((p) => ({
          playerId: p.id,
          name: p.name,
          rawInputs: rawInputsByPlayer[p.id] ?? {},
        })),
        expansionsUsed,
      ),
    [game, players, rawInputsByPlayer, expansionsUsed],
  );

  const leaders = useMemo(
    () => getCategoryLeaders(game, results, expansionsUsed),
    [game, results, expansionsUsed],
  );

  const winners = results.filter((r) => r.rank === 1);
  const playedAt = useMemo(() => new Date().toISOString(), []);
  const formattedDate = useMemo(
    () =>
      new Date(playedAt).toLocaleDateString(lang === 'ko' ? 'ko-KR' : 'en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      }),
    [playedAt, lang],
  );

  const handleExportPng = async () => {
    if (!shareCardRef.current || isExporting) return;
    setIsExporting(true);
    setExportStatus(null);
    try {
      const dataUrl = await toPng(shareCardRef.current, {
        cacheBust: true,
        pixelRatio: 2,
        backgroundColor: '#f7f0e2',
      });
      const link = document.createElement('a');
      link.download = `boardscore-${game.gameId}-${Date.now()}.png`;
      link.href = dataUrl;
      link.click();
      setExportStatus(
        lang === 'ko'
          ? '결과 이미지가 저장되었습니다.'
          : 'Result image downloaded.',
      );
    } catch {
      setExportStatus(
        lang === 'ko'
          ? '이미지 생성 중 오류가 발생했습니다.'
          : 'Failed to export image.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const record: MatchRecord = {
        matchId:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `match-${Date.now()}`,
        gameId: game.gameId,
        expansionsUsed,
        playedAt,
        results,
      };
      await onSaveMatch(record);
    } finally {
      setIsSaving(false);
    }
  };

  const getCategoryLabel = (categoryId: string) =>
    game.categories.find((c) => c.id === categoryId)?.label[lang] ?? categoryId;

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas pb-8">
      {/* 상단 월넛 바 */}
      <header className="wood-walnut-surface sticky top-0 z-20 flex items-center justify-between border-b border-[#b78738]/45 px-3 py-2.5 text-[#f7eedb]">
        <button
          id="result-edit-btn"
          type="button"
          onClick={onEditScores}
          className="flex min-h-[44px] items-center gap-1 rounded-lg border border-[#c59b52]/30 bg-black/20 px-2.5 text-sm font-bold text-[#f7eedb] transition active:scale-95"
        >
          <ArrowLeft size={18} />
          <span>{lang === 'ko' ? '점수 수정' : 'Edit'}</span>
        </button>

        <h1 className="font-serif-display text-base font-bold">
          {lang === 'ko' ? '최종 결과' : 'Final Results'}
        </h1>

        <div className="w-[76px]" />
      </header>

      <main className="flex-1 space-y-4 px-4 pt-4">
        {/* 공유 가능한 원목 & 리넨 결과 카드 */}
        <div
          ref={shareCardRef}
          className="linen-sheet overflow-hidden rounded-2xl"
        >
          {/* 월넛 우승 명패 */}
          <div className="wood-walnut-surface border-b border-[#b78738]/55 px-5 py-5 text-[#f7eedb]">
            <div className="mb-3 flex items-center justify-between text-xs text-[#dfc084]">
              <span className="inline-flex items-center gap-1.5 font-bold">
                <GameIcon name={game.icon} size={15} />
                {game.title[lang]}
              </span>
              <span>{formattedDate}</span>
            </div>

            <div className="flex items-center gap-3.5">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-[#e6be6c]/55 bg-[#1b1008]/65 text-[#e8c374]">
                <Crown size={26} />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-bold uppercase tracking-widest text-[#dfc084]">
                  {winners.length > 1
                    ? lang === 'ko'
                      ? '공동 우승'
                      : 'Co-Winners'
                    : lang === 'ko'
                      ? '오늘의 우승'
                      : 'Winner'}
                </p>
                <h2 className="font-serif-display truncate text-2xl font-black text-[#fffaf0]">
                  {winners.map((w) => w.name).join(' · ')}
                </h2>
                <p className="text-sm font-bold tabular-nums text-[#e8c98a]">
                  {winners[0]?.totalScore ?? 0}
                  {lang === 'ko' ? '점' : ' pts'}
                </p>
              </div>
            </div>
          </div>

          {/* 최종 순위표 */}
          <div className="divide-y divide-[#e2d4bc] px-4 py-1.5">
            {results.map((player) => {
              const isFirst = player.rank === 1;
              return (
                <div
                  key={player.playerId}
                  className="flex items-center justify-between py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-black tabular-nums ${
                        isFirst
                          ? 'bg-[#b78738] text-[#fffaf0]'
                          : player.rank === 2
                            ? 'bg-[#d8cab0] text-[#3b281a]'
                            : player.rank === 3
                              ? 'bg-[#e3c7a1] text-[#6e401d]'
                              : 'bg-[#ebe1cd] text-[#7a614b]'
                      }`}
                    >
                      {isFirst ? <Medal size={18} /> : player.rank}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-extrabold text-[#24170f]">
                          {player.name}
                        </span>
                        {player.tiedWithOthers && (
                          <span className="rounded bg-[#e8dac0] px-1.5 py-0.5 text-[10px] font-bold text-[#5a4330]">
                            {lang === 'ko' ? `공동 ${player.rank}위` : `T-${player.rank}`}
                          </span>
                        )}
                      </div>
                      {player.tieBreakerResolvedBy && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold text-[#8c5d23]">
                          <Scale size={11} />
                          <span>
                            {lang === 'ko'
                              ? `동점 기준: ${getCategoryLabel(player.tieBreakerResolvedBy)}`
                              : `Tie-breaker: ${getCategoryLabel(player.tieBreakerResolvedBy)}`}
                          </span>
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="flex items-baseline gap-1 pl-2">
                    <span className="font-serif-display text-xl font-black tabular-nums text-[#24170f]">
                      {player.totalScore}
                    </span>
                    <span className="text-xs font-semibold text-[#7a614b]">
                      {lang === 'ko' ? '점' : 'pts'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 항목별 최고 득점자 스탬프 */}
          {leaders.length > 0 && (
            <div className="border-t border-[#d8c7ab] bg-[#efe4ce]/65 px-4 py-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-[#4e3826]">
                <Award size={14} className="text-[#8c5d23]" />
                <span>
                  {lang === 'ko' ? '항목별 최고 득점' : 'Category Leaders'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {leaders.map((leader) => (
                  <div
                    key={leader.categoryId}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-[#d6c3a3] bg-[#fbf7ee] px-2.5 py-1 text-[11px]"
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-xs text-white"
                      style={{ backgroundColor: leader.color }}
                    >
                      <GameIcon name={leader.icon} size={10} />
                    </span>
                    <span className="font-bold text-[#5a4330]">
                      {leader.label[lang]}
                    </span>
                    <span className="text-[#a89276]">·</span>
                    <span className="font-extrabold text-[#24170f]">
                      {leader.winners.map((w) => w.name).join(', ')}
                    </span>
                    <span className="font-bold tabular-nums text-[#8c5d23]">
                      ({leader.score})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 워터마크 */}
          <div className="flex items-center justify-between border-t border-[#d8c7ab] bg-[#f5ecda] px-4 py-2.5 text-[10px] font-bold tracking-wide text-[#856a4f]">
            <span>BoardScore · Unofficial Companion App</span>
            <span>{results.length}P</span>
          </div>
        </div>

        {/* 상세 점수표 */}
        <section className="linen-sheet overflow-hidden rounded-2xl">
          <div className="border-b border-[#d8c7ab] bg-[#efe4ce]/65 px-4 py-3">
            <h3 className="text-sm font-extrabold text-[#24170f]">
              {lang === 'ko' ? '항목별 상세 점수표' : 'Detailed Breakdown'}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#dfd0b6] bg-[#f2e8d4]">
                  <th className="px-3 py-2.5 font-bold text-[#67503d]">
                    {lang === 'ko' ? '항목' : 'Category'}
                  </th>
                  {results.map((player) => (
                    <th
                      key={player.playerId}
                      className="px-2.5 py-2.5 text-center font-extrabold text-[#24170f]"
                    >
                      {player.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3d5bd]">
                {activeCategories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-3 py-2 font-semibold text-[#4e3826]">
                      {category.label[lang]}
                    </td>
                    {results.map((player) => {
                      const score = player.categoryScores[category.id] ?? 0;
                      return (
                        <td
                          key={player.playerId}
                          className={`px-2.5 py-2 text-center font-bold tabular-nums ${
                            score < 0 ? 'text-[#a93f2e]' : 'text-[#24170f]'
                          }`}
                        >
                          {score}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-[#ecdec3] font-black">
                  <td className="px-3 py-2.5 text-[#24170f]">
                    {lang === 'ko' ? '합계' : 'Total'}
                  </td>
                  {results.map((player) => (
                    <td
                      key={player.playerId}
                      className="font-serif-display px-2.5 py-2.5 text-center text-sm tabular-nums text-[#7d4f16]"
                    >
                      {player.totalScore}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {exportStatus && (
          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#aac4ae] bg-[#e6efe4] px-3.5 py-2.5 text-xs font-bold text-[#224634]">
            <CheckCircle2 size={15} />
            <span>{exportStatus}</span>
          </div>
        )}

        {/* 하단 액션 버튼 */}
        <div className="space-y-2.5 pt-1">
          <button
            id="result-export-png-btn"
            type="button"
            disabled={isExporting}
            onClick={handleExportPng}
            className="wood-btn-secondary flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl text-sm font-bold disabled:opacity-50"
          >
            <Download size={18} className="text-[#8c5d23]" />
            <span>
              {isExporting
                ? lang === 'ko'
                  ? '이미지 생성 중...'
                  : 'Generating PNG...'
                : lang === 'ko'
                  ? '결과 이미지 저장 (PNG)'
                  : 'Save Result Image (PNG)'}
            </span>
          </button>

          <button
            id="result-save-match-btn"
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="wood-btn-brass flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold disabled:opacity-50"
          >
            <History size={18} />
            <span>
              {isSaving
                ? lang === 'ko'
                  ? '저장 중...'
                  : 'Saving...'
                : lang === 'ko'
                  ? '전적 저장 후 기록 보기'
                  : 'Save Match & View Ledger'}
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
