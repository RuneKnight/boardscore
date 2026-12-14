import { Minus, Plus } from 'lucide-react';
import { clampValue } from '../../engine/calculator';
import type { Language, ScoreCategory } from '../../engine/types';

interface RatioInputProps {
  category: ScoreCategory;
  value: number;
  score: number;
  lang: Language;
  onChange: (next: number) => void;
}

export function RatioInput({
  category,
  value,
  score,
  lang,
  onChange,
}: RatioInputProps) {
  const unit = category.unitPerPoint ?? 1;

  const applyDelta = (delta: number) => {
    onChange(clampValue(value + delta, category.min, category.max));
  };

  const handleDirectInput = (raw: string) => {
    if (raw === '') {
      onChange(clampValue(0, category.min, category.max));
      return;
    }
    const parsed = Number.parseInt(raw, 10);
    if (!Number.isNaN(parsed)) {
      onChange(clampValue(parsed, category.min, category.max));
    }
  };

  const canDecrement =
    typeof category.min !== 'number' || value > category.min;
  const canIncrement =
    typeof category.max !== 'number' || value < category.max;

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => applyDelta(-unit)}
            disabled={!canDecrement}
            aria-label={`-${unit}`}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm font-semibold text-slate-600 transition active:scale-95 disabled:opacity-35"
          >
            -{unit}
          </button>
          <button
            type="button"
            onClick={() => applyDelta(-1)}
            disabled={!canDecrement}
            aria-label="-1"
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-700 shadow-2xs transition active:scale-95 disabled:opacity-35"
          >
            <Minus size={18} />
          </button>
        </div>

        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={(e) => handleDirectInput(e.target.value)}
          aria-label={category.label[lang]}
          className="min-h-[44px] w-20 rounded-xl border border-slate-200 bg-slate-50/80 text-center text-lg font-bold text-slate-900 focus:border-indigo-500 focus:bg-white focus:outline-none"
        />

        <div className="flex items-center gap-1.5">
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
          <button
            type="button"
            onClick={() => applyDelta(unit)}
            disabled={!canIncrement}
            aria-label={`+${unit}`}
            className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm font-semibold text-slate-700 transition active:scale-95 disabled:opacity-35"
          >
            +{unit}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg bg-slate-50 px-3 py-1.5 text-xs text-slate-500">
        <span>
          {lang === 'ko'
            ? `${unit}개당 1점 · 현재 수량 ${value}개`
            : `1 pt per ${unit} · Qty ${value}`}
        </span>
        <span className="font-semibold text-slate-800">
          = {score}
          {lang === 'ko' ? '점' : ' pts'}
        </span>
      </div>
    </div>
  );
}
