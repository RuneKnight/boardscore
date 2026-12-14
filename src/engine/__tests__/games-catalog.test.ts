import { describe, expect, it } from 'vitest';
import { hasGameIcon } from '../../components/common/GameIcon';
import { GAMES, getGameById } from '../../data/games';
import {
  calculateMatchResults,
  calculatePlayerScoreSummary,
  createInitialRawInputs,
} from '../calculator';
import { getArkNovaBreakdown, hasFormula } from '../formulas';

const HEX_COLOR_RE = /^#[0-9A-Fa-f]{6}$/;

describe('Phase 3 Complete 15-Game Catalog & Rule Verification', () => {
  it('ships exact 5 free games and 10 Pro games per PRD', () => {
    expect(GAMES).toHaveLength(15);
    const freeGames = GAMES.filter((g) => !g.isPro);
    const proGames = GAMES.filter((g) => g.isPro);

    expect(freeGames.map((g) => g.gameId)).toEqual([
      '7-wonders',
      'wingspan',
      'cascadia',
      'splendor',
      'azul',
    ]);
    expect(proGames.map((g) => g.gameId)).toEqual([
      'agricola',
      'terraforming-mars',
      '7-wonders-duel',
      'ticket-to-ride',
      'catan',
      'carcassonne',
      'ark-nova',
      'everdell',
      'kingdomino',
      'patchwork',
    ]);
  });

  it('enforces strict catalog guardrails (icons, HEX colors, expansions, lookup contiguity, formulas, tieBreakers)', () => {
    const seenGameIds = new Set<string>();

    for (const game of GAMES) {
      expect(seenGameIds.has(game.gameId)).toBe(false);
      seenGameIds.add(game.gameId);

      expect(game.title.ko.trim().length).toBeGreaterThan(0);
      expect(game.title.en.trim().length).toBeGreaterThan(0);
      if (game.accentColor) {
        expect(game.accentColor).toMatch(HEX_COLOR_RE);
      }
      if (game.icon) {
        expect(hasGameIcon(game.icon), `Unknown game icon: ${game.icon}`).toBe(
          true,
        );
      }

      const expansionIds = new Set((game.expansions ?? []).map((e) => e.id));
      expect(expansionIds.size).toBe((game.expansions ?? []).length);

      const catIds = new Set<string>();
      for (const cat of game.categories) {
        expect(catIds.has(cat.id)).toBe(false);
        catIds.add(cat.id);
        expect(cat.label.ko.trim().length).toBeGreaterThan(0);
        expect(cat.label.en.trim().length).toBeGreaterThan(0);
        expect(cat.color).toMatch(HEX_COLOR_RE);
        expect(
          hasGameIcon(cat.icon),
          `Unknown category icon "${cat.icon}" in ${game.gameId}.${cat.id}`,
        ).toBe(true);

        if (cat.requiresExpansion) {
          expect(
            expansionIds.has(cat.requiresExpansion),
            `Unregistered requiresExpansion "${cat.requiresExpansion}" in ${game.gameId}.${cat.id}`,
          ).toBe(true);
        }

        if (cat.type === 'formula') {
          expect(cat.formulaId).toBeTruthy();
          expect(hasFormula(cat.formulaId!)).toBe(true);
          expect((cat.subInputs ?? []).length).toBeGreaterThan(0);
        }

        if (cat.type === 'lookup') {
          const table = cat.table ?? [];
          expect(table.length).toBeGreaterThan(0);
          const sorted = [...table].sort((a, b) => a.min - b.min);
          for (let i = 0; i < sorted.length; i += 1) {
            expect(sorted[i].max).toBeGreaterThanOrEqual(sorted[i].min);
            if (i > 0) {
              // 구간표는 빈틈이나 겹침 없이 연속되어야 함
              expect(sorted[i].min).toBe(sorted[i - 1].max + 1);
            }
          }
        }
      }

      for (const tieId of game.tieBreaker ?? []) {
        expect(
          catIds.has(tieId),
          `Unknown tieBreaker "${tieId}" in ${game.gameId}`,
        ).toBe(true);
      }

      // 초기 입력값으로 계산 시 NaN/예외 없음
      const initial = createInitialRawInputs(game);
      const summary = calculatePlayerScoreSummary(game, initial);
      expect(Number.isFinite(summary.totalScore)).toBe(true);
    }
  });

  it('verifies Agricola 7 lookup brackets + farmstead scoring accurately', () => {
    const agricola = getGameById('agricola')!;
    // 모든 자원 0개일 때: 7개 lookup 항목이 각각 -1점 = -7점
    const emptyFarm = calculatePlayerScoreSummary(agricola, {
      fields: 0,
      pastures: 0,
      grain: 0,
      vegetables: 0,
      sheep: 0,
      boar: 0,
      cattle: 0,
      unused_spaces: -5,
    });
    expect(emptyFarm.totalScore).toBe(-12);

    // 풍요로운 농장 검산
    const richFarm = calculatePlayerScoreSummary(agricola, {
      fields: 5, // +4
      pastures: 4, // +4
      grain: 6, // +3
      vegetables: 2, // +2
      sheep: 5, // +2
      boar: 3, // +2
      cattle: 4, // +3
      unused_spaces: 0, // 0
      fenced_stables: 3, // +3
      rooms: 8, // +8 (4 stone rooms × 2)
      family_members: 12, // +12 (4 family × 3)
      card_bonus: 7, // +7
    });
    expect(richFarm.totalScore).toBe(50);
  });

  it('verifies Ark Nova official Appeal vs Conservation track conversion', () => {
    const arkNova = getGameById('ark-nova')!;

    // 보존 0, 매력 100 -> 목표 100 -> 0점
    expect(getArkNovaBreakdown({ appeal: 100, conservation: 0 }).total).toBe(0);
    // 보존 10, 매력 80 -> 목표 80 -> 0점
    expect(getArkNovaBreakdown({ appeal: 80, conservation: 10 }).total).toBe(0);
    // 보존 15, 매력 75 -> 목표 65 -> +10점
    expect(getArkNovaBreakdown({ appeal: 75, conservation: 15 }).total).toBe(10);
    // 보존 20, 매력 70 -> 목표 50 -> +20점
    expect(getArkNovaBreakdown({ appeal: 70, conservation: 20 }).total).toBe(20);
    // 보존 8, 매력 60 -> 목표 84 -> -24점
    expect(getArkNovaBreakdown({ appeal: 60, conservation: 8 }).total).toBe(-24);

    const summary = calculatePlayerScoreSummary(arkNova, {
      ark_track: { appeal: 75, conservation: 15 },
      endgame_cards: 4,
    });
    expect(summary.totalScore).toBe(14);
  });

  it('verifies Azul bonus set formula and floor penalty', () => {
    const azul = getGameById('azul')!;
    const summary = calculatePlayerScoreSummary(azul, {
      wall_score: 42,
      end_bonus: { rows: 2, columns: 1, colors: 1 }, // 4 + 7 + 10 = 21
      floor_penalty: -4,
    });
    expect(summary.categoryScores.end_bonus).toBe(21);
    expect(summary.totalScore).toBe(59);
  });

  it('verifies Catan settlements(×1)/cities(×2) and Patchwork empty space(-2) penalty', () => {
    const catan = getGameById('catan')!;
    const catanSummary = calculatePlayerScoreSummary(catan, {
      buildings: { settlements: 2, cities: 3 }, // 2 + 6 = 8
      longest_road: 2,
      vp_cards: 1,
    });
    expect(catanSummary.categoryScores.buildings).toBe(8);
    expect(catanSummary.totalScore).toBe(11);

    const patchwork = getGameById('patchwork')!;
    const patchResults = calculateMatchResults(patchwork, [
      {
        playerId: 'p1',
        name: '가영',
        rawInputs: {
          buttons: 28,
          special_tile: 7,
          empty_spaces: { empty_spaces: 6 }, // -12 -> total 23
        },
      },
      {
        playerId: 'p2',
        name: '나훈',
        rawInputs: {
          buttons: 31,
          special_tile: 0,
          empty_spaces: { empty_spaces: 4 }, // -8 -> total 23 -> buttons 31 wins tie!
        },
      },
    ]);

    expect(patchResults[0].name).toBe('나훈');
    expect(patchResults[0].totalScore).toBe(23);
    expect(patchResults[0].tieBreakerResolvedBy).toBe('buttons');
  });

  it('verifies 7 Wonders Duel civilian tie-breaker and 3:1 coin ratio', () => {
    const duel = getGameById('7-wonders-duel')!;
    const duelResults = calculateMatchResults(duel, [
      {
        playerId: 'd1',
        name: '로마',
        rawInputs: { civilian: 14, wonders: 12, treasury: 9 }, // 14 + 12 + 3 = 29
      },
      {
        playerId: 'd2',
        name: '카르타고',
        rawInputs: { civilian: 18, wonders: 8, treasury: 9 }, // 18 + 8 + 3 = 29 -> civilian wins!
      },
    ]);

    expect(duelResults[0].name).toBe('카르타고');
    expect(duelResults[0].totalScore).toBe(29);
    expect(duelResults[0].tieBreakerResolvedBy).toBe('civilian');
  });
});
