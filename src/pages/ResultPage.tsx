import { useMemo, useRef, useState } from 'react';
import { toPng } from 'html-to-image';
import {
  ArrowLeft,
  Award,
  CheckCircle2,
  Crown,
  Download,
  Home,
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
  onSaveAndGoHome: (record: MatchRecord) => Promise<void>;
}

export function ResultPage({
  game,
  players,
  expansionsUsed,
  rawInputsByPlayer,
  lang,
  onEditScores,
  onSaveAndGoHome,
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
        backgroundColor: '#ffffff',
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
      await onSaveAndGoHome(record);
    } finally {
      setIsSaving(false);
    }
  };

  const getCategoryLabel = (categoryId: string) =>
    game.categories.find((c) => c.id === categoryId)?.label[lang] ?? categoryId;

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 pb-8">
      {/* 상단 바 */}
      <header className="sticky top-0 z-20 flex items-center justify-between border-b border-slate-200/80 bg-white/95 px-3 py-2.5 backdrop-blur-md">
        <button
          type="button"
          onClick={onEditScores}
          className="flex min-h-[44px] items-center gap-1 rounded-xl px-2.5 text-sm font-bold text-slate-700 transition hover:bg-slate-100 active:scale-95"
        >
          <ArrowLeft size={18} />
          <span>{lang === 'ko' ? '점수 수정' : 'Edit'}</span>
        </button>

        <h1 className="text-base font-extrabold text-slate-900">
          {lang === 'ko' ? '최종 결과' : 'Final Results'}
        </h1>

        <div className="w-[72px]" />
      </header>

      <main className="flex-1 space-y-4 px-4 pt-4">
        {/* 공유 가능한 결과 요약 카드 */}
        <div
          ref={shareCardRef}
          className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm"
        >
          {/* 우승 배너 */}
          <div
            className="px-5 py-5 text-white"
            style={{
              background: `linear-gradient(135deg, ${game.accentColor ?? '#4F46E5'} 0%, #0F172A 130%)`,
            }}
          >
            <div className="mb-3 flex items-center justify-between text-xs text-white/80">
              <span className="inline-flex items-center gap-1.5 font-bold">
                <GameIcon name={game.icon} size={15} />
                {game.title[lang]}
              </span>
              <span>{formattedDate}</span>
            </div>

            <div className="flex items-center gap-3">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-400/20 text-amber-300 ring-1 ring-amber-300/40">
                <Crown size={26} />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-amber-200">
                  {winners.length > 1
                    ? lang === 'ko'
                      ? '공동 우승'
                      : 'Co-Winners'
                    : lang === 'ko'
                      ? '우승자'
                      : 'Winner'}
                </p>
                <h2 className="truncate text-2xl font-black">
                  {winners.map((w) => w.name).join(' · ')}
                </h2>
                <p className="text-sm font-bold text-white/90">
                  {winners[0]?.totalScore ?? 0}
                  {lang === 'ko' ? '점' : ' pts'}
                </p>
              </div>
            </div>
          </div>

          {/* 최종 순위표 */}
          <div className="divide-y divide-slate-100 px-4 py-2">
            {results.map((player) => {
              const isFirst = player.rank === 1;
              return (
                <div
                  key={player.playerId}
                  className="flex items-center justify-between py-3"
                >
                  <div className="flex min-w-0 items-center gap-3">
                    <div
                      className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-sm font-black ${
                        isFirst
                          ? 'bg-amber-100 text-amber-700'
                          : player.rank === 2
                            ? 'bg-slate-200 text-slate-700'
                            : player.rank === 3
                              ? 'bg-orange-100 text-orange-700'
                              : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {isFirst ? <Medal size={18} /> : player.rank}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-extrabold text-slate-900">
                          {player.name}
                        </span>
                        {player.tiedWithOthers && (
                          <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-600">
                            {lang === 'ko' ? `공동 ${player.rank}위` : `T-${player.rank}`}
                          </span>
                        )}
                      </div>
                      {player.tieBreakerResolvedBy && (
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] font-medium text-indigo-600">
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
                    <span className="text-xl font-black tabular-nums text-slate-900">
                      {player.totalScore}
                    </span>
                    <span className="text-xs font-semibold text-slate-400">
                      {lang === 'ko' ? '점' : 'pts'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          {/* 항목별 최고 득점자 뱃지 */}
          {leaders.length > 0 && (
            <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3.5">
              <div className="mb-2 flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
                <Award size={14} className="text-indigo-600" />
                <span>
                  {lang === 'ko' ? '항목별 최고 득점' : 'Category Leaders'}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {leaders.map((leader) => (
                  <div
                    key={leader.categoryId}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200/80 bg-white px-2.5 py-1.5 text-[11px]"
                  >
                    <span
                      className="flex h-4 w-4 items-center justify-center rounded-sm text-white"
                      style={{ backgroundColor: leader.color }}
                    >
                      <GameIcon name={leader.icon} size={10} />
                    </span>
                    <span className="font-bold text-slate-700">
                      {leader.label[lang]}
                    </span>
                    <span className="text-slate-400">·</span>
                    <span className="font-extrabold text-slate-900">
                      {leader.winners.map((w) => w.name).join(', ')}
                    </span>
                    <span className="font-semibold text-indigo-600">
                      ({leader.score})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* 워터마크 */}
          <div className="flex items-center justify-between border-t border-slate-100 bg-white px-4 py-2.5 text-[10px] font-semibold text-slate-400">
            <span>BoardScore · Unofficial Companion App</span>
            <span>{results.length}P</span>
          </div>
        </div>

        {/* 상세 점수표 */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs">
          <div className="border-b border-slate-100 px-4 py-3">
            <h3 className="text-sm font-extrabold text-slate-900">
              {lang === 'ko' ? '항목별 상세 점수표' : 'Detailed Breakdown'}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-100 bg-slate-50">
                  <th className="px-3 py-2.5 font-bold text-slate-500">
                    {lang === 'ko' ? '항목' : 'Category'}
                  </th>
                  {results.map((player) => (
                    <th
                      key={player.playerId}
                      className="px-2.5 py-2.5 text-center font-extrabold text-slate-800"
                    >
                      {player.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {activeCategories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-3 py-2 font-semibold text-slate-700">
                      {category.label[lang]}
                    </td>
                    {results.map((player) => {
                      const score = player.categoryScores[category.id] ?? 0;
                      return (
                        <td
                          key={player.playerId}
                          className={`px-2.5 py-2 text-center font-bold tabular-nums ${
                            score < 0 ? 'text-rose-600' : 'text-slate-800'
                          }`}
                        >
                          {score}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-slate-50 font-black">
                  <td className="px-3 py-2.5 text-slate-900">
                    {lang === 'ko' ? '합계' : 'Total'}
                  </td>
                  {results.map((player) => (
                    <td
                      key={player.playerId}
                      className="px-2.5 py-2.5 text-center text-sm tabular-nums text-indigo-700"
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
          <div className="flex items-center justify-center gap-1.5 rounded-xl bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-700">
            <CheckCircle2 size={15} />
            <span>{exportStatus}</span>
          </div>
        )}

        {/* 하단 액션 버튼 */}
        <div className="space-y-2.5 pt-1">
          <button
            type="button"
            disabled={isExporting}
            onClick={handleExportPng}
            className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 bg-white text-sm font-bold text-slate-800 shadow-2xs transition active:scale-[0.99] disabled:opacity-50"
          >
            <Download size={18} className="text-indigo-600" />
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
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-indigo-600 text-base font-bold text-white shadow-md shadow-indigo-600/20 transition active:scale-[0.99] disabled:opacity-50"
          >
            <Home size={18} />
            <span>
              {isSaving
                ? lang === 'ko'
                  ? '저장 중...'
                  : 'Saving...'
                : lang === 'ko'
                  ? '전적 저장 후 홈으로'
                  : 'Save Match & Home'}
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
