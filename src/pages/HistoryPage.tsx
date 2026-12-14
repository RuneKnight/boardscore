import { useMemo, useRef, useState } from 'react';
import {
  CalendarDays,
  CheckCircle2,
  Crown,
  Download,
  History,
  LayoutList,
  Share2,
  Square,
  Trash2,
  Trophy,
  Users,
  X,
} from 'lucide-react';
import { getCategoryLeaders } from '../engine/calculator';
import {
  computeHistoryStats,
  groupMatchesByDate,
  resolveGameTitle,
} from '../engine/stats';
import type { GameConfig, Language, MatchRecord } from '../engine/types';
import { GameIcon } from '../components/common/GameIcon';
import {
  exportShareCardPng,
  ShareCard,
  type ShareCardFormat,
} from '../components/share/ShareCard';

interface HistoryPageProps {
  games: GameConfig[];
  matches: MatchRecord[];
  lang: Language;
  onDeleteMatch: (matchId: string) => Promise<void>;
  onGoHome: () => void;
}

export function HistoryPage({
  games,
  matches,
  lang,
  onDeleteMatch,
  onGoHome,
}: HistoryPageProps) {
  const [selectedGameId, setSelectedGameId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [inspectingMatch, setInspectingMatch] = useState<MatchRecord | null>(
    null,
  );
  const [shareFormat, setShareFormat] = useState<ShareCardFormat>('vertical');
  const [isExporting, setIsExporting] = useState(false);
  const [exportMessage, setExportMessage] = useState<string | null>(null);
  const modalCardRef = useRef<HTMLDivElement>(null);

  const stats = useMemo(
    () => computeHistoryStats(matches, selectedGameId),
    [matches, selectedGameId],
  );

  const filteredMatches = useMemo(
    () =>
      selectedGameId
        ? matches.filter((m) => m.gameId === selectedGameId)
        : matches,
    [matches, selectedGameId],
  );

  const groupedMatches = useMemo(
    () =>
      groupMatchesByDate(filteredMatches, lang === 'ko' ? 'ko-KR' : 'en-US'),
    [filteredMatches, lang],
  );

  const playedGameIds = useMemo(
    () => new Set(matches.map((m) => m.gameId)),
    [matches],
  );

  const filterGames = useMemo(
    () => games.filter((g) => playedGameIds.has(g.gameId)),
    [games, playedGameIds],
  );

  const handleDelete = async (matchId: string) => {
    if (deletingId) return;
    setDeletingId(matchId);
    try {
      await onDeleteMatch(matchId);
      if (inspectingMatch?.matchId === matchId) {
        setInspectingMatch(null);
      }
    } finally {
      setDeletingId(null);
    }
  };

  const inspectingGame = inspectingMatch
    ? games.find((g) => g.gameId === inspectingMatch.gameId)
    : undefined;

  const inspectingLeaders = useMemo(() => {
    if (!inspectingMatch || !inspectingGame) return [];
    return getCategoryLeaders(
      inspectingGame,
      inspectingMatch.results,
      inspectingMatch.expansionsUsed,
    );
  }, [inspectingMatch, inspectingGame]);

  const handleExportHistoricalCard = async (preferWebShare: boolean) => {
    if (!modalCardRef.current || !inspectingGame || isExporting) return;
    setIsExporting(true);
    setExportMessage(null);
    try {
      const outcome = await exportShareCardPng(
        modalCardRef.current,
        `boardscore-${inspectingGame.gameId}-${shareFormat}-${Date.now()}.png`,
        {
          shareTitle: `${inspectingGame.title[lang]} — BoardScore`,
          preferWebShare,
        },
      );
      setExportMessage(
        outcome === 'shared'
          ? lang === 'ko'
            ? '결과 카드를 공유했습니다.'
            : 'Shared result card.'
          : lang === 'ko'
            ? 'PNG 이미지를 저장했습니다.'
            : 'Saved PNG image.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas pb-24">
      <header className="wood-walnut-surface sticky top-0 z-20 border-b border-[#b78738]/45 px-4 py-3.5 text-[#f7eedb]">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-serif-display text-lg font-bold tracking-tight">
              {lang === 'ko' ? '전적 및 통계 원장' : 'Match Ledger & Stats'}
            </h1>
            <p className="text-[11px] text-[#dfc084]">
              {lang === 'ko'
                ? '기록을 탭하면 결과 공유 카드를 다시 열 수 있습니다'
                : 'Tap any match to re-open its shareable scorecard'}
            </p>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#c59b52]/40 bg-black/25 text-[#dfc084]">
            <History size={20} />
          </div>
        </div>
      </header>

      <main className="flex-1 space-y-5 px-4 pt-4">
        {/* 플레이한 게임 필터 */}
        {filterGames.length > 0 && (
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            <button
              type="button"
              onClick={() => setSelectedGameId(null)}
              className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-bold ${
                selectedGameId === null
                  ? 'wood-btn-primary'
                  : 'wood-btn-secondary'
              }`}
            >
              {lang === 'ko'
                ? `전체 (${matches.length})`
                : `All (${matches.length})`}
            </button>
            {filterGames.map((game) => {
              const count = matches.filter(
                (m) => m.gameId === game.gameId,
              ).length;
              const active = selectedGameId === game.gameId;
              return (
                <button
                  key={game.gameId}
                  type="button"
                  onClick={() => setSelectedGameId(game.gameId)}
                  className={`min-h-[40px] shrink-0 rounded-lg px-3.5 text-xs font-bold ${
                    active ? 'wood-btn-primary' : 'wood-btn-secondary'
                  }`}
                >
                  {game.title[lang]} ({count})
                </button>
              );
            })}
          </div>
        )}

        {filteredMatches.length === 0 ? (
          <section className="linen-sheet rounded-2xl px-6 py-10 text-center">
            <Trophy size={34} className="mx-auto mb-3 text-[#b78738]" />
            <h2 className="font-serif-display text-base font-bold text-[#24170f]">
              {lang === 'ko'
                ? '아직 저장된 전적이 없습니다'
                : 'No saved matches yet'}
            </h2>
            <p className="mt-1.5 text-xs text-[#67503d]">
              {lang === 'ko'
                ? '게임을 마치고 결과 화면에서 [전적 저장]을 누르면 날짜별 기록과 승률이 자동으로 집계됩니다.'
                : 'Complete a game and save the match to see win rates and match history here.'}
            </p>
            <button
              type="button"
              onClick={onGoHome}
              className="wood-btn-brass mt-5 inline-flex min-h-[44px] items-center justify-center rounded-xl px-5 text-sm font-bold"
            >
              {lang === 'ko' ? '게임 선택하러 가기' : 'Browse Games'}
            </button>
          </section>
        ) : (
          <>
            {/* 핵심 지표 스트립 */}
            <section className="linen-sheet grid grid-cols-3 divide-x divide-[#d8c7ab] rounded-2xl py-3.5 text-center">
              <div>
                <p className="text-[11px] font-semibold text-[#755b44]">
                  {lang === 'ko' ? '총 플레이' : 'Matches'}
                </p>
                <p className="font-serif-display mt-0.5 text-2xl font-black tabular-nums text-[#24170f]">
                  {stats.totalMatches}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#755b44]">
                  {lang === 'ko' ? '참여 인원' : 'Players'}
                </p>
                <p className="font-serif-display mt-0.5 text-2xl font-black tabular-nums text-[#24170f]">
                  {stats.uniquePlayers}
                </p>
              </div>
              <div>
                <p className="text-[11px] font-semibold text-[#755b44]">
                  {lang === 'ko' ? '최다 우승' : 'Top Winner'}
                </p>
                <p className="font-serif-display mt-1 truncate px-1 text-base font-black text-[#8f5b17]">
                  {stats.playerStats[0]?.name ?? '-'}
                </p>
              </div>
            </section>

            {/* 플레이어별 승률 요약 */}
            <section className="linen-sheet overflow-hidden rounded-2xl">
              <div className="flex items-center justify-between border-b border-[#d8c7ab] bg-[#efe4ce]/70 px-4 py-3">
                <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#24170f]">
                  <Users size={15} className="text-[#8c5d23]" />
                  <span>
                    {lang === 'ko' ? '플레이어별 승률 요약' : 'Player Win Rates'}
                  </span>
                </h2>
                <span className="text-[11px] font-semibold text-[#755b44]">
                  {lang === 'ko' ? '승률 · 평균 점수' : 'Win % · Avg'}
                </span>
              </div>

              <div className="divide-y divide-[#e2d4bc]">
                {stats.playerStats.map((player, idx) => (
                  <div key={player.playerId} className="px-4 py-3">
                    <div className="mb-1.5 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span
                          className={`flex h-6 w-6 items-center justify-center rounded-md text-xs font-black ${
                            idx === 0
                              ? 'bg-[#b78738] text-white'
                              : 'bg-[#e6d8be] text-[#5c4430]'
                          }`}
                        >
                          {idx === 0 ? <Crown size={13} /> : idx + 1}
                        </span>
                        <span className="text-sm font-extrabold text-[#24170f]">
                          {player.name}
                        </span>
                        <span className="text-xs font-semibold tabular-nums text-[#755b44]">
                          {player.wins}
                          {lang === 'ko' ? '승' : 'W'} / {player.gamesPlayed}
                          {lang === 'ko' ? '전' : 'G'}
                        </span>
                      </div>

                      <div className="text-right tabular-nums">
                        <span className="text-sm font-black text-[#2d5c45]">
                          {player.winRate}%
                        </span>
                        <span className="ml-2 text-xs font-semibold text-[#755b44]">
                          {lang === 'ko' ? '평균 ' : 'Avg '}
                          {player.averageScore}
                        </span>
                      </div>
                    </div>

                    <div className="h-2 overflow-hidden rounded-full bg-[#e4d6bc]">
                      <div
                        className="h-full rounded-full bg-[#2d5c45]"
                        style={{ width: `${Math.max(4, player.winRate)}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>

            {/* 게임별 통계 요약 */}
            {selectedGameId === null && stats.gameStats.length > 0 && (
              <section className="linen-sheet overflow-hidden rounded-2xl">
                <div className="border-b border-[#d8c7ab] bg-[#efe4ce]/70 px-4 py-3">
                  <h2 className="flex items-center gap-1.5 text-sm font-extrabold text-[#24170f]">
                    <Trophy size={15} className="text-[#8c5d23]" />
                    <span>
                      {lang === 'ko' ? '게임별 기록 요약' : 'Game Breakdown'}
                    </span>
                  </h2>
                </div>
                <div className="divide-y divide-[#e2d4bc]">
                  {stats.gameStats.map((gStat) => {
                    const gameMeta = games.find(
                      (g) => g.gameId === gStat.gameId,
                    );
                    return (
                      <div
                        key={gStat.gameId}
                        className="flex items-center justify-between px-4 py-3"
                      >
                        <div className="flex items-center gap-2.5">
                          <span
                            className="flex h-8 w-8 items-center justify-center rounded-lg text-white"
                            style={{
                              backgroundColor:
                                gameMeta?.accentColor ?? '#6e482b',
                            }}
                          >
                            <GameIcon name={gameMeta?.icon} size={16} />
                          </span>
                          <div>
                            <p className="text-sm font-bold text-[#24170f]">
                              {resolveGameTitle(games, gStat.gameId, lang)}
                            </p>
                            <p className="text-[11px] tabular-nums text-[#755b44]">
                              {lang === 'ko'
                                ? `평균 우승 ${gStat.averageWinningScore}점 · 최고 ${gStat.highestScore}점`
                                : `Avg Win ${gStat.averageWinningScore} · Best ${gStat.highestScore}`}
                            </p>
                          </div>
                        </div>

                        <span className="rounded-md bg-[#e8dac0] px-2.5 py-1 text-xs font-extrabold tabular-nums text-[#3b281a]">
                          {gStat.playCount}
                          {lang === 'ko' ? '회' : 'x'}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}

            {/* 날짜별 플레이 기록 */}
            <section className="space-y-3">
              <h2 className="flex items-center gap-1.5 px-1 text-sm font-extrabold text-[#2e1e13]">
                <CalendarDays size={15} className="text-[#6e482b]" />
                <span>
                  {lang === 'ko' ? '날짜별 플레이 기록' : 'Matches by Date'}
                </span>
              </h2>

              {groupedMatches.map((group) => (
                <div key={group.dateKey} className="space-y-2">
                  <p className="px-1 text-xs font-bold text-[#5c432d]">
                    {group.dateLabel}
                  </p>

                  {group.matches.map((match) => {
                    const gameMeta = games.find(
                      (g) => g.gameId === match.gameId,
                    );
                    const timeLabel = new Date(
                      match.playedAt,
                    ).toLocaleTimeString(lang === 'ko' ? 'ko-KR' : 'en-US', {
                      hour: '2-digit',
                      minute: '2-digit',
                    });

                    return (
                      <article
                        key={match.matchId}
                        className="linen-sheet overflow-hidden rounded-xl"
                      >
                        <div className="flex items-center justify-between border-b border-[#e2d4bc] bg-[#efe4ce]/55 px-3.5 py-2.5">
                          <button
                            type="button"
                            onClick={() => {
                              setExportMessage(null);
                              setInspectingMatch(match);
                            }}
                            className="flex flex-1 items-center gap-2 text-left"
                          >
                            <span
                              className="flex h-7 w-7 shrink-0 items-center justify-center rounded-md text-white"
                              style={{
                                backgroundColor:
                                  gameMeta?.accentColor ?? '#6e482b',
                              }}
                            >
                              <GameIcon name={gameMeta?.icon} size={14} />
                            </span>
                            <div>
                              <h3 className="text-sm font-extrabold text-[#24170f]">
                                {resolveGameTitle(games, match.gameId, lang)}
                              </h3>
                              <p className="text-[10px] font-medium text-[#7a614b]">
                                {timeLabel}
                                {match.expansionsUsed.length > 0
                                  ? ` · +${match.expansionsUsed.join(', ')}`
                                  : ''}
                              </p>
                            </div>
                          </button>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                setExportMessage(null);
                                setInspectingMatch(match);
                              }}
                              aria-label={lang === 'ko' ? '카드 공유' : 'Share card'}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#7d4f16] hover:bg-[#e8d9be]"
                            >
                              <Share2 size={15} />
                            </button>
                            <button
                              type="button"
                              disabled={deletingId === match.matchId}
                              onClick={() => handleDelete(match.matchId)}
                              aria-label={lang === 'ko' ? '기록 삭제' : 'Delete match'}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-[#8c7158] hover:bg-[#e8d9be] hover:text-[#a93f2e] disabled:opacity-40"
                            >
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => {
                            setExportMessage(null);
                            setInspectingMatch(match);
                          }}
                          className="w-full divide-y divide-[#ebe0cc] px-3.5 py-1.5 text-left"
                        >
                          {match.results.map((r) => (
                            <div
                              key={r.playerId}
                              className="flex items-center justify-between py-1.5 text-xs"
                            >
                              <div className="flex items-center gap-2">
                                <span
                                  className={`w-5 text-center font-black tabular-nums ${
                                    r.rank === 1
                                      ? 'text-[#a36f1f]'
                                      : 'text-[#8c7158]'
                                  }`}
                                >
                                  {r.rank === 1 ? '1st' : `${r.rank}`}
                                </span>
                                <span
                                  className={
                                    r.rank === 1
                                      ? 'font-extrabold text-[#24170f]'
                                      : 'font-semibold text-[#5a4330]'
                                  }
                                >
                                  {r.name}
                                </span>
                              </div>
                              <span className="font-extrabold tabular-nums text-[#24170f]">
                                {r.totalScore}
                                {lang === 'ko' ? '점' : ' pts'}
                              </span>
                            </div>
                          ))}
                        </button>
                      </article>
                    );
                  })}
                </div>
              ))}
            </section>
          </>
        )}
      </main>

      {/* 과거 전적 결과 카드 재공유 모달 */}
      {inspectingMatch && inspectingGame && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#180e07]/75 p-0 backdrop-blur-[2px]"
          onClick={() => setInspectingMatch(null)}
        >
          <div
            className="wood-oak-canvas max-h-[90dvh] w-full max-w-md overflow-y-auto rounded-t-3xl border-t-2 border-[#b78738]/60 p-4 pb-7 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between">
              <h2 className="font-serif-display text-base font-bold text-[#24170f]">
                {lang === 'ko' ? '저장된 결과 공유 카드' : 'Saved Result Card'}
              </h2>
              <button
                id="history-share-modal-close"
                type="button"
                onClick={() => setInspectingMatch(null)}
                className="wood-btn-secondary flex min-h-[40px] min-w-[40px] items-center justify-center rounded-lg"
                aria-label={lang === 'ko' ? '닫기' : 'Close'}
              >
                <X size={18} />
              </button>
            </div>

            <div className="wood-recessed mb-3 grid grid-cols-2 gap-1.5 rounded-xl p-1">
              <button
                type="button"
                onClick={() => setShareFormat('vertical')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold ${
                  shareFormat === 'vertical'
                    ? 'wood-btn-primary text-[#f9f1e1]'
                    : 'text-[#4e3826]'
                }`}
              >
                <LayoutList size={14} />
                <span>{lang === 'ko' ? '클래식 원장형' : 'Classic'}</span>
              </button>
              <button
                type="button"
                onClick={() => setShareFormat('square')}
                className={`flex min-h-[40px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold ${
                  shareFormat === 'square'
                    ? 'wood-btn-primary text-[#f9f1e1]'
                    : 'text-[#4e3826]'
                }`}
              >
                <Square size={14} />
                <span>{lang === 'ko' ? '정사각형 1:1' : 'Square 1:1'}</span>
              </button>
            </div>

            <ShareCard
              cardRef={modalCardRef}
              game={inspectingGame}
              results={inspectingMatch.results}
              leaders={inspectingLeaders}
              expansionsUsed={inspectingMatch.expansionsUsed}
              playedAt={inspectingMatch.playedAt}
              lang={lang}
              format={shareFormat}
            />

            {exportMessage && (
              <div className="mt-3 flex items-center justify-center gap-1.5 rounded-xl border border-[#aac4ae] bg-[#e6efe4] px-3 py-2 text-xs font-bold text-[#224634]">
                <CheckCircle2 size={14} />
                <span>{exportMessage}</span>
              </div>
            )}

            <div className="mt-3 grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExportHistoricalCard(false)}
                className="wood-btn-secondary flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl text-sm font-bold disabled:opacity-50"
              >
                <Download size={16} className="text-[#8c5d23]" />
                <span>{lang === 'ko' ? 'PNG 저장' : 'Save PNG'}</span>
              </button>
              <button
                type="button"
                disabled={isExporting}
                onClick={() => handleExportHistoricalCard(true)}
                className="wood-btn-brass flex min-h-[48px] items-center justify-center gap-1.5 rounded-xl text-sm font-extrabold disabled:opacity-50"
              >
                <Share2 size={16} />
                <span>{lang === 'ko' ? '다시 공유' : 'Share Again'}</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
