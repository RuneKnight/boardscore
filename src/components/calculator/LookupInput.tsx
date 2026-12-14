import { Minus, Plus } from 'lucide-react';
import { clampValue } from '../../engine/calculator';
import type { Language, ScoreCategory } from '../../engine/types';

interface LookupInputProps {
  category: ScoreCategory;
  value: number;
  lang: Language;
  onChange: (next: number) => void;
}

export function LookupInput({
  category,
  value,
  lang,
  onChange,
}: LookupInputProps) {
  const table = category.table ?? [];

  const applyDelta = (delta: number) => {
    onChange(clampValue(value + delta, category.min, category.max));
  };

  const canDecrement =
    typeof category.min !== 'number' || value > category.min;
  const canIncrement =
    typeof category.max !== 'number' || value < category.max;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => applyDelta(-1)}
          disabled={!canDecrement}
          aria-label="-1"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs transition active:scale-95 disabled:opacity-35"
        >
          <Minus size={18} />
        </button>

        <div className="flex flex-1 flex-col items-center">
          <span className="text-xs text-slate-500">
            {lang === 'ko' ? '보유 수량' : 'Count'}
          </span>
          <span className="text-lg font-bold text-slate-900">{value}</span>
        </div>

        <button
          type="button"
          onClick={() => applyDelta(1)}
          disabled={!canIncrement}
          aria-label="+1"
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl text-white shadow-2xs transition active:scale-95 disabled:opacity-35"
          style={{ backgroundColor: category.color }}
        >
          <Plus size={18} />
        </button>
      </div>

      {table.length > 0 && (
        <div className="flex flex-wrap gap-1.5">
          {table.map((range, idx) => {
            const active = value >= range.min && value <= range.max;
            const rangeText =
              range.min === range.max
                ? `${range.min}`
                : range.max >= 50
                  ? `${range.min}+`
                  : `${range.min}-${range.max}`;
            return (
              <button
                key={`${range.min}-${range.max}-${idx}`}
                type="button"
                onClick={() => onChange(range.min)}
                className={`min-h-[36px] rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  active
                    ? 'border-transparent text-white shadow-2xs'
                    : 'border-slate-200 bg-slate-50 text-slate-600'
                }`}
                style={active ? { backgroundColor: category.color } : undefined}
              >
                {rangeText} → {range.points > 0 ? `+${range.points}` : range.points}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
