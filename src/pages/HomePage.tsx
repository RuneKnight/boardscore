import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Dices,
  Fingerprint,
  Globe,
  Hash,
  Lock,
  LockOpen,
  Search,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import type { GameConfig, Language, MatchRecord } from '../engine/types';
import { GameIcon } from '../components/common/GameIcon';

export type MiniToolId = 'first-player' | 'turn-timer' | 'universal-board';

interface HomePageProps {
  games: GameConfig[];
  recentMatches: MatchRecord[];
  favoriteGameIds: string[];
  proUnlocked: boolean;
  lang: Language;
  onToggleLang: () => void;
  onToggleProUnlocked: () => void;
  onToggleFavorite: (gameId: string) => void;
  onSelectGame: (game: GameConfig) => void;
  onOpenTool: (tool: MiniToolId) => void;
  onOpenHistory: () => void;
}

const PLAYER_FILTERS = [
  { label: { ko: '전체', en: 'All' }, value: null },
  { label: { ko: '1인', en: '1P' }, value: 1 },
  { label: { ko: '2인', en: '2P' }, value: 2 },
  { label: { ko: '3인', en: '3P' }, value: 3 },
  { label: { ko: '4인', en: '4P' }, value: 4 },
  { label: { ko: '5+인', en: '5P+' }, value: 5 },
];

type TierFilter = 'all' | 'free' | 'pro';

