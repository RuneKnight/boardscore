export type FormulaFn = (inputs: Record<string, number>) => number;

function toNonNegativeInt(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.floor(value));
}

export function getSevenWondersScienceBreakdown(inputs: Record<string, number>) {
  const compass = toNonNegativeInt(inputs.compass);
  const gear = toNonNegativeInt(inputs.gear);
  const tablet = toNonNegativeInt(inputs.tablet);
  const completeSets = Math.min(compass, gear, tablet);
  const symbolScore = compass * compass + gear * gear + tablet * tablet;
  const setBonus = completeSets * 7;

  return {
    compass,
    gear,
    tablet,
    completeSets,
    symbolScore,
    setBonus,
    total: symbolScore + setBonus,
  };
}

export function getArkNovaBreakdown(inputs: Record<string, number>) {
  const appeal = toNonNegativeInt(inputs.appeal);
  const conservation = toNonNegativeInt(inputs.conservation);
  // 공식 아크 노바 트랙 환산: 보존 0~10은 칸당 2, 11 이상은 칸당 3 감소
  const targetAppeal =
    conservation <= 10
      ? 100 - conservation * 2
      : 80 - (conservation - 10) * 3;
  const total = appeal - targetAppeal;

  return {
    appeal,
    conservation,
    targetAppeal,
    total,
  };
}

export function getCatanSettlementsBreakdown(inputs: Record<string, number>) {
  const settlements = toNonNegativeInt(inputs.settlements);
  const cities = toNonNegativeInt(inputs.cities);
  const total = settlements * 1 + cities * 2;
  return { settlements, cities, total };
}

export function getAzulBonusBreakdown(inputs: Record<string, number>) {
  const rows = toNonNegativeInt(inputs.rows);
  const columns = toNonNegativeInt(inputs.columns);
  const colors = toNonNegativeInt(inputs.colors);
  const total = rows * 2 + columns * 7 + colors * 10;
  return { rows, columns, colors, total };
}

export function getPatchworkPenaltyBreakdown(inputs: Record<string, number>) {
  const emptySpaces = toNonNegativeInt(inputs.empty_spaces);
  const total = emptySpaces === 0 ? 0 : -2 * emptySpaces;
  return { emptySpaces, total };
}

/**
 * 사전 검증된 복합 수식 레지스트리 (eval / new Function 사용 금지)
 */
export const FORMULA_REGISTRY: Readonly<Record<string, FormulaFn>> = {
  /**
   * 세븐원더스 과학 점수:
   * - 동일 기호(나침반, 톱니, 석판) 각 개수의 제곱 합
   * - 서로 다른 3종 기호 1세트당 +7점
   */
  '7w_science_set': (inputs) => getSevenWondersScienceBreakdown(inputs).total,

  /**
   * 아크 노바 최종 점수 트랙:
   * - 매력도 - 보존 트랙 목표 매력도 (0~10: 100 - 2c, 11+: 80 - 3(c-10))
   */
  ark_nova_final: (inputs) => getArkNovaBreakdown(inputs).total,

  /**
   * 카탄 개척지/도시 점수:
   * - 마을 1점, 도시 2점
   */
  catan_settlements: (inputs) => getCatanSettlementsBreakdown(inputs).total,

  /**
   * 아줄 게임 종료 보너스:
   * - 완성 가로줄 × 2 + 완성 세로줄 × 7 + 동일 색상 5개 × 10
   */
  azul_bonus_set: (inputs) => getAzulBonusBreakdown(inputs).total,

  /**
   * 패치워크 빈 칸 감점:
   * - 남은 빈 칸 1개당 -2점
   */
  patchwork_empty_penalty: (inputs) =>
    getPatchworkPenaltyBreakdown(inputs).total,

  /**
   * 하위 입력값 단순 합산 유틸리티 수식
   */
  sum_sub_inputs: (inputs) => {
    return Object.values(inputs).reduce((acc, val) => {
      return acc + (typeof val === 'number' && Number.isFinite(val) ? val : 0);
    }, 0);
  },
};

export function hasFormula(formulaId: string): boolean {
  return Object.prototype.hasOwnProperty.call(FORMULA_REGISTRY, formulaId);
}

export function evaluateFormula(
  formulaId: string,
  inputs: Record<string, number>,
): number {
  const formula = FORMULA_REGISTRY[formulaId];
  if (!formula) {
    throw new Error(`Unknown formulaId: "${formulaId}"`);
  }
  const result = formula(inputs);
  return result === 0 ? 0 : result;
}
