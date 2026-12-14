import { useMemo, useState } from 'react';
import {
  ChevronRight,
  Clock,
  Dices,
  Fingerprint,
  Globe,
  Hash,
  Search,
  Sparkles,
  Star,
  Trophy,
  Users,
} from 'lucide-react';
import type { GameConfig, Language, MatchRecord } from '../engine/types';
import { GameIcon } from '../components/common/GameIcon';

interface HomePageProps {
  games: GameConfig[];
  recentMatches: MatchRecord[];
  favoriteGameIds: string[];
  lang: Language;
  onToggleLang: () => void;
  onToggleFavorite: (gameId: string) => void;
  onSelectGame: (game: GameConfig) => void;
}

const PLAYER_FILTERS = [
  { label: { ko: '전체', en: 'All' }, value: null },
  { label: { ko: '1인', en: '1P' }, value: 1 },
  { label: { ko: '2인', en: '2P' }, value: 2 },
  { label: { ko: '3인', en: '3P' }, value: 3 },
  { label: { ko: '4인', en: '4P' }, value: 4 },
  { label: { ko: '5+인', en: '5P+' }, value: 5 },
];

export function HomePage({
  games,
  recentMatches,
  favoriteGameIds,
  lang,
  onToggleLang,
  onToggleFavorite,
  onSelectGame,
}: HomePageProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [playerFilter, setPlayerFilter] = useState<number | null>(null);
  const [toolNotice, setToolNotice] = useState<string | null>(null);

  const triggerToolNotice = (toolName: string) => {
    setToolNotice(
      lang === 'ko'
        ? `[${toolName}] 미니 툴은 Phase 2에서 제공될 예정입니다.`
        : `[${toolName}] mini-tool is coming in Phase 2.`,
    );
    window.setTimeout(() => {
      setToolNotice((current) =>
        current && current.includes(toolName) ? null : current,
      );
    }, 2600);
  };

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

      return matchesQuery && matchesPlayers;
    });
  }, [games, searchQuery, playerFilter]);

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
    return resolved.length > 0 ? resolved : games;
  }, [favoriteGameIds, recentMatches, games]);

  const quickTools = [
    {
      id: 'first-player',
      label: lang === 'ko' ? '선 정하기' : 'First Player',
      icon: Fingerprint,
      accent: 'text-rose-600 bg-rose-50 border-rose-100',
    },
    {
      id: 'turn-timer',
      label: lang === 'ko' ? '턴 타이머' : 'Turn Timer',
      icon: Clock,
      accent: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      id: 'universal-board',
      label: lang === 'ko' ? '범용 점수판' : 'Free Board',
      icon: Hash,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
  ];

  return (
    <div className="flex min-h-dvh flex-col bg-slate-50 pb-8">
      {/* 상단 헤더 */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/95 px-4 py-3.5 backdrop-blur-md">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-indigo-600 text-white shadow-sm shadow-indigo-600/25">
              <Dices size={22} />
            </div>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight text-slate-900">
                {lang === 'ko' ? '보드스코어' : 'BoardScore'}
              </h1>
              <p className="text-[11px] font-medium text-slate-400">
                Unofficial Companion App
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleLang}
            className="flex min-h-[44px] items-center gap-1.5 rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-700 transition active:scale-95"
          >
            <Globe size={15} className="text-indigo-600" />
            <span>{lang === 'ko' ? 'KO' : 'EN'}</span>
          </button>
        </div>
      </header>

      <main className="flex-1 space-y-6 px-4 pt-4">
        {/* 상단 빠른 툴 바 */}
        <section aria-label={lang === 'ko' ? '빠른 테이블 툴' : 'Quick Table Tools'}>
          <div className="grid grid-cols-3 gap-2.5">
            {quickTools.map((tool) => {
              const Icon = tool.icon;
              return (
                <button
                  key={tool.id}
                  type="button"
                  onClick={() => triggerToolNotice(tool.label)}
                  className={`flex min-h-[72px] flex-col items-center justify-center gap-1.5 rounded-2xl border px-2 py-2.5 text-center transition active:scale-95 ${tool.accent}`}
                >
                  <Icon size={20} />
                  <span className="text-xs font-bold text-slate-800">
                    {tool.label}
                  </span>
                </button>
              );
            })}
          </div>
          {toolNotice && (
            <div className="mt-2.5 rounded-xl bg-slate-900 px-3.5 py-2.5 text-center text-xs font-medium text-white shadow-sm">
              {toolNotice}
            </div>
          )}
        </section>

        {/* 최근 플레이 / 즐겨찾기 가로 스크롤 */}
        <section>
          <div className="mb-2.5 flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">
              {lang === 'ko' ? '빠른 시작 · 즐겨찾기' : 'Quick Play & Favorites'}
            </h2>
            {recentMatches.length > 0 && (
              <span className="flex items-center gap-1 text-xs font-semibold text-indigo-600">
                <Trophy size={13} />
                {lang === 'ko'
                  ? `전적 ${recentMatches.length}건 저장됨`
                  : `${recentMatches.length} saved`}
              </span>
            )}
          </div>

          <div className="no-scrollbar -mx-4 flex gap-3 overflow-x-auto px-4 pb-1">
            {quickAccessGames.map((game) => {
              const isFav = favoriteGameIds.includes(game.gameId);
              return (
                <div
                  key={game.gameId}
                  className="relative flex w-44 shrink-0 flex-col justify-between overflow-hidden rounded-2xl p-3.5 text-white shadow-sm"
                  style={{
                    background: `linear-gradient(135deg, ${game.accentColor ?? '#4F46E5'} 0%, #1E293B 130%)`,
                  }}
                >
                  <div className="mb-4 flex items-start justify-between">
                    <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/20 backdrop-blur-xs">
                      <GameIcon name={game.icon} size={18} />
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleFavorite(game.gameId);
                      }}
                      aria-label={lang === 'ko' ? '즐겨찾기' : 'Favorite'}
                      className="flex h-8 w-8 items-center justify-center rounded-full bg-black/15 text-white transition active:scale-90"
                    >
                      <Star
                        size={15}
                        className={isFav ? 'fill-amber-300 text-amber-300' : 'text-white/80'}
                      />
                    </button>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectGame(game)}
                    className="text-left"
                  >
                    <p className="truncate text-sm font-extrabold">
                      {game.title[lang]}
                    </p>
                    <p className="mt-0.5 text-[11px] text-white/80">
                      {game.playerRange.min}~{game.playerRange.max}
                      {lang === 'ko' ? '인 · 바로 시작' : 'P · Start'}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* 지원 게임 목록 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold text-slate-900">
              {lang === 'ko' ? '지원 보드게임' : 'Supported Games'}
            </h2>
            <span className="text-xs font-medium text-slate-400">
              {filteredGames.length}
              {lang === 'ko' ? '종' : ' games'}
            </span>
          </div>

          {/* 검색 입력 */}
          <div className="relative">
            <Search
              size={17}
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={
                lang === 'ko'
                  ? '게임 이름으로 검색 (예: 세븐원더스, 윙스팬)'
                  : 'Search game title...'
              }
              className="min-h-[44px] w-full rounded-xl border border-slate-200 bg-white pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none"
            />
          </div>

          {/* 인원수 필터 */}
          <div className="no-scrollbar flex gap-1.5 overflow-x-auto pb-0.5">
            {PLAYER_FILTERS.map((filter) => {
              const active = playerFilter === filter.value;
              return (
                <button
                  key={filter.label.en}
                  type="button"
                  onClick={() => setPlayerFilter(filter.value)}
                  className={`min-h-[38px] shrink-0 rounded-xl px-3.5 text-xs font-bold transition ${
                    active
                      ? 'bg-slate-900 text-white shadow-2xs'
                      : 'border border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {filter.label[lang]}
                </button>
              );
            })}
          </div>

          {/* 게임 카드 리스트 */}
          <div className="space-y-2.5">
            {filteredGames.map((game) => {
              const baseCategoriesCount = game.categories.filter(
                (c) => !c.requiresExpansion,
              ).length;
              const expansionCount = game.expansions?.length ?? 0;

              return (
                <button
                  key={game.gameId}
                  type="button"
                  onClick={() => onSelectGame(game)}
                  className="flex min-h-[76px] w-full items-center gap-3.5 rounded-2xl border border-slate-200/80 bg-white p-3.5 text-left shadow-2xs transition hover:border-slate-300 active:scale-[0.99]"
                >
                  <div
                    className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl text-white shadow-xs"
                    style={{ backgroundColor: game.accentColor ?? '#4F46E5' }}
                  >
                    <GameIcon name={game.icon} size={24} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="truncate text-base font-extrabold text-slate-900">
                        {game.title[lang]}
                      </h3>
                      {game.isPro && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          PRO
                        </span>
                      )}
                    </div>
                    {game.subtitle && (
                      <p className="truncate text-xs text-slate-500">
                        {game.subtitle[lang]}
                      </p>
                    )}
                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-semibold text-slate-500">
                      <span className="inline-flex items-center gap-1 rounded-md bg-slate-100 px-2 py-0.5">
                        <Users size={11} />
                        {game.playerRange.min}~{game.playerRange.max}
                        {lang === 'ko' ? '인' : 'P'}
                      </span>
                      <span className="rounded-md bg-slate-100 px-2 py-0.5">
                        {lang === 'ko'
                          ? `${baseCategoriesCount}개 항목`
                          : `${baseCategoriesCount} categories`}
                      </span>
                      {expansionCount > 0 && (
                        <span className="inline-flex items-center gap-1 rounded-md bg-indigo-50 px-2 py-0.5 text-indigo-700">
                          <Sparkles size={11} />
                          {lang === 'ko'
                            ? `확장 ${expansionCount}`
                            : `${expansionCount} exp`}
                        </span>
                      )}
                    </div>
                  </div>

                  <ChevronRight size={18} className="shrink-0 text-slate-400" />
                </button>
              );
            })}

            {filteredGames.length === 0 && (
              <div className="rounded-2xl border border-dashed border-slate-200 bg-white px-4 py-8 text-center text-sm text-slate-500">
                {lang === 'ko'
                  ? '조건에 맞는 보드게임이 없습니다.'
                  : 'No matching games found.'}
              </div>
            )}
          </div>
        </section>

        {/* 최근 저장된 전적 미리보기 */}
        {recentMatches.length > 0 && (
          <section className="space-y-2.5">
            <h2 className="text-sm font-extrabold text-slate-900">
              {lang === 'ko' ? '최근 저장된 전적' : 'Recent Saved Matches'}
            </h2>
            <div className="space-y-2">
              {recentMatches.slice(0, 3).map((match) => {
                const game = games.find((g) => g.gameId === match.gameId);
                const topWinners = match.results.filter((r) => r.rank === 1);
                const dateLabel = new Date(match.playedAt).toLocaleDateString(
                  lang === 'ko' ? 'ko-KR' : 'en-US',
                  { month: 'short', day: 'numeric' },
                );

                return (
                  <div
                    key={match.matchId}
                    className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white px-3.5 py-3"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-bold text-slate-900">
                        {game ? game.title[lang] : match.gameId}
                      </p>
                      <p className="truncate text-xs text-slate-500">
                        {lang === 'ko' ? '우승' : 'Winner'}:{' '}
                        {topWinners.map((w) => w.name).join(', ')} (
                        {topWinners[0]?.totalScore ?? 0}
                        {lang === 'ko' ? '점' : ' pts'})
                      </p>
                    </div>
                    <span className="shrink-0 text-xs font-medium text-slate-400">
                      {dateLabel}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
