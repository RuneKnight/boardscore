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
    <section className="linen-sheet overflow-hidden rounded-xl">
      <div className="flex items-center justify-between border-b border-[#dfd0b6] bg-[#efe5d0]/55 px-3.5 py-2.5">
        <div className="flex items-center gap-2.5">
          <div
            className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md text-[#fffaf0] shadow-xs"
            style={{ backgroundColor: category.color }}
          >
            <GameIcon name={category.icon} size={16} />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-[#24170f]">
              {category.label[lang]}
            </h3>
            {category.min !== undefined || category.max !== undefined ? (
              <p className="text-[11px] font-medium text-[#7a614b]">
                {category.type === 'ratio'
                  ? lang === 'ko'
                    ? `${category.unitPerPoint ?? 1}개당 1점`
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

        <div className="flex items-baseline gap-1 rounded-md border border-[#d6c3a3] bg-[#fbf7ee] px-2.5 py-1">
          <span
            className={`font-serif-display text-base font-black tabular-nums ${
              score < 0 ? 'text-[#a93f2e]' : 'text-[#24170f]'
            }`}
          >
            {score > 0 ? `+${score}` : score}
          </span>
          <span className="text-[11px] font-semibold text-[#7a614b]">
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
