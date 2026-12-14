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
            className="wood-btn-secondary min-h-[44px] min-w-[44px] rounded-lg px-2.5 text-xs font-bold tabular-nums text-[#7c3526] disabled:opacity-35"
          >
            -{unit}
          </button>
          <button
            type="button"
            onClick={() => applyDelta(-1)}
            disabled={!canDecrement}
            aria-label="-1"
            className="wood-btn-secondary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-[#3b281a] disabled:opacity-35"
          >
            <Minus size={17} />
          </button>
        </div>

        <input
          type="number"
          inputMode="numeric"
          value={value}
          onChange={(e) => handleDirectInput(e.target.value)}
          aria-label={category.label[lang]}
          className="font-serif-display min-h-[44px] w-20 rounded-lg border border-[#cab593] bg-[#fdfaf2] text-center text-lg font-black tabular-nums text-[#24170f] shadow-inner focus:border-[#8c5d23] focus:outline-none"
        />

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => applyDelta(1)}
            disabled={!canIncrement}
            aria-label="+1"
            className="wood-btn-primary flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg disabled:opacity-35"
          >
            <Plus size={17} />
          </button>
          <button
            type="button"
            onClick={() => applyDelta(unit)}
            disabled={!canIncrement}
            aria-label={`+${unit}`}
            className="wood-btn-brass min-h-[44px] min-w-[44px] rounded-lg px-2.5 text-xs font-bold tabular-nums disabled:opacity-35"
          >
            +{unit}
          </button>
        </div>
      </div>

      <div className="flex items-center justify-between rounded-lg border border-[#dfd0b6] bg-[#efe5d0]/75 px-3 py-1.5 text-xs text-[#67503d]">
        <span>
          {lang === 'ko'
            ? `${unit}개당 1점 · 현재 수량 ${value}개`
            : `1 pt per ${unit} · Qty ${value}`}
        </span>
        <span className="font-extrabold tabular-nums text-[#24170f]">
          = {score}
          {lang === 'ko' ? '점' : ' pts'}
        </span>
      </div>
    </div>
  );
}
