import { describe, expect, it } from 'vitest';
import { computeHistoryStats, groupMatchesByDate } from '../stats';
import {
  advanceTurnIndex,
  formatDurationMs,
  pickRandomWinnerIndex,
  rankUniversalPlayers,
  tickTimerPlayer,
} from '../tools';
import type { MatchRecord } from '../types';

const SAMPLE_MATCHES: MatchRecord[] = [
  {
    matchId: 'm-1',
    gameId: '7-wonders',
    expansionsUsed: ['leaders'],
    playedAt: '2026-12-14T10:30:00.000Z',
    results: [
      {
        playerId: 'p1',
        name: '민수',
        rawInputs: {},
        categoryScores: {},
        totalScore: 54,
        rank: 1,
      },
      {
        playerId: 'p2',
        name: '지영',
        rawInputs: {},
        categoryScores: {},
        totalScore: 48,
        rank: 2,
      },
      {
        playerId: 'p3',
        name: '현우',
        rawInputs: {},
        categoryScores: {},
        totalScore: 41,
        rank: 3,
      },
    ],
  },
  {
    matchId: 'm-2',
    gameId: '7-wonders',
    expansionsUsed: [],
    playedAt: '2026-12-14T12:15:00.000Z',
    results: [
      {
        playerId: 'p2',
        name: '지영',
        rawInputs: {},
        categoryScores: {},
        totalScore: 60,
        rank: 1,
      },
      {
        playerId: 'p1',
        name: '민수',
        rawInputs: {},
        categoryScores: {},
        totalScore: 60,
        rank: 1,
        tiedWithOthers: true,
      },
    ],
  },
  {
    matchId: 'm-3',
    gameId: 'cascadia',
    expansionsUsed: [],
    playedAt: '2026-12-13T18:00:00.000Z',
    results: [
      {
        playerId: 'p2',
        name: '지영',
        rawInputs: {},
        categoryScores: {},
        totalScore: 95,
        rank: 1,
      },
      {
        playerId: 'p3',
        name: '현우',
        rawInputs: {},
        categoryScores: {},
        totalScore: 82,
        rank: 2,
      },
    ],
  },
];

describe('Phase 2 History Stats Engine', () => {
  it('computes player win rates, co-wins, averages, and game summaries', () => {
    const summary = computeHistoryStats(SAMPLE_MATCHES);
    expect(summary.totalMatches).toBe(3);
    expect(summary.uniquePlayers).toBe(3);

    // 민수: 2전 2승 (100%), 지영: 3전 2승 (66.7%), 현우: 2전 0승 (0%)
    expect(summary.playerStats[0].name).toBe('민수');
    expect(summary.playerStats[0].winRate).toBe(100);
    expect(summary.playerStats[0].averageScore).toBe(57);

    expect(summary.playerStats[1].name).toBe('지영');
    expect(summary.playerStats[1].wins).toBe(2);
    expect(summary.playerStats[1].gamesPlayed).toBe(3);
    expect(summary.playerStats[1].winRate).toBe(66.7);
    expect(summary.playerStats[1].highestScore).toBe(95);

    expect(summary.playerStats[2].name).toBe('현우');
    expect(summary.playerStats[2].winRate).toBe(0);

    // 게임별 집계
    const sevenWondersStat = summary.gameStats.find(
      (g) => g.gameId === '7-wonders',
    )!;
    expect(sevenWondersStat.playCount).toBe(2);
    expect(sevenWondersStat.highestScore).toBe(60);
    expect(sevenWondersStat.averageWinningScore).toBe(57);
  });

  it('filters statistics by specific gameId', () => {
    const cascadiaOnly = computeHistoryStats(SAMPLE_MATCHES, 'cascadia');
    expect(cascadiaOnly.totalMatches).toBe(1);
    expect(cascadiaOnly.uniquePlayers).toBe(2);
    expect(cascadiaOnly.playerStats[0].name).toBe('지영');
    expect(cascadiaOnly.playerStats[0].winRate).toBe(100);
  });

  it('groups matches by descending calendar date', () => {
    const groups = groupMatchesByDate(SAMPLE_MATCHES, 'ko-KR');
    expect(groups).toHaveLength(2);
    expect(groups[0].matches.map((m) => m.matchId)).toEqual(['m-2', 'm-1']);
    expect(groups[1].matches.map((m) => m.matchId)).toEqual(['m-3']);
  });
});

describe('Phase 2 Table Mini-Tools Engine', () => {
  it('formats durations across seconds, minutes, and hours', () => {
    expect(formatDurationMs(0)).toBe('00:00');
    expect(formatDurationMs(59_900)).toBe('00:59');
    expect(formatDurationMs(60_000)).toBe('01:00');
    expect(formatDurationMs(3_665_000)).toBe('1:01:05');
  });

  it('ticks countdown and elapsed timer states without dropping below zero', () => {
    const initial = {
      id: 'p1',
      name: 'P1',
      remainingMs: 1500,
      elapsedMs: 0,
      turnsTaken: 1,
    };

    const after1s = tickTimerPlayer(initial, 1000, 'countdown');
    expect(after1s.remainingMs).toBe(500);
    expect(after1s.elapsedMs).toBe(1000);

    const clamped = tickTimerPlayer(after1s, 2000, 'countdown');
    expect(clamped.remainingMs).toBe(0);
    expect(clamped.elapsedMs).toBe(3000);

    const elapsedMode = tickTimerPlayer(initial, 2500, 'elapsed');
    expect(elapsedMode.remainingMs).toBe(1500);
    expect(elapsedMode.elapsedMs).toBe(2500);
  });

  it('advances turn index cyclically and ranks universal scoreboard ties', () => {
    expect(advanceTurnIndex(0, 4)).toBe(1);
    expect(advanceTurnIndex(3, 4)).toBe(0);
    expect(advanceTurnIndex(0, 0)).toBe(0);

    const ranked = rankUniversalPlayers([
      { id: 'a', name: 'A', score: 15 },
      { id: 'b', name: 'B', score: 25 },
      { id: 'c', name: 'C', score: 25 },
      { id: 'd', name: 'D', score: -3 },
    ]);

    expect(ranked.map((r) => [r.name, r.rank])).toEqual([
      ['B', 1],
      ['C', 1],
      ['A', 3],
      ['D', 4],
    ]);
  });

  it('picks valid random winner index within bounds', () => {
    expect(pickRandomWinnerIndex(0)).toBe(-1);
    expect(pickRandomWinnerIndex(4, () => 0)).toBe(0);
    expect(pickRandomWinnerIndex(4, () => 0.9999)).toBe(3);
    expect(pickRandomWinnerIndex(4, () => 0.5)).toBe(2);
  });
});
