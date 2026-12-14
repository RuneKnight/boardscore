import { Minus, Plus } from 'lucide-react';
import { clampValue } from '../../engine/calculator';
import {
  getArkNovaBreakdown,
  getAzulBonusBreakdown,
  getCatanSettlementsBreakdown,
  getPatchworkPenaltyBreakdown,
  getSevenWondersScienceBreakdown,
} from '../../engine/formulas';
import type { Language, ScoreCategory } from '../../engine/types';

interface FormulaInputProps {
  category: ScoreCategory;
  value: Record<string, number>;
  lang: Language;
  onChange: (next: Record<string, number>) => void;
}

export function FormulaInput({
  category,
  value,
  lang,
  onChange,
}: FormulaInputProps) {
  const subInputs = category.subInputs ?? [];

  const updateSub = (key: string, delta: number, min?: number, max?: number) => {
    const current = value[key] ?? 0;
    const nextVal = clampValue(current + delta, min, max);
    onChange({
      ...value,
      [key]: nextVal,
    });
  };

  const setSubDirect = (
    key: string,
    raw: string,
    min?: number,
    max?: number,
  ) => {
    if (raw === '') {
      onChange({ ...value, [key]: clampValue(0, min, max) });
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      onChange({ ...value, [key]: clampValue(parsed, min, max) });
    }
  };

  const getBreakdownLine = (): { left: string; right: string; negative?: boolean } | null => {
    if (category.formulaId === '7w_science_set') {
      const b = getSevenWondersScienceBreakdown(value);
      return {
        left:
          lang === 'ko'
            ? `기호 제곱 ${b.symbolScore}점 + 세트 ${b.completeSets}개(${b.setBonus}점)`
            : `Symbols ${b.symbolScore} + ${b.completeSets} set(s) (${b.setBonus})`,
        right: `${b.total}${lang === 'ko' ? '점' : ' pts'}`,
      };
    }

    if (category.formulaId === 'ark_nova_final') {
      const b = getArkNovaBreakdown(value);
      return {
        left:
          lang === 'ko'
            ? `매력도 ${b.appeal} − 목표 기준 ${b.targetAppeal} (보존 ${b.conservation})`
            : `Appeal ${b.appeal} − Target ${b.targetAppeal} (Cons. ${b.conservation})`,
        right: `${b.total > 0 ? `+${b.total}` : b.total}${lang === 'ko' ? '점' : ' pts'}`,
        negative: b.total < 0,
      };
    }

    if (category.formulaId === 'catan_settlements') {
      const b = getCatanSettlementsBreakdown(value);
      return {
        left:
          lang === 'ko'
            ? `마을 ${b.settlements}×1 + 도시 ${b.cities}×2`
            : `Settlements ${b.settlements}×1 + Cities ${b.cities}×2`,
        right: `${b.total}${lang === 'ko' ? '점' : ' pts'}`,
      };
    }

    if (category.formulaId === 'azul_bonus_set') {
      const b = getAzulBonusBreakdown(value);
      return {
        left:
          lang === 'ko'
            ? `가로 ${b.rows}×2 + 세로 ${b.columns}×7 + 5색 ${b.colors}×10`
            : `Rows ${b.rows}×2 + Cols ${b.columns}×7 + Colors ${b.colors}×10`,
        right: `${b.total}${lang === 'ko' ? '점' : ' pts'}`,
      };
    }

    if (category.formulaId === 'patchwork_empty_penalty') {
      const b = getPatchworkPenaltyBreakdown(value);
      return {
        left:
          lang === 'ko'
            ? `빈 칸 ${b.emptySpaces}개 × (-2점)`
            : `${b.emptySpaces} empty × (-2 pts)`,
        right: `${b.total}${lang === 'ko' ? '점' : ' pts'}`,
        negative: b.total < 0,
      };
    }

    return null;
  };

  const breakdown = getBreakdownLine();
  const useLargeStep =
    category.formulaId === 'ark_nova_final' ||
    category.formulaId === 'patchwork_empty_penalty';

  return (
    <div className="space-y-2.5">
      <div className="divide-y divide-[#e3d5bd] rounded-xl border border-[#d8c7ab] bg-[#fbf7ee]/90">
        {subInputs.map((sub) => {
          const current = value[sub.key] ?? 0;
          const canDecrement =
            typeof sub.min !== 'number' || current > sub.min;
          const canIncrement =
            typeof sub.max !== 'number' || current < sub.max;

          return (
            <div
              key={sub.key}
              className="flex items-center justify-between gap-2 px-3 py-2"
            >
              <span className="text-sm font-bold text-[#3b281a]">
                {sub.label[lang]}
              </span>
              <div className="flex items-center gap-1.5">
                {useLargeStep && (
                  <button
                    type="button"
                    onClick={() => updateSub(sub.key, -5, sub.min, sub.max)}
                    disabled={!canDecrement}
                    aria-label={`${sub.label[lang]} -5`}
                    className="wood-btn-secondary min-h-[44px] min-w-[40px] rounded-lg px-2 text-xs font-bold tabular-nums text-[#7c3526] disabled:opacity-35"
                  >
                    -5
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => updateSub(sub.key, -1, sub.min, sub.max)}
                  disabled={!canDecrement}
                  aria-label={`${sub.label[lang]} -1`}
                  className="wood-btn-secondary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg disabled:opacity-35"
                >
                  <Minus size={16} />
                </button>
                {useLargeStep ? (
                  <input
                    type="number"
                    inputMode="numeric"
                    value={current}
                    onChange={(e) =>
                      setSubDirect(sub.key, e.target.value, sub.min, sub.max)
                    }
                    aria-label={sub.label[lang]}
                    className="font-serif-display min-h-[44px] w-14 rounded-lg border border-[#cab593] bg-[#fdfaf2] text-center text-base font-black tabular-nums text-[#24170f] focus:border-[#8c5d23] focus:outline-none"
                  />
                ) : (
                  <span className="font-serif-display w-8 text-center text-base font-black tabular-nums text-[#24170f]">
                    {current}
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => updateSub(sub.key, 1, sub.min, sub.max)}
                  disabled={!canIncrement}
                  aria-label={`${sub.label[lang]} +1`}
                  className="wood-btn-primary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg disabled:opacity-35"
                >
                  <Plus size={16} />
                </button>
                {useLargeStep && (
                  <button
                    type="button"
                    onClick={() => updateSub(sub.key, 5, sub.min, sub.max)}
                    disabled={!canIncrement}
                    aria-label={`${sub.label[lang]} +5`}
                    className="wood-btn-brass min-h-[44px] min-w-[40px] rounded-lg px-2 text-xs font-bold tabular-nums disabled:opacity-35"
                  >
                    +5
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {breakdown && (
        <div
          className={`flex items-center justify-between rounded-lg border px-3 py-1.5 text-xs ${
            breakdown.negative
              ? 'border-[#d8ada4] bg-[#f7e7e3] text-[#7c291b]'
              : 'border-[#b5cbb8] bg-[#e6efe4] text-[#224634]'
          }`}
        >
          <span>{breakdown.left}</span>
          <span className="font-extrabold tabular-nums">{breakdown.right}</span>
        </div>
      )}
    </div>
  );
}
