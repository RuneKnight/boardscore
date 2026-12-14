import { Minus, Plus } from 'lucide-react';
import { clampValue } from '../../engine/calculator';
import { getSevenWondersScienceBreakdown } from '../../engine/formulas';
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

  const scienceBreakdown =
    category.formulaId === '7w_science_set'
      ? getSevenWondersScienceBreakdown(value)
      : null;

  return (
    <div className="space-y-2.5">
      <div className="space-y-2">
        {subInputs.map((sub) => {
          const current = value[sub.key] ?? 0;
          const canDecrement =
            typeof sub.min !== 'number' || current > sub.min;
          const canIncrement =
            typeof sub.max !== 'number' || current < sub.max;

          return (
            <div
              key={sub.key}
              className="flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50/70 px-3 py-1.5"
            >
              <span className="text-sm font-medium text-slate-700">
                {sub.label[lang]}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => updateSub(sub.key, -1, sub.min, sub.max)}
                  disabled={!canDecrement}
                  aria-label={`${sub.label[lang]} -1`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 transition active:scale-95 disabled:opacity-35"
                >
                  <Minus size={16} />
                </button>
                <span className="w-8 text-center text-base font-bold text-slate-900">
                  {current}
                </span>
                <button
                  type="button"
                  onClick={() => updateSub(sub.key, 1, sub.min, sub.max)}
                  disabled={!canIncrement}
                  aria-label={`${sub.label[lang]} +1`}
                  className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white transition active:scale-95 disabled:opacity-35"
                  style={{ backgroundColor: category.color }}
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {scienceBreakdown && (
        <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-1.5 text-xs text-emerald-800">
          <span>
            {lang === 'ko'
              ? `기호 제곱 ${scienceBreakdown.symbolScore}점 + 세트 ${scienceBreakdown.completeSets}개(${scienceBreakdown.setBonus}점)`
              : `Symbols ${scienceBreakdown.symbolScore} + ${scienceBreakdown.completeSets} set(s) (${scienceBreakdown.setBonus})`}
          </span>
          <span className="font-bold">
            {scienceBreakdown.total}
            {lang === 'ko' ? '점' : ' pts'}
          </span>
        </div>
      )}
    </div>
  );
}