export function HomePage({
  games,
  recentMatches,
  favoriteGameIds,
  proUnlocked,
  lang,
  onToggleLang,
  onToggleProUnlocked,
  onToggleFavorite,
  onSelectGame,
  onOpenTool,
  onOpenHistory,
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [playerFilter, setPlayerFilter] = useState<number | null>(null);
  const [tierFilter, setTierFilter] = useState<TierFilter>('all');

  const filteredGames = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return games.filter((game) => {
      const matchesQuery =
        !q ||
        game.title.ko.toLowerCase().includes(q) ||
        game.title.en.toLowerCase().includes(q) ||
        game.subtitle?.ko.toLowerCase().includes(q) ||
        game.subtitle?.en.toLowerCase().includes(q);

      const matchesPlayers =
        playerFilter === null
          ? true
          : playerFilter === 5
            ? game.playerRange.max >= 5
            : playerFilter >= game.playerRange.min &&
              playerFilter <= game.playerRange.max;

      const matchesTier =
        tierFilter === 'all'
          ? true
          : tierFilter === 'free'
            ? !game.isPro
            : game.isPro;

      return matchesQuery && matchesPlayers && matchesTier;
    });
  }, [games, searchQuery, playerFilter, tierFilter]);

  const quickAccessGames = useMemo(() => {
    const orderedIds: string[] = [];
    for (const id of favoriteGameIds) {
      if (!orderedIds.includes(id)) orderedIds.push(id);
    }
    for (const match of recentMatches) {
      if (!orderedIds.includes(match.gameId)) orderedIds.push(match.gameId);
    }
    const resolved = orderedIds
      .map((id) => games.find((g) => g.gameId === id))
      .filter((g): g is GameConfig => Boolean(g));
    return resolved.length > 0 ? resolved : games.slice(0, 5);
  }, [favoriteGameIds, recentMatches, games]);

  const quickTools: {
    id: MiniToolId;
    label: string;
    caption: string;
    icon: typeof Fingerprint;
  }[] = [
    {
      id: 'first-player',
      label: lang === 'ko' ? '선 정하기' : 'First Player',
      caption: lang === 'ko' ? '2~8인 지목' : '2–8 Draw',
      icon: Fingerprint,
    },
    {
      id: 'turn-timer',
      label: lang === 'ko' ? '턴 타이머' : 'Turn Timer',
      caption: lang === 'ko' ? '제한 · 누적' : 'Limit / Clock',
      icon: Clock,
    },
    {
      id: 'universal-board',
      label: lang === 'ko' ? '범용 점수판' : 'Free Board',
      caption: lang === 'ko' ? '자유 +/-' : 'Free Tally',
      icon: Hash,
    },
  ];

  const freeCount = games.filter((g) => !g.isPro).length;
  const proCount = games.filter((g) => g.isPro).length;

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas pb-24">
      {/* 다크 월넛 상단 프레임 헤더 */}
      <header className="wood-walnut-surface sticky top-0 z-20 border-b border-[#b78738]/45 px-4 py-3.5 text-[#f7eedb]">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#dfc084]/45 bg-[#1b1009]/65 text-[#e6c278] shadow-inner">
              <Dices size={21} />
            </div>
            <div>
              <h1 className="font-serif-display text-lg font-bold tracking-tight text-[#fbf3e4]">
                {lang === 'ko' ? '보드스코어' : 'BoardScore'}
              </h1>
              <p className="text-[11px] font-medium tracking-wide text-[#d4b681]">
                Unofficial Tabletop Companion
              </p>
            </div>
          </div>

          <button
            id="lang-toggle-btn"
            type="button"
            onClick={onToggleLang}
            className="flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#c59b52]/40 bg-black/25 px-3 text-xs font-bold text-[#f3e1bc] transition active:scale-95"
          >
            <Globe size={14} className="text-[#dfc084]" />
            <span>{lang === 'ko' ? 'KO' : 'EN'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 space-y-5 px-4 pt-4">
        {/* 테이블 미니 툴 3종 — 오크 원목 조각 타일 트레이 */}
        <section aria-label={lang === 'ko' ? '테이블 미니 툴' : 'Table Mini Tools'}>
          <div className="mb-2 flex items-center justify-between px-0.5">
            <h2 className="font-serif-display text-sm font-bold text-[#2b1b10]">
              {lang === 'ko' ? '테이블 도구함' : 'Tabletop Tools'}
            </h2>
            <span className="text-[11px] font-semibold text-[#6b5038]">
              {lang === 'ko' ? '원탭 즉시 실행' : 'Instant Launch'}
            </span>
          </div>

          <div className="wood-recessed grid grid-cols-3 gap-2 rounded-2xl p-2">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  id={`tool-btn-${tool.id}`}
                  type="button"
                  onClick={() => onOpenTool(tool.id)}
                  className="wood-oak-tile flex min-h-[82px] flex-col items-center justify-center gap-1 rounded-xl px-2 py-2.5 text-center transition"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#2c1c12]/85 text-[#ecd097]">
                    <Icon size={17} />
                  </span>
                  <span className="text-xs font-extrabold text-[#22140b]">
                    {tool.label}
                  </span>
                  <span className="text-[10px] font-semibold text-[#5a3b22]">
                    {tool.caption}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* 즐겨찾기 / 빠른 시작 원목 명패 */}
        <section>
          <div className="mb-2 flex items-center justify-between px-0.5">
            <h2 className="font-serif-display text-sm font-bold text-[#2b1b10]">
              {lang === 'ko' ? '빠른 시작 · 즐겨찾기' : 'Quick Play'}
            </h2>
            {recentMatches.length > 0 && (
              <button
                type="button"
                onClick={onOpenHistory}
                className="flex items-center gap-1 text-xs font-bold text-[#6e482b] underline decoration-[#b78738] underline-offset-2"
              >
                <Trophy size={13} />
                {lang === 'ko'
                  ? `전적 ${recentMatches.length}건`
                  : `${recentMatches.length} matches`}
              </button>
            )}
          </div>

          <div className="no-scrollbar -mx-4 flex gap-2.5 overflow-x-auto px-4 pb-1">
            {quickAccessGames.map((game) => {
              const isFav = favoriteGameIds.includes(game.gameId);
              const isLocked = game.isPro && !proUnlocked;
              return (
                <div
                  key={game.gameId}
                  className="wood-walnut-surface relative flex w-44 shrink-0 flex-col justify-between overflow-hidden rounded-xl border border-[#b78738]/45 p-3.5 text-[#f7eedb] shadow-md"
                >
                  <div
                    className="absolute inset-x-0 top-0 h-1"
                    style={{ backgroundColor: game.accentColor ?? '#b78738' }}
                  />
                  <div className="mb-3.5 flex items-start justify-between">
                    <div
                      className="flex h-9 w-9 items-center justify-center rounded-lg border border-white/15 text-[#fffaf0]"
                      style={{ backgroundColor: game.accentColor ?? '#6e482b' }}
                    >
                      <GameIcon name={game.icon} size={18} />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(game.gameId);
                      }}
                      aria-label={lang === 'ko' ? '즐겨찾기' : 'Favorite'}
                      className="flex h-8 w-8 items-center justify-center rounded-md bg-black/25 text-[#f7eedb] transition active:scale-90"
                    >
                      <Star
                        size={14}
                        className={
                          isFav
                            ? 'fill-[#e6be6c] text-[#e6be6c]'
                            : 'text-[#d4be98]/60'
                        }
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectGame(game)}
                    className="text-left"
                  >
                    <p className="font-serif-display truncate text-sm font-bold text-[#fbf3e4]">
                      {game.title[lang]}
                    </p>
                    <p className="mt-0.5 text-[11px] font-medium text-[#d4bc92]">
                      {game.playerRange.min}~{game.playerRange.max}
                      {lang === 'ko' ? '인' : 'P'}
                      {isLocked ? ' · PRO' : lang === 'ko' ? ' · 점수 계산' : ' · Score'}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* MVP 테스트용 Pro 잠금 해제 스위치 바 */}
        <section>
          <button
            id="pro-unlock-toggle-btn"
            type="button"
            onClick={onToggleProUnlocked}
            className={`flex min-h-[52px] w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
              proUnlocked
                ? 'border-[#8fa98d] bg-[#e5efe2] text-[#1f4230]'
                : 'linen-sheet text-[#3b281a]'
            }`}
          >
            <div className="flex items-center gap-2.5">
              <span
                className={`flex h-8 w-8 items-center justify-center rounded-lg ${
                  proUnlocked
                    ? 'bg-[#2d5c45] text-[#f6f1e4]'
                    : 'bg-[#e6d5b5] text-[#7a5018]'
                }`}
              >
                {proUnlocked ? <LockOpen size={16} /> : <Lock size={16} />}
              </span>
              <div>
                <p className="text-xs font-extrabold">
                  {lang === 'ko'
                    ? proUnlocked
                      ? 'MVP 테스트: Pro 10종 잠금 해제됨'
                      : 'MVP 테스트: Pro 10종 무료 체험하기'
                    : proUnlocked
                      ? 'MVP Test: All 10 Pro Games Unlocked'
                      : 'MVP Test: Unlock All 10 Pro Games'}
                </p>
                <p className="text-[10px] opacity-75">
                  {lang === 'ko'
                    ? '아그리콜라 · 아크 노바 · 테라포밍 마스 등 전체 15종'
                    : 'Agricola, Ark Nova, Terraforming Mars & more'}
                </p>
              </div>
            </div>

            <div
              className={`flex h-6 w-11 shrink-0 items-center rounded-full p-0.5 transition-colors ${
                proUnlocked ? 'bg-[#2d5c45]' : 'bg-[#cbb695]'
              }`}
            >
              <div
                className={`h-5 w-5 rounded-full bg-[#fbf7ee] shadow-xs transition-transform ${
                  proUnlocked ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </div>
          </button>
        </section>

        {/* 지원 게임 15종 원장 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="font-serif-display text-sm font-bold text-[#2b1b10]">
              {lang === 'ko' ? '지원 보드게임 목록' : 'Supported Games'}
            </h2>
            <span className="text-xs font-bold tabular-nums text-[#67503d]">
              {filteredGames.length} / {games.length}
              {lang === 'ko' ? '종' : ''}
            </span>
          </div>

          {/* 검색 입력 */}
          <div className="relative">
            <Search
              size={16}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-[#856a4f]"
            />
            <input
              id="game-search-input"
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'ko'
                  ? '15종 보드게임 검색 (예: 아그리콜라, 아크 노바)'
                  : 'Search 15 games (e.g. Agricola, Ark Nova)'
              }
              className="min-h-[44px] w-full rounded-xl border border-[#c3ad8b] bg-[#f9f3e6] pl-10 pr-4 text-sm text-[#24170f] placeholder:text-[#967d62] shadow-inner focus:border-[#8c5d23] focus:outline-none"
            />
          </div>

          {/* 무료/Pro 티어 필터 + 인원 필터 */}
          <div className="flex items-center justify-between gap-2">
            <div className="grid grid-cols-3 gap-1">
              {(
                [
                  {
                    id: 'all',
                    label: lang === 'ko' ? `전체 ${games.length}` : `All ${games.length}`,
                  },
                  {
                    id: 'free',
                    label: lang === 'ko' ? `무료 ${freeCount}` : `Free ${freeCount}`,
                  },
                  {
                    id: 'pro',
                    label: `Pro ${proCount}`,
                  },
                ] as const
              ).map((tier) => (
                <button
                  key={tier.id}
                  id={`tier-filter-${tier.id}`}
                  type="button"
                  onClick={() => setTierFilter(tier.id)}
                  className={`min-h-[36px] rounded-lg px-2.5 text-[11px] font-extrabold whitespace-nowrap ${
                    tierFilter === tier.id
                      ? 'wood-btn-brass'
                      : 'wood-btn-secondary'
                  }`}
                >
                  {tier.label}
                </button>
              ))}
            </div>
          </div>

          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {PLAYER_FILTERS.map((filter) => {
              const active = playerFilter === filter.value;
              return (
                <button
                  key={filter.label.en}
                  type="button"
                  onClick={() => setPlayerFilter(filter.value)}
                  className={`min-h-[36px] shrink-0 rounded-lg px-3 text-xs font-bold ${
                    active ? 'wood-btn-primary' : 'wood-btn-secondary'
                  }`}
                >
                  {filter.label[lang]}
                </button>
              );
            })}
          </div>

          {/* 단일 리넨 원장 리스트 */}
          <div className="linen-sheet divide-y divide-[#dfd0b6] overflow-hidden rounded-2xl">
            {filteredGames.map((game) => {
              const baseCategoriesCount = game.categories.filter(
                (c) => !c.requiresExpansion,
              ).length;
              const expansionCount = game.expansions?.length ?? 0;
              const isLocked = game.isPro && !proUnlocked;

              return (
                <button
                  key={game.gameId}
                  id={`game-card-${game.gameId}`}
                  type="button"
                  onClick={() => onSelectGame(game)}
                  className="flex min-h-[76px] w-full items-center gap-3.5 px-4 py-3 text-left transition hover:bg-[#efe4ce]/65 active:bg-[#e8d9bc]"
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[#fffaf0] shadow-xs ${
                      isLocked ? 'opacity-75' : ''
                    }`}
                    style={{ backgroundColor: game.accentColor ?? '#6e482b' }}
                  >
                    <GameIcon name={game.icon} size={22} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <h3 className="font-serif-display truncate text-base font-bold text-[#24170f]">
                        {game.title[lang]}
                      </h3>
                      {game.isPro && (
                        <span
                          className={`inline-flex shrink-0 items-center gap-0.5 rounded px-1.5 py-0.5 text-[10px] font-extrabold ${
                            proUnlocked
                              ? 'border border-[#8fa98d] bg-[#e5efe2] text-[#224634]'
                              : 'border border-[#b78738]/45 bg-[#ecdab4] text-[#6d4512]'
                          }`}
                        >
                          {isLocked && <Lock size={9} />}
                          PRO
                        </span>
                      )}
                      <span className="shrink-0 text-[11px] font-semibold text-[#856a4f]">
                        {game.playerRange.min === game.playerRange.max
                          ? `${game.playerRange.min}${lang === 'ko' ? '인' : 'P'}`
                          : `${game.playerRange.min}~${game.playerRange.max}${lang === 'ko' ? '인' : 'P'}`}
                      </span>
                    </div>

                    {game.subtitle && (
                      <p className="mt-0.5 truncate text-xs text-[#67503d]">
                        {game.subtitle[lang]}
                      </p>
                    )}

                    <div className="mt-1 flex items-center gap-2 text-[11px] font-semibold text-[#856a4f]">
                      <span className="inline-flex items-center gap-1">
                        <Users size={11} />
                        {lang === 'ko'
                          ? `${baseCategoriesCount}개 항목`
                          : `${baseCategoriesCount} items`}
                      </span>
                      {expansionCount > 0 && (
                        <>
                          <span>·</span>
                          <span className="text-[#8a5b1e]">
                            {lang === 'ko'
                              ? `확장 ${expansionCount}종`
                              : `${expansionCount} exp`}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {isLocked ? (
                    <Lock size={16} className="shrink-0 text-[#9c7333]" />
                  ) : (
                    <ChevronRight
                      size={18}
                      className="shrink-0 text-[#9c8265]"
                    />
                  )}
                </button>
              );
            })}

            {filteredGames.length === 0 && (
              <div className="px-4 py-8 text-center text-sm font-medium text-[#755b44]">
                {lang === 'ko'
                  ? '조건에 맞는 보드게임이 없습니다.'
                  : 'No matching games found.'}
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
