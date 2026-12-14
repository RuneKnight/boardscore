import { evaluateFormula } from './formulas';
import type {
  CategoryLeader,
  GameConfig,
  PlayerMatchResult,
  PlayerScoreInput,
  RawInputsMap,
  RawInputValue,
  ScoreCategory,
} from './types';

function normalizeZero(value: number): number {
  return value === 0 ? 0 : value;
}

export function clampValue(value: number, min?: number, max?: number): number {
  let result = Number.isFinite(value) ? value : 0;
  if (typeof min === 'number' && result < min) {
    result = min;
  }
  if (typeof max === 'number' && result > max) {
    result = max;
  }
  return normalizeZero(result);
}

export function getActiveCategories(
  game: GameConfig,
  expansionsUsed: string[] = [],
): ScoreCategory[] {
  const enabled = new Set(expansionsUsed);
  return game.categories.filter(
    (category) =>
      !category.requiresExpansion || enabled.has(category.requiresExpansion),
  );
}

export function createInitialRawInputs(
  game: GameConfig,
  expansionsUsed: string[] = [],
): RawInputsMap {
  const rawInputs: RawInputsMap = {};
  const activeCategories = getActiveCategories(game, expansionsUsed);

  for (const category of activeCategories) {
    if (category.type === 'formula') {
      const subMap: Record<string, number> = {};
      for (const sub of category.subInputs ?? []) {
        subMap[sub.key] = clampValue(0, sub.min, sub.max);
      }
      rawInputs[category.id] = subMap;
    } else {
      rawInputs[category.id] = clampValue(0, category.min, category.max);
    }
  }

  return rawInputs;
}

export function calculateCategoryScore(
  category: ScoreCategory,
  rawInput: RawInputValue | undefined,
): number {
  switch (category.type) {
    case 'counter': {
      const numeric =
        typeof rawInput === 'number' && Number.isFinite(rawInput)
          ? rawInput
          : 0;
      return clampValue(numeric, category.min, category.max);
    }

    case 'ratio': {
      const numeric =
        typeof rawInput === 'number' && Number.isFinite(rawInput)
          ? rawInput
          : 0;
      const clamped = clampValue(numeric, category.min, category.max);
      const unit =
        typeof category.unitPerPoint === 'number' && category.unitPerPoint > 0
          ? category.unitPerPoint
          : 1;
      const quotient = clamped / unit;
      const rounding = category.rounding ?? 'floor';

      if (rounding === 'ceil') {
        return normalizeZero(Math.ceil(quotient));
      }
      if (rounding === 'round') {
        return normalizeZero(Math.round(quotient));
      }
      return normalizeZero(Math.floor(quotient));
    }

    case 'lookup': {
      const table = category.table;
      if (!table || table.length === 0) {
        return 0;
      }
      const numeric =
        typeof rawInput === 'number' && Number.isFinite(rawInput)
          ? rawInput
          : 0;
      const clamped = clampValue(numeric, category.min, category.max);

      const matched = table.find(
        (range) => clamped >= range.min && clamped <= range.max,
      );
      if (matched) {
        return normalizeZero(matched.points);
      }

      const sorted = [...table].sort((a, b) => a.min - b.min);
      if (clamped < sorted[0].min) {
        return normalizeZero(sorted[0].points);
      }
      if (clamped > sorted[sorted.length - 1].max) {
        return normalizeZero(sorted[sorted.length - 1].points);
      }
      return 0;
    }

    case 'formula': {
      if (!category.formulaId) {
        return 0;
      }
      const sourceObj =
        rawInput && typeof rawInput === 'object' ? rawInput : {};
      const sanitized: Record<string, number> = {};

      if (category.subInputs && category.subInputs.length > 0) {
        for (const sub of category.subInputs) {
          const val = sourceObj[sub.key];
          const numeric = typeof val === 'number' && Number.isFinite(val) ? val : 0;
          sanitized[sub.key] = clampValue(numeric, sub.min, sub.max);
        }
      } else {
        for (const [key, val] of Object.entries(sourceObj)) {
          sanitized[key] = typeof val === 'number' && Number.isFinite(val) ? val : 0;
        }
      }

      return normalizeZero(evaluateFormula(category.formulaId, sanitized));
    }

    default: {
      const _exhaustive: never = category.type;
      throw new Error(`Unsupported category type: ${String(_exhaustive)}`);
    }
  }
}

export function calculatePlayerScoreSummary(
  game: GameConfig,
  rawInputs: RawInputsMap,
  expansionsUsed: string[] = [],
): { categoryScores: Record<string, number>; totalScore: number } {
  const activeCategories = getActiveCategories(game, expansionsUsed);
  const categoryScores: Record<string, number> = {};
  let totalScore = 0;

  for (const category of activeCategories) {
    const score = calculateCategoryScore(category, rawInputs[category.id]);
    categoryScores[category.id] = score;
    totalScore += score;
  }

  return {
    categoryScores,
    totalScore: normalizeZero(totalScore),
  };
}

