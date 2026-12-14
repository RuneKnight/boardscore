import type {
  Language,
  RawInputValue,
  ScoreCategory,
} from '../../engine/types';
import { GameIcon } from '../common/GameIcon';
import { CounterInput } from './CounterInput';
import { FormulaInput } from './FormulaInput';
import { LookupInput } from './LookupInput';
import { RatioInput } from './RatioInput';

interface CategoryCardProps {
  category: ScoreCategory;
  rawInput: RawInputValue | undefined;
  score: number;
  lang: Language;
  onChange: (next: RawInputValue) => void;
}

export function CategoryCard({
  category,
  rawInput,
  score,
  lang,
  onChange,
}: CategoryCardProps) {
  const numericValue = typeof rawInput === 'number' ? rawInput : 0;
  const objectValue =
    rawInput && typeof rawInput === 'object' ? rawInput : {};

  return (
    <section className="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-xs">
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-white shadow-2xs"
            style={{ backgroundColor: category.color }}
          >
            <GameIcon name={category.icon} size={18} />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900">
              {category.label[lang]}
            </h3>
            {category.min !== undefined || category.max !== undefined ? (
              <p className="text-[11px] text-slate-400">
                {category.type === 'ratio'
                  ? lang === 'ko'
                    ? `${category.unitPerPoint ?? 1}당 1점`
                    : `1 pt / ${category.unitPerPoint ?? 1}`
                  : category.min !== undefined && category.max !== undefined
                    ? `${category.min} ~ ${category.max}`
                    : category.min !== undefined
                      ? `${category.min}+`
                      : `~ ${category.max}`}
              </p>
            ) : null}
          </div>
        </div>

        <div className="flex items-baseline gap-1 rounded-xl bg-slate-100 px-3 py-1">
          <span
            className={`text-base font-extrabold tabular-nums ${
              score < 0 ? 'text-rose-600' : 'text-slate-900'
            }`}
          >
            {score > 0 ? `+${score}` : score}
          </span>
          <span className="text-[11px] font-medium text-slate-500">
            {lang === 'ko' ? '점' : 'pts'}
          </span>
        </div>
      </div>

      <div className="p-3.5">
        {category.type === 'counter' && (
          <CounterInput
            category={category}
            value={numericValue}
            onChange={(val) => onChange(val)}
          />
        )}
        {category.type === 'ratio' && (
          <RatioInput
            category={category}
            value={numericValue}
            score={score}
            lang={lang}
            onChange={(val) => onChange(val)}
          />
        )}
        {category.type === 'lookup' && (
          <LookupInput
            category={category}
            value={numericValue}
            lang={lang}
            onChange={(val) => onChange(val)}
          />
        )}
        {category.type === 'formula' && (
          <FormulaInput
            category={category}
            value={objectValue}
            lang={lang}
            onChange={(val) => onChange(val)}
          />
        )}
      </div>
    </section>
  );
}
