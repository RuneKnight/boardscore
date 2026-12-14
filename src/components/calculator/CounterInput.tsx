import { Minus, Plus } from 'lucide-react';
import { clampValue } from '../../engine/calculator';
import type { ScoreCategory } from '../../engine/types';

interface CounterInputProps {
  category: ScoreCategory;
  value: number;
  onChange: (next: number) => void;
}

export function CounterInput({ category, value, onChange }: CounterInputProps) {
  const applyDelta = (delta: number) => {
    onChange(clampValue(value + delta, category.min, category.max));
  };

  const handleDirectInput = (raw: string) => {
    if (raw === '' || raw === '-') {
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
    <div className="flex items-center justify-between gap-2">
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => applyDelta(-5)}
          disabled={!canDecrement}
          aria-label="-5"
          className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm font-semibold text-slate-600 transition active:scale-95 disabled:opacity-35"
        >
          -5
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
        aria-label={category.label.ko}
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
          onClick={() => applyDelta(5)}
          disabled={!canIncrement}
          aria-label="+5"
          className="min-h-[44px] min-w-[44px] rounded-xl border border-slate-200 bg-slate-50 px-2.5 text-sm font-semibold text-slate-700 transition active:scale-95 disabled:opacity-35"
        >
          +5
        </button>
      </div>
    </div>
  );
}