interface ComparisonResult {
  diff: number;
  resolvedBy?: string;
}

function compareComputedPlayers(
  a: Omit<PlayerMatchResult, 'rank'>,
  b: Omit<PlayerMatchResult, 'rank'>,
  tieBreaker: string[] = [],
): ComparisonResult {
  if (b.totalScore !== a.totalScore) {
    return { diff: b.totalScore - a.totalScore };
  }

  for (const categoryId of tieBreaker) {
    const aScore = a.categoryScores[categoryId] ?? 0;
    const bScore = b.categoryScores[categoryId] ?? 0;
    if (bScore !== aScore) {
      return { diff: bScore - aScore, resolvedBy: categoryId };
    }

    // ratio/lookup 등에서 환산 점수가 같을 때 원본 수치(예: 세븐원더스 보유 동전 5개 vs 4개)로 추가 비교
    const aRaw = a.rawInputs[categoryId];
    const bRaw = b.rawInputs[categoryId];
    if (
      typeof aRaw === 'number' &&
      Number.isFinite(aRaw) &&
      typeof bRaw === 'number' &&
      Number.isFinite(bRaw) &&
      bRaw !== aRaw
    ) {
      return { diff: bRaw - aRaw, resolvedBy: categoryId };
    }
  }

  return { diff: 0 };
}

export function calculateMatchResults(
  game: GameConfig,
  players: PlayerScoreInput[],
  expansionsUsed: string[] = [],
): PlayerMatchResult[] {
  const tieBreaker = game.tieBreaker ?? [];

  const computed: Omit<PlayerMatchResult, 'rank'>[] = players.map((player) => {
    const { categoryScores, totalScore } = calculatePlayerScoreSummary(
      game,
      player.rawInputs,
      expansionsUsed,
    );
    return {
      playerId: player.playerId,
      name: player.name,
      rawInputs: player.rawInputs,
      categoryScores,
      totalScore,
    };
  });

  const sorted = [...computed].sort(
    (a, b) => compareComputedPlayers(a, b, tieBreaker).diff,
  );

  const ranked: PlayerMatchResult[] = sorted.map((player, index) => {
    if (index === 0) {
      return { ...player, rank: 1 };
    }

    const prev = sorted[index - 1];
    const cmp = compareComputedPlayers(prev, player, tieBreaker);
    const rank = cmp.diff === 0 ? 0 : index + 1; // 0은 아래 루프에서 이전 순위 복사
    return {
      ...player,
      rank,
    };
  });

  // 공동 순위 확정 (Competition Ranking: 1, 1, 3)
  for (let i = 1; i < ranked.length; i += 1) {
    if (ranked[i].rank === 0) {
      ranked[i].rank = ranked[i - 1].rank;
    }
  }

  // 공동 순위 여부 및 타이브레이커 해결 사유 태깅
  const rankCounts = new Map<number, number>();
  for (const item of ranked) {
    rankCounts.set(item.rank, (rankCounts.get(item.rank) ?? 0) + 1);
  }

  for (let i = 0; i < ranked.length; i += 1) {
    const current = ranked[i];
    if ((rankCounts.get(current.rank) ?? 0) > 1) {
      current.tiedWithOthers = true;
    }

    // 총점이 같은 이웃 플레이어와 타이브레이커로 순위가 갈렸는지 기록
    if (i > 0 && ranked[i - 1].totalScore === current.totalScore) {
      const cmp = compareComputedPlayers(ranked[i - 1], current, tieBreaker);
      if (cmp.resolvedBy) {
        current.tieBreakerResolvedBy = cmp.resolvedBy;
        if (!ranked[i - 1].tieBreakerResolvedBy) {
          ranked[i - 1].tieBreakerResolvedBy = cmp.resolvedBy;
        }
      }
    }
  }

  return ranked;
}

export function getCategoryLeaders(
  game: GameConfig,
  results: PlayerMatchResult[],
  expansionsUsed: string[] = [],
): CategoryLeader[] {
  if (results.length === 0) {
    return [];
  }

  const activeCategories = getActiveCategories(game, expansionsUsed);
  const leaders: CategoryLeader[] = [];

  for (const category of activeCategories) {
    let maxScore = -Infinity;
    for (const player of results) {
      const score = player.categoryScores[category.id] ?? 0;
      if (score > maxScore) {
        maxScore = score;
      }
    }

    if (maxScore <= 0) {
      continue;
    }

    const winners = results
      .filter((player) => (player.categoryScores[category.id] ?? 0) === maxScore)
      .map((player) => ({ playerId: player.playerId, name: player.name }));

    leaders.push({
      categoryId: category.id,
      label: category.label,
      icon: category.icon,
      color: category.color,
      score: maxScore,
      winners,
    });
  }

  return leaders;
}
