import type { RefObject } from 'react';
import { toPng } from 'html-to-image';
import { Award, Crown, Medal, Scale } from 'lucide-react';
import type {
  CategoryLeader,
  GameConfig,
  Language,
  PlayerMatchResult,
} from '../../engine/types';
import { GameIcon } from '../common/GameIcon';

export type ShareCardFormat = 'vertical' | 'square';

interface ShareCardProps {
  cardRef?: RefObject<HTMLDivElement | null>;
  game: GameConfig;
  results: PlayerMatchResult[];
  leaders: CategoryLeader[];
  expansionsUsed: string[];
  playedAt: string;
  lang: Language;
  format: ShareCardFormat;
}

export async function exportShareCardPng(
  node: HTMLElement,
  filename: string,
  options?: { shareTitle?: string; preferWebShare?: boolean },
): Promise<'shared' | 'downloaded'> {
  const dataUrl = await toPng(node, {
    cacheBust: true,
    pixelRatio: 2,
    backgroundColor: '#f7f0e2',
  });

  if (
    options?.preferWebShare &&
    typeof navigator !== 'undefined' &&
    typeof navigator.share === 'function'
  ) {
    try {
      const response = await fetch(dataUrl);
      const blob = await response.blob();
      const file = new File([blob], filename, { type: 'image/png' });
      if (
        typeof navigator.canShare === 'function' &&
        navigator.canShare({ files: [file] })
      ) {
        await navigator.share({
          title: options.shareTitle ?? 'BoardScore',
          files: [file],
        });
        return 'shared';
      }
    } catch {
      // Fallback to file download if user cancels or platform rejects file share
    }
  }

  const link = document.createElement('a');
  link.download = filename;
  link.href = dataUrl;
  link.click();
  return 'downloaded';
}

export function ShareCard({
  cardRef,
  game,
  results,
  leaders,
  expansionsUsed,
  playedAt,
  lang,
  format,
}: ShareCardProps) {
  const winners = results.filter((r) => r.rank === 1);
  const formattedDate = new Date(playedAt).toLocaleDateString(
    lang === 'ko' ? 'ko-KR' : 'en-US',
    {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    },
  );

  const getCategoryLabel = (categoryId: string) =>
    game.categories.find((c) => c.id === categoryId)?.label[lang] ?? categoryId;

  const expansionText =
    expansionsUsed.length > 0
      ? expansionsUsed
          .map(
            (id) =>
              game.expansions?.find((e) => e.id === id)?.label[lang] ?? id,
          )
          .join(', ')
      : null;

  if (format === 'square') {
    const displayedPlayers = results.slice(0, 5);
    return (
      <div
        ref={cardRef}
        id="share-card-square"
        className="wood-walnut-surface relative flex aspect-square w-full flex-col justify-between overflow-hidden rounded-2xl border-2 border-[#b78738]/70 p-5 text-[#f7eedb] shadow-lg"
      >
        <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#dfc084]/25" />

        {/* 상단 게임 & 날짜 */}
        <div className="relative z-10 flex items-center justify-between text-xs text-[#dfc084]">
          <span className="inline-flex items-center gap-1.5 font-extrabold">
            <span
              className="flex h-6 w-6 items-center justify-center rounded-md text-[#fffaf0]"
              style={{ backgroundColor: game.accentColor ?? '#6e482b' }}
            >
              <GameIcon name={game.icon} size={13} />
            </span>
            <span className="font-serif-display text-sm text-[#fffaf0]">
              {game.title[lang]}
            </span>
          </span>
          <span className="font-medium">{formattedDate}</span>
        </div>

        {/* 중앙 우승자 하이라이트 */}
        <div className="relative z-10 my-2 text-center">
          <div className="mx-auto mb-1.5 flex h-11 w-11 items-center justify-center rounded-full border border-[#e6be6c]/60 bg-[#1a0f08]/75 text-[#e8c374]">
            <Crown size={22} />
          </div>
          <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#dfc084]">
            {winners.length > 1
              ? lang === 'ko'
                ? '공동 우승'
                : 'CO-WINNERS'
              : lang === 'ko'
                ? '오늘의 우승'
                : 'WINNER'}
          </p>
          <h2 className="font-serif-display mt-0.5 truncate text-2xl font-black text-[#fffaf0]">
            {winners.map((w) => w.name).join(' · ')}
          </h2>
          <p className="font-serif-display text-lg font-extrabold tabular-nums text-[#e8c98a]">
            {winners[0]?.totalScore ?? 0}
            {lang === 'ko' ? '점' : ' pts'}
          </p>
        </div>

        {/* 컴팩트 순위 목록 */}
        <div className="relative z-10 rounded-xl border border-[#dfc084]/25 bg-[#1a0f08]/65 px-3.5 py-2">
          <div className="divide-y divide-[#dfc084]/15">
            {displayedPlayers.map((player) => (
              <div
                key={player.playerId}
                className="flex items-center justify-between py-1 text-xs"
              >
                <div className="flex min-w-0 items-center gap-2">
                  <span
                    className={`w-5 text-center font-black tabular-nums ${
                      player.rank === 1 ? 'text-[#e8c374]' : 'text-[#bfa67c]'
                    }`}
                  >
                    {player.rank}
                  </span>
                  <span className="truncate font-bold text-[#f7eedb]">
                    {player.name}
                  </span>
                </div>
                <span className="font-extrabold tabular-nums text-[#f3d99d]">
                  {player.totalScore}
                  {lang === 'ko' ? '점' : ' pts'}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* 워터마크 */}
        <div className="relative z-10 mt-2 flex items-center justify-between text-[10px] font-semibold tracking-wide text-[#c8ae84]">
          <span>BoardScore · Unofficial Companion</span>
          <span>
            {expansionText ? `+${expansionText} · ` : ''}
            {results.length}P
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      ref={cardRef}
      id="share-card-vertical"
      className="linen-sheet overflow-hidden rounded-2xl"
    >
      {/* 월넛 우승 명패 */}
      <div className="wood-walnut-surface border-b border-[#b78738]/55 px-5 py-5 text-[#f7eedb]">
        <div className="mb-3 flex items-center justify-between text-xs text-[#dfc084]">
          <span className="inline-flex items-center gap-1.5 font-bold">
            <GameIcon name={game.icon} size={15} />
            {game.title[lang]}
            {expansionText ? ` (+${expansionText})` : ''}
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
  );
}
