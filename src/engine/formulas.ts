export type FormulaFn = (inputs: Record<string, number>) => number;

function toNonNegativeInt(value: number | undefined): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return 0;
  }
  return Math.max(0, Math.floor(value));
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
  '7w_science_set': (inputs) => {
    const compass = toNonNegativeInt(inputs.compass);
    const gear = toNonNegativeInt(inputs.gear);
    const tablet = toNonNegativeInt(inputs.tablet);
    const completeSets = Math.min(compass, gear, tablet);
    return compass * compass + gear * gear + tablet * tablet + completeSets * 7;
  },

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
