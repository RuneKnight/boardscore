export type TimerMode = 'countdown' | 'elapsed';

export interface TimerPlayerState {
  id: string;
  name: string;
  remainingMs: number;
  elapsedMs: number;
  turnsTaken: number;
}

export interface UniversalPlayer {
  id: string;
  name: string;
  score: number;
}

export interface RankedUniversalPlayer extends UniversalPlayer {
  rank: number;
}

export function formatDurationMs(ms: number): string {
  const isNegative = ms < 0;
  const absSeconds = Math.floor(Math.abs(ms) / 1000);
  const hours = Math.floor(absSeconds / 3600);
  const minutes = Math.floor((absSeconds % 3600) / 60);
  const seconds = absSeconds % 60;

  const prefix = isNegative ? '-' : '';
  if (hours > 0) {
    return `${prefix}${hours}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${prefix}${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export function tickTimerPlayer(
  player: TimerPlayerState,
  deltaMs: number,
  mode: TimerMode,
): TimerPlayerState {
  const safeDelta = Math.max(0, deltaMs);
  if (mode === 'countdown') {
    return {
      ...player,
      remainingMs: Math.max(0, player.remainingMs - safeDelta),
      elapsedMs: player.elapsedMs + safeDelta,
    };
  }
  return {
    ...player,
    elapsedMs: player.elapsedMs + safeDelta,
  };
}

export function advanceTurnIndex(
  currentIndex: number,
  playerCount: number,
): number {
  if (playerCount <= 0) return 0;
  return (currentIndex + 1) % playerCount;
}

export function rankUniversalPlayers(
  players: UniversalPlayer[],
): RankedUniversalPlayer[] {
  const sorted = [...players].sort((a, b) => b.score - a.score);
  const ranked: RankedUniversalPlayer[] = [];

  for (let i = 0; i < sorted.length; i += 1) {
    const current = sorted[i];
    const rank =
      i > 0 && sorted[i - 1].score === current.score
        ? ranked[i - 1].rank
        : i + 1;
    ranked.push({ ...current, rank });
  }

  return ranked;
}

export function pickRandomWinnerIndex(
  count: number,
  randomFn: () => number = Math.random,
): number {
  if (count <= 0) return -1;
  const raw = Math.floor(randomFn() * count);
  return Math.max(0, Math.min(count - 1, raw));
}
