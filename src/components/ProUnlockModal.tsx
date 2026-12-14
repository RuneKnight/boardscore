import { LockOpen, Sparkles, X } from 'lucide-react';
import type { GameConfig, Language } from '../engine/types';
import { GameIcon } from './common/GameIcon';

interface ProUnlockModalProps {
  game: GameConfig;
  lang: Language;
  onClose: () => void;
  onUnlockAndContinue: () => void;
}

export function ProUnlockModal({
  game,
  lang,
  onClose,
  onUnlockAndContinue,
}: ProUnlockModalProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#180e07]/70 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="linen-sheet w-full max-w-md overflow-hidden rounded-t-3xl border-b-0 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="wood-walnut-surface border-b border-[#b78738]/55 px-5 pb-4 pt-3 text-[#f7eedb]">
          <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-[#dfc084]/45" />
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 text-[#fffaf0]"
                style={{ backgroundColor: game.accentColor ?? '#6e482b' }}
              >
                <GameIcon name={game.icon} size={22} />
              </div>
              <div>
                <p className="text-[11px] font-bold tracking-wider text-[#e6be6c]">
                  BOARDSCORE PRO
                </p>
                <h2 className="font-serif-display text-lg font-bold">
                  {game.title[lang]}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label={lang === 'ko' ? '닫기' : 'Close'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#f7eedb]"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="space-y-4 p-5 pb-7">
          <div className="rounded-xl border border-[#d6c3a3] bg-[#efe5d0]/70 p-4 text-sm text-[#3b281a]">
            <p className="font-bold text-[#24170f]">
              {lang === 'ko'
                ? 'MVP 테스트 기간 동안 Pro 10종 게임이 무료로 개방됩니다.'
                : 'All 10 Pro games are free to test during the MVP preview.'}
            </p>
            <ul className="mt-2 space-y-1 text-xs text-[#67503d]">
              <li className="flex items-center gap-1.5">
                <Sparkles size={13} className="shrink-0 text-[#a87424]" />
                <span>
                  {lang === 'ko'
                    ? '아그리콜라 구간표, 아크 노바 트랙, 패치워크 등 10종 즉시 해제'
                    : 'Unlock Agricola tables, Ark Nova track, Patchwork & 7 more'}
                </span>
              </li>
              <li className="flex items-center gap-1.5">
                <Sparkles size={13} className="shrink-0 text-[#a87424]" />
                <span>
                  {lang === 'ko'
                    ? '홈 화면 상단 토글로 언제든 잠금/해제 상태를 전환할 수 있습니다.'
                    : 'Toggle Pro preview mode anytime from the Home screen.'}
                </span>
              </li>
            </ul>
          </div>

          <button
            id="pro-modal-unlock-btn"
            type="button"
            onClick={onUnlockAndContinue}
            className="wood-btn-brass flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold"
          >
            <LockOpen size={18} />
            <span>
              {lang === 'ko'
                ? 'MVP 테스트: Pro 전체 잠금 해제 후 시작'
                : 'Unlock All Pro Games & Start'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
}
