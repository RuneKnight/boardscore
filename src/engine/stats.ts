import type { GameConfig, MatchRecord } from './types';

export interface PlayerWinStat {
  playerId: string;
  name: string;
  gamesPlayed: number;
  wins: number;
  winRate: number; // 0 ~ 100 (소수점 첫째 자리 반올림)
  averageScore: number;
  highestScore: number;
}

export interface GameHistoryStat {
  gameId: string;
  playCount: number;
  highestScore: number;
  averageWinningScore: number;
  lastPlayedAt: string;
}

export interface HistoryStatsSummary {
  totalMatches: number;
  uniquePlayers: number;
  playerStats: PlayerWinStat[];
  gameStats: GameHistoryStat[];
}

function roundOneDecimal(value: number): number {
  return Math.round(value * 10) / 10;
}

export function computeHistoryStats(
  matches: MatchRecord[],
  filterGameId?: string | null,
): HistoryStatsSummary {
  const scopedMatches = filterGameId
    ? matches.filter((m) => m.gameId === filterGameId)
    : matches;

  const playerMap = new Map<
    string,
    {
      playerId: string;
      name: string;
      gamesPlayed: number;
      wins: number;
      totalPoints: number;
      highestScore: number;
    }
  >();

  const gameMap = new Map<
    string,
    {
      gameId: string;
      playCount: number;
      highestScore: number;
      winningScoreSum: number;
      lastPlayedAt: string;
    }
  >();

  for (const match of scopedMatches) {
    // 게임별 집계
    const existingGame = gameMap.get(match.gameId);
    const winningScore =
      match.results.find((r) => r.rank === 1)?.totalScore ?? 0;
    const matchMax = match.results.reduce(
      (max, r) => (r.totalScore > max ? r.totalScore : max),
      -Infinity,
    );
    const safeMatchMax = Number.isFinite(matchMax) ? matchMax : 0;

    if (!existingGame) {
      gameMap.set(match.gameId, {
        gameId: match.gameId,
        playCount: 1,
        highestScore: safeMatchMax,
        winningScoreSum: winningScore,
        lastPlayedAt: match.playedAt,
      });
    } else {
      existingGame.playCount += 1;
      if (safeMatchMax > existingGame.highestScore) {
        existingGame.highestScore = safeMatchMax;
      }
      existingGame.winningScoreSum += winningScore;
      if (match.playedAt > existingGame.lastPlayedAt) {
        existingGame.lastPlayedAt = match.playedAt;
      }
    }

    // 플레이어별 집계 (동일 이름/ID 기준, ID 우선)
    for (const res of match.results) {
      const key = res.playerId || res.name;
      const existing = playerMap.get(key);
      const isWin = res.rank === 1 ? 1 : 0;

      if (!existing) {
        playerMap.set(key, {
          playerId: key,
          name: res.name,
          gamesPlayed: 1,
          wins: isWin,
          totalPoints: res.totalScore,
          highestScore: res.totalScore,
        });
      } else {
        existing.name = res.name;
        existing.gamesPlayed += 1;
        existing.wins += isWin;
        existing.totalPoints += res.totalScore;
        if (res.totalScore > existing.highestScore) {
          existing.highestScore = res.totalScore;
        }
      }
    }
  }

  const playerStats: PlayerWinStat[] = Array.from(playerMap.values())
    .map((p) => ({
      playerId: p.playerId,
      name: p.name,
      gamesPlayed: p.gamesPlayed,
      wins: p.wins,
      winRate: roundOneDecimal((p.wins / p.gamesPlayed) * 100),
      averageScore: roundOneDecimal(p.totalPoints / p.gamesPlayed),
      highestScore: p.highestScore,
    }))
    .sort((a, b) => {
      if (b.winRate !== a.winRate) return b.winRate - a.winRate;
      if (b.wins !== a.wins) return b.wins - a.wins;
      return b.gamesPlayed - a.gamesPlayed;
    });

  const gameStats: GameHistoryStat[] = Array.from(gameMap.values())
    .map((g) => ({
      gameId: g.gameId,
      playCount: g.playCount,
      highestScore: g.highestScore,
      averageWinningScore: roundOneDecimal(g.winningScoreSum / g.playCount),
      lastPlayedAt: g.lastPlayedAt,
    }))
    .sort((a, b) => {
      if (b.playCount !== a.playCount) return b.playCount - a.playCount;
      return b.lastPlayedAt.localeCompare(a.lastPlayedAt);
    });

  return {
    totalMatches: scopedMatches.length,
    uniquePlayers: playerStats.length,
    playerStats,
    gameStats,
  };
}

export function groupMatchesByDate(
  matches: MatchRecord[],
  locale: 'ko-KR' | 'en-US' = 'ko-KR',
): { dateKey: string; dateLabel: string; matches: MatchRecord[] }[] {
  const sorted = [...matches].sort((a, b) =>
    b.playedAt.localeCompare(a.playedAt),
  );
  const groups = new Map<string, { dateLabel: string; matches: MatchRecord[] }>();

  for (const match of sorted) {
    const dt = new Date(match.playedAt);
    const dateKey = Number.isNaN(dt.getTime())
      ? 'unknown'
      : `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    const dateLabel = Number.isNaN(dt.getTime())
      ? match.playedAt
      : dt.toLocaleDateString(locale, {
          year: 'numeric',
          month: 'long',
          day: 'numeric',
          weekday: 'short',
        });

    const group = groups.get(dateKey);
    if (!group) {
      groups.set(dateKey, { dateLabel, matches: [match] });
    } else {
      group.matches.push(match);
    }
  }

  return Array.from(groups.entries()).map(([dateKey, value]) => ({
    dateKey,
    dateLabel: value.dateLabel,
    matches: value.matches,
  }));
}

export function resolveGameTitle(
  games: GameConfig[],
  gameId: string,
  lang: 'ko' | 'en',
): string {
  const found = games.find((g) => g.gameId === gameId);
  return found ? found.title[lang] : gameId;
}
