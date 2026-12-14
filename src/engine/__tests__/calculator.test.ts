import { describe, expect, it } from 'vitest';
import {
  calculateCategoryScore,
  calculateMatchResults,
  calculatePlayerScoreSummary,
  getActiveCategories,
  getCategoryLeaders,
} from '../calculator';
import {
  evaluateFormula,
  getSevenWondersScienceBreakdown,
  hasFormula,
} from '../formulas';
import type { GameConfig, ScoreCategory } from '../types';
import { GAMES } from '../../data/games';
import sevenWondersJson from '../../data/games/7-wonders.json';

const sevenWonders = sevenWondersJson as GameConfig;

describe('BoardScore Scoring Engine', () => {
  describe('counter category', () => {
    const militaryCategory: ScoreCategory = {
      id: 'military',
      label: { ko: '군사 충돌', en: 'Military' },
      icon: 'Shield',
      color: '#D9534F',
      type: 'counter',
      min: -6,
      max: 18,
    };

    it('returns exact integer score including negative numbers within bounds', () => {
      expect(calculateCategoryScore(militaryCategory, -6)).toBe(-6);
      expect(calculateCategoryScore(militaryCategory, 0)).toBe(0);
      expect(calculateCategoryScore(militaryCategory, 12)).toBe(12);
      expect(calculateCategoryScore(militaryCategory, 18)).toBe(18);
    });

    it('clamps values outside min/max bounds and handles undefined safely', () => {
      expect(calculateCategoryScore(militaryCategory, -10)).toBe(-6);
      expect(calculateCategoryScore(militaryCategory, 25)).toBe(18);
      expect(calculateCategoryScore(militaryCategory, undefined)).toBe(0);
    });
  });

  describe('ratio category (7 Wonders Treasury: 3 coins = 1 point)', () => {
    const treasuryCategory: ScoreCategory = {
      id: 'treasury',
      label: { ko: '보유 동전', en: 'Treasury' },
      icon: 'Coins',
      color: '#F0AD4E',
      type: 'ratio',
      unitPerPoint: 3,
      rounding: 'floor',
      min: 0,
    };

    it('floors 3 coins per 1 point accurately', () => {
      expect(calculateCategoryScore(treasuryCategory, 0)).toBe(0);
      expect(calculateCategoryScore(treasuryCategory, 2)).toBe(0);
      expect(calculateCategoryScore(treasuryCategory, 3)).toBe(1);
      expect(calculateCategoryScore(treasuryCategory, 5)).toBe(1);
      expect(calculateCategoryScore(treasuryCategory, 6)).toBe(2);
      expect(calculateCategoryScore(treasuryCategory, 8)).toBe(2);
      expect(calculateCategoryScore(treasuryCategory, 9)).toBe(3);
      expect(calculateCategoryScore(treasuryCategory, -4)).toBe(0);
    });

    it('supports round and ceil rounding modes', () => {
      const roundCategory: ScoreCategory = {
        ...treasuryCategory,
        rounding: 'round',
      };
      const ceilCategory: ScoreCategory = {
        ...treasuryCategory,
        rounding: 'ceil',
      };

      expect(calculateCategoryScore(roundCategory, 4)).toBe(1);
      expect(calculateCategoryScore(roundCategory, 5)).toBe(2);
      expect(calculateCategoryScore(ceilCategory, 1)).toBe(1);
      expect(calculateCategoryScore(ceilCategory, 4)).toBe(2);
      expect(calculateCategoryScore(ceilCategory, 0)).toBe(0);
    });
  });

  describe('lookup category (Agricola scoring table)', () => {
    const agricolaFields: ScoreCategory = {
      id: 'fields',
      label: { ko: '밭', en: 'Fields' },
      icon: 'Wheat',
      color: '#D97706',
      type: 'lookup',
      min: 0,
      table: [
        { min: 0, max: 1, points: -1 },
        { min: 2, max: 2, points: 1 },
        { min: 3, max: 3, points: 2 },
        { min: 4, max: 4, points: 3 },
        { min: 5, max: 99, points: 4 },
      ],
    };

    const agricolaGrain: ScoreCategory = {
      id: 'grain',
      label: { ko: '곡식', en: 'Grain' },
      icon: 'Sprout',
      color: '#CA8A04',
      type: 'lookup',
      min: 0,
      table: [
        { min: 0, max: 0, points: -1 },
        { min: 1, max: 3, points: 1 },
        { min: 4, max: 5, points: 2 },
        { min: 6, max: 7, points: 3 },
        { min: 8, max: 99, points: 4 },
      ],
    };

    it('maps counts across Agricola field brackets accurately', () => {
      expect(calculateCategoryScore(agricolaFields, 0)).toBe(-1);
      expect(calculateCategoryScore(agricolaFields, 1)).toBe(-1);
      expect(calculateCategoryScore(agricolaFields, 2)).toBe(1);
      expect(calculateCategoryScore(agricolaFields, 3)).toBe(2);
      expect(calculateCategoryScore(agricolaFields, 4)).toBe(3);
      expect(calculateCategoryScore(agricolaFields, 5)).toBe(4);
      expect(calculateCategoryScore(agricolaFields, 12)).toBe(4);
    });

    it('maps Agricola grain ranges and clamps out-of-range inputs', () => {
      expect(calculateCategoryScore(agricolaGrain, 0)).toBe(-1);
      expect(calculateCategoryScore(agricolaGrain, 1)).toBe(1);
      expect(calculateCategoryScore(agricolaGrain, 3)).toBe(1);
      expect(calculateCategoryScore(agricolaGrain, 4)).toBe(2);
      expect(calculateCategoryScore(agricolaGrain, 5)).toBe(2);
      expect(calculateCategoryScore(agricolaGrain, 6)).toBe(3);
      expect(calculateCategoryScore(agricolaGrain, 7)).toBe(3);
      expect(calculateCategoryScore(agricolaGrain, 8)).toBe(4);
      expect(calculateCategoryScore(agricolaGrain, 150)).toBe(4);
      expect(calculateCategoryScore(agricolaGrain, -2)).toBe(-1);
    });
  });

  describe('formula category (7 Wonders Science set without eval)', () => {
    const scienceCategory = sevenWonders.categories.find(
      (cat) => cat.id === 'science',
    )!;

    it('computes identical symbol squares + 7 points per complete set', () => {
      expect(
        calculateCategoryScore(scienceCategory, {
          compass: 0,
          gear: 0,
          tablet: 0,
        }),
      ).toBe(0);
      expect(
        calculateCategoryScore(scienceCategory, {
          compass: 2,
          gear: 0,
          tablet: 0,
        }),
      ).toBe(4);
      expect(
        calculateCategoryScore(scienceCategory, {
          compass: 1,
          gear: 1,
          tablet: 1,
        }),
      ).toBe(10); // 1 + 1 + 1 + 7
      expect(
        calculateCategoryScore(scienceCategory, {
          compass: 2,
          gear: 2,
          tablet: 2,
        }),
      ).toBe(26); // 4 + 4 + 4 + 14
      expect(
        calculateCategoryScore(scienceCategory, {
          compass: 3,
          gear: 1,
          tablet: 1,
        }),
      ).toBe(18); // 9 + 1 + 1 + 7
      expect(
        calculateCategoryScore(scienceCategory, {
          compass: 4,
          gear: 2,
          tablet: 1,
        }),
      ).toBe(28); // 16 + 4 + 1 + 7
    });

    it('sanitizes negative and missing values in science breakdown', () => {
      const breakdown = getSevenWondersScienceBreakdown({
        compass: -3,
        gear: 2,
      });
      expect(breakdown.compass).toBe(0);
      expect(breakdown.gear).toBe(2);
      expect(breakdown.tablet).toBe(0);
      expect(breakdown.completeSets).toBe(0);
      expect(breakdown.total).toBe(4);
    });

    it('throws on unknown formulaId instead of using eval', () => {
      expect(() => evaluateFormula('non_existent_formula', {})).toThrow(
        'Unknown formulaId',
      );
    });
  });

  describe('expansion filtering', () => {
    it('excludes expansion categories unless enabled', () => {
      const baseCategories = getActiveCategories(sevenWonders, []);
      expect(baseCategories.some((c) => c.id === 'leaders_score')).toBe(false);

      const withLeaders = getActiveCategories(sevenWonders, ['leaders']);
      expect(withLeaders.some((c) => c.id === 'leaders_score')).toBe(true);

      const baseSummary = calculatePlayerScoreSummary(
        sevenWonders,
        { military: 5, leaders_score: 12 },
        [],
      );
      expect(baseSummary.totalScore).toBe(5);
      expect(baseSummary.categoryScores.leaders_score).toBeUndefined();

      const expandedSummary = calculatePlayerScoreSummary(
        sevenWonders,
        { military: 5, leaders_score: 12 },
        ['leaders'],
      );
      expect(expandedSummary.totalScore).toBe(17);
      expect(expandedSummary.categoryScores.leaders_score).toBe(12);
    });
  });

  describe('tieBreaker and ranking edge cases', () => {
    it('breaks ties using tieBreaker category score', () => {
      const results = calculateMatchResults(sevenWonders, [
        {
          playerId: 'p1',
          name: '민수',
          rawInputs: { military: 10, treasury: 3 }, // total: 11 (treasury 1pt / 3 coins)
        },
        {
          playerId: 'p2',
          name: '지영',
          rawInputs: { military: 8, treasury: 9 }, // total: 11 (treasury 3pt / 9 coins)
        },
      ]);

      expect(results[0].name).toBe('지영');
      expect(results[0].rank).toBe(1);
      expect(results[0].tieBreakerResolvedBy).toBe('treasury');
      expect(results[1].name).toBe('민수');
      expect(results[1].rank).toBe(2);
    });

    it('breaks ties on raw input when ratio category score is equal (5 coins vs 4 coins)', () => {
      const results = calculateMatchResults(sevenWonders, [
        {
          playerId: 'p1',
          name: 'A',
          rawInputs: { civilian: 20, treasury: 4 }, // treasury score 1 (4 coins), total 21
        },
        {
          playerId: 'p2',
          name: 'B',
          rawInputs: { civilian: 20, treasury: 5 }, // treasury score 1 (5 coins), total 21
        },
      ]);

      expect(results[0].name).toBe('B');
      expect(results[0].rank).toBe(1);
      expect(results[0].tieBreakerResolvedBy).toBe('treasury');
      expect(results[1].name).toBe('A');
      expect(results[1].rank).toBe(2);
    });

    it('supports chained multi-level tieBreakers', () => {
      const multiTieGame: GameConfig = {
        gameId: 'multi-tie-test',
        title: { ko: '테스트', en: 'Test' },
        playerRange: { min: 2, max: 4 },
        isPro: false,
        categories: [
          {
            id: 'a',
            label: { ko: 'A', en: 'A' },
            icon: 'Star',
            color: '#000',
            type: 'counter',
          },
          {
            id: 'b',
            label: { ko: 'B', en: 'B' },
            icon: 'Star',
            color: '#000',
            type: 'counter',
          },
          {
            id: 'c',
            label: { ko: 'C', en: 'C' },
            icon: 'Star',
            color: '#000',
            type: 'counter',
          },
        ],
        tieBreaker: ['a', 'b'],
      };

      const results = calculateMatchResults(multiTieGame, [
        { playerId: 'p1', name: 'P1', rawInputs: { a: 5, b: 3, c: 2 } }, // total 10
        { playerId: 'p2', name: 'P2', rawInputs: { a: 5, b: 4, c: 1 } }, // total 10 -> wins on 'b'
        { playerId: 'p3', name: 'P3', rawInputs: { a: 4, b: 6, c: 0 } }, // total 10 -> loses on 'a'
      ]);

      expect(results.map((r) => r.name)).toEqual(['P2', 'P1', 'P3']);
      expect(results.map((r) => r.rank)).toEqual([1, 2, 3]);
    });

    it('assigns shared competition rank (1, 1, 3) on complete tie', () => {
      const results = calculateMatchResults(sevenWonders, [
        {
          playerId: 'p1',
          name: '철수',
          rawInputs: { civilian: 15, treasury: 6 }, // total 17, 6 coins
        },
        {
          playerId: 'p2',
          name: '영희',
          rawInputs: { wonder: 15, treasury: 6 }, // total 17, 6 coins -> exact tie
        },
        {
          playerId: 'p3',
          name: '바둑',
          rawInputs: { civilian: 10, treasury: 0 }, // total 10
        },
      ]);

      expect(results[0].rank).toBe(1);
      expect(results[1].rank).toBe(1);
      expect(results[0].tiedWithOthers).toBe(true);
      expect(results[1].tiedWithOthers).toBe(true);
      expect(results[2].rank).toBe(3);
      expect(results[2].tiedWithOthers).toBeUndefined();
    });

    it('handles ties cleanly when game defines no tieBreaker', () => {
      const noTieGame: GameConfig = {
        gameId: 'no-tie',
        title: { ko: '노타이', en: 'No Tie' },
        playerRange: { min: 2, max: 4 },
        isPro: false,
        categories: [
          {
            id: 'points',
            label: { ko: '점수', en: 'Points' },
            icon: 'Star',
            color: '#000',
            type: 'counter',
          },
        ],
      };

      const results = calculateMatchResults(noTieGame, [
        { playerId: 'p1', name: 'P1', rawInputs: { points: 30 } },
        { playerId: 'p2', name: 'P2', rawInputs: { points: 30 } },
        { playerId: 'p3', name: 'P3', rawInputs: { points: 20 } },
      ]);

      expect(results.map((r) => r.rank)).toEqual([1, 1, 3]);
    });

    it('computes category leaders excluding zero-only categories', () => {
      const results = calculateMatchResults(sevenWonders, [
        {
          playerId: 'p1',
          name: '민수',
          rawInputs: {
            military: 9,
            science: { compass: 2, gear: 2, tablet: 2 },
          },
        },
        {
          playerId: 'p2',
          name: '지영',
          rawInputs: {
            military: 9,
            civilian: 14,
          },
        },
      ]);

      const leaders = getCategoryLeaders(sevenWonders, results);
      const militaryLeader = leaders.find((l) => l.categoryId === 'military');
      const scienceLeader = leaders.find((l) => l.categoryId === 'science');
      const wonderLeader = leaders.find((l) => l.categoryId === 'wonder');

      expect(militaryLeader?.score).toBe(9);
      expect(militaryLeader?.winners.map((w) => w.name)).toEqual(['민수', '지영']);
      expect(scienceLeader?.score).toBe(26);
      expect(scienceLeader?.winners.map((w) => w.name)).toEqual(['민수']);
      expect(wonderLeader).toBeUndefined();
    });
  });

  describe('Bundled game JSON integrity', () => {
    it('validates all bundled games have valid categories, formulas, and tieBreakers', () => {
      expect(GAMES.length).toBe(15);
      expect(GAMES.map((g) => g.gameId)).toEqual(
        expect.arrayContaining(['7-wonders', 'wingspan', 'cascadia']),
      );

      for (const game of GAMES) {
        const categoryIds = new Set(game.categories.map((c) => c.id));
        expect(categoryIds.size).toBe(game.categories.length);
        expect(game.playerRange.min).toBeGreaterThanOrEqual(1);
        expect(game.playerRange.max).toBeGreaterThanOrEqual(
          game.playerRange.min,
        );

        for (const cat of game.categories) {
          if (cat.type === 'formula') {
            expect(cat.formulaId).toBeTruthy();
            expect(hasFormula(cat.formulaId!)).toBe(true);
          }
          if (cat.type === 'ratio') {
            expect(cat.unitPerPoint).toBeGreaterThan(0);
          }
        }

        for (const tieCatId of game.tieBreaker ?? []) {
          expect(categoryIds.has(tieCatId)).toBe(true);
        }
      }
    });

    it('calculates Wingspan and Cascadia end-to-end scores with tie-breakers', () => {
      const wingspan = GAMES.find((g) => g.gameId === 'wingspan')!;
      const cascadia = GAMES.find((g) => g.gameId === 'cascadia')!;

      const wingspanResults = calculateMatchResults(
        wingspan,
        [
          {
            playerId: 'w1',
            name: '하늘',
            rawInputs: { birds: 35, bonus_cards: 7, eggs: 12, food_on_cards: 2, nectar: 10 },
          },
          {
            playerId: 'w2',
            name: '바다',
            rawInputs: { birds: 30, bonus_cards: 10, eggs: 11, food_on_cards: 5, nectar: 10 },
          },
        ],
        ['oceania'],
      );
      // 둘 다 총점 66점 -> food_on_cards(5 vs 2)로 바다 승리
      expect(wingspanResults[0].name).toBe('바다');
      expect(wingspanResults[0].totalScore).toBe(66);
      expect(wingspanResults[0].tieBreakerResolvedBy).toBe('food_on_cards');

      const cascadiaResults = calculateMatchResults(cascadia, [
        {
          playerId: 'c1',
          name: '솔',
          rawInputs: { bear: 11, salmon: 15, forest: 9, nature_tokens: 1 },
        },
        {
          playerId: 'c2',
          name: '숲',
          rawInputs: { bear: 10, salmon: 14, forest: 9, nature_tokens: 3 },
        },
      ]);
      // 둘 다 총점 36점 -> nature_tokens(3 vs 1)로 숲 승리
      expect(cascadiaResults[0].name).toBe('숲');
      expect(cascadiaResults[0].totalScore).toBe(36);
      expect(cascadiaResults[0].tieBreakerResolvedBy).toBe('nature_tokens');
    });
  });
});

