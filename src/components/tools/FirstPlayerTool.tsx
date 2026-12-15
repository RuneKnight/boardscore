import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Crown,
  Fingerprint,
  MousePointerClick,
  RotateCcw,
  Users,
} from 'lucide-react';
import { pickRandomWinnerIndex } from '../../engine/tools';
import type { Language } from '../../engine/types';
import { triggerHaptic } from '../../utils/haptics';

interface FirstPlayerToolProps {
  lang: Language;
  onBack: () => void;
}

interface TouchToken {
  id: number;
  label: string;
  x: number; // percentage 12..88
  y: number; // percentage 15..85
  color: string;
}

const TOKEN_PALETTE = [
  '#C87D32', // 황동 오크
  '#A94332', // 테라코타
  '#2E654B', // 파인 그린
  '#2F5275', // 슬레이트 블루
  '#7D4B69', // 플럼 우드
  '#9A7B2C', // 앤티크 골드
  '#4B696E', // 틸
  '#7B4E2D', // 시더
];

function createCircleTokens(count: number): TouchToken[] {
  const tokens: TouchToken[] = [];
  const radiusX = 32;
  const radiusY = 30;
  for (let i = 0; i < count; i += 1) {
    const angle = (Math.PI * 2 * i) / count - Math.PI / 2;
    tokens.push({
      id: i + 1,
      label: `P${i + 1}`,
      x: 50 + Math.cos(angle) * radiusX,
      y: 50 + Math.sin(angle) * radiusY,
      color: TOKEN_PALETTE[i % TOKEN_PALETTE.length],
    });
  }
  return tokens;
}

export function FirstPlayerTool({ lang, onBack }: FirstPlayerToolProps) {
  const [mode, setMode] = useState<'touch' | 'simulate'>('touch');
  const [simPlayerCount, setSimPlayerCount] = useState(4);
  const [tokens, setTokens] = useState<TouchToken[]>(() =>
    createCircleTokens(4),
  );
  const [touchTokens, setTouchTokens] = useState<Map<number, TouchToken>>(
    () => new Map(),
  );
  const [status, setStatus] = useState<'idle' | 'counting' | 'picked'>('idle');
  const [progress, setProgress] = useState(0);
  const [highlightId, setHighlightId] = useState<number | null>(null);
  const [winnerId, setWinnerId] = useState<number | null>(null);

  const boardRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<number | null>(null);
  const rouletteRef = useRef<number | null>(null);

  const clearTimers = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rouletteRef.current !== null) {
      window.clearInterval(rouletteRef.current);
      rouletteRef.current = null;
    }
  }, []);

  useEffect(() => clearTimers, [clearTimers]);

  const startCountdownDraw = useCallback(
    (candidateList: TouchToken[]) => {
      if (candidateList.length < 2) return;
      clearTimers();
      setStatus('counting');
      setWinnerId(null);
      setProgress(0);

      const startedAt = Date.now();
      const durationMs = 2000;

      let step = 0;
      rouletteRef.current = window.setInterval(() => {
        step = (step + 1) % candidateList.length;
        setHighlightId(candidateList[step].id);
      }, 110);

      timerRef.current = window.setInterval(() => {
        const elapsed = Date.now() - startedAt;
        const pct = Math.min(100, Math.round((elapsed / durationMs) * 100));
        setProgress(pct);

        if (elapsed >= durationMs) {
          clearTimers();
          const winIdx = pickRandomWinnerIndex(candidateList.length);
          const chosen = candidateList[winIdx];
          setHighlightId(chosen.id);
          setWinnerId(chosen.id);
          setStatus('picked');
          triggerHaptic(30);
        }
      }, 40);
    },
    [clearTimers],
  );

  // 멀티터치 모드 핸들러
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'touch' || !boardRef.current) return;
    if (status === 'picked') {
      setStatus('idle');
      setWinnerId(null);
      setHighlightId(null);
    }

    const rect = boardRef.current.getBoundingClientRect();
    const x = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));

    setTouchTokens((prev) => {
      if (prev.size >= 8) return prev;
      const next = new Map(prev);
      const index = next.size;
      next.set(e.pointerId, {
        id: e.pointerId,
        label: `P${index + 1}`,
        x,
        y,
        color: TOKEN_PALETTE[index % TOKEN_PALETTE.length],
      });
      const list = Array.from(next.values());
      if (list.length >= 2) {
        startCountdownDraw(list);
      }
      return next;
    });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'touch' || !boardRef.current) return;
    setTouchTokens((prev) => {
      if (!prev.has(e.pointerId)) return prev;
      const rect = boardRef.current!.getBoundingClientRect();
      const x = Math.max(10, Math.min(90, ((e.clientX - rect.left) / rect.width) * 100));
      const y = Math.max(12, Math.min(88, ((e.clientY - rect.top) / rect.height) * 100));
      const next = new Map(prev);
      const existing = next.get(e.pointerId)!;
      next.set(e.pointerId, { ...existing, x, y });
      return next;
    });
  };

  const handlePointerUpOrCancel = (e: React.PointerEvent<HTMLDivElement>) => {
    if (mode !== 'touch') return;
    setTouchTokens((prev) => {
      if (!prev.has(e.pointerId)) return prev;
      const next = new Map(prev);
      next.delete(e.pointerId);
      const list = Array.from(next.values());
      if (status !== 'picked') {
        if (list.length >= 2) {
          startCountdownDraw(list);
        } else {
          clearTimers();
          setStatus('idle');
          setProgress(0);
          setHighlightId(null);
        }
      }
      return next;
    });
  };

  const switchMode = (nextMode: 'touch' | 'simulate') => {
    clearTimers();
    setMode(nextMode);
    setStatus('idle');
    setProgress(0);
    setWinnerId(null);
    setHighlightId(null);
    setTouchTokens(new Map());
    if (nextMode === 'simulate') {
      setTokens(createCircleTokens(simPlayerCount));
    }
  };

  const handleSimCountChange = (count: number) => {
    clearTimers();
    setSimPlayerCount(count);
    setTokens(createCircleTokens(count));
    setStatus('idle');
    setProgress(0);
    setWinnerId(null);
    setHighlightId(null);
  };

  const activeList =
    mode === 'touch' ? Array.from(touchTokens.values()) : tokens;
  const winnerToken = activeList.find((t) => t.id === winnerId) ?? null;

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas">
      {/* 상단 월넛 바 */}
      <header className="wood-walnut-surface sticky top-0 z-20 flex items-center justify-between border-b border-[#b78738]/40 px-3 py-3 text-[#f7eedb]">
        <button
          id="first-player-back-btn"
          type="button"
          onClick={onBack}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#f7eedb] transition active:scale-95"
          aria-label={lang === 'ko' ? '홈으로' : 'Back'}
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center">
          <h1 className="font-serif-display text-lg font-bold tracking-tight">
            {lang === 'ko' ? '선 플레이어 정하기' : 'First Player Picker'}
          </h1>
          <p className="text-[11px] text-[#dfc084]">
            {lang === 'ko' ? '2~8인 랜덤 선공 지목' : '2–8 Players Random Draw'}
          </p>
        </div>

        <div className="w-[44px]" />
      </header>

      <main className="flex flex-1 flex-col gap-3.5 px-4 py-4">
        {/* 모드 전환 스위처 */}
        <div className="wood-recessed grid grid-cols-2 gap-1.5 rounded-xl p-1.5">
          <button
            id="first-player-mode-touch"
            type="button"
            onClick={() => switchMode('touch')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'touch'
                ? 'wood-btn-primary text-[#f9f1e1]'
                : 'text-[#4e3826]'
            }`}
          >
            <Fingerprint size={16} />
            <span>{lang === 'ko' ? '멀티터치 (모바일)' : 'Multi-Touch'}</span>
          </button>
          <button
            id="first-player-mode-simulate"
            type="button"
            onClick={() => switchMode('simulate')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              mode === 'simulate'
                ? 'wood-btn-primary text-[#f9f1e1]'
                : 'text-[#4e3826]'
            }`}
          >
            <MousePointerClick size={16} />
            <span>{lang === 'ko' ? '클릭 시뮬레이션' : 'Desktop Simulate'}</span>
          </button>
        </div>

        {/* 시뮬레이션 인원수 선택 */}
        {mode === 'simulate' && (
          <div className="linen-sheet rounded-xl px-3.5 py-3">
            <div className="mb-2 flex items-center justify-between text-xs font-bold text-[#4e3826]">
              <span className="flex items-center gap-1.5">
                <Users size={14} className="text-[#8c5d23]" />
                {lang === 'ko' ? '참여 인원 선택' : 'Select Players'}
              </span>
              <span className="tabular-nums text-[#24170f]">
                {simPlayerCount}
                {lang === 'ko' ? '명' : 'P'}
              </span>
            </div>
            <div className="grid grid-cols-7 gap-1.5">
              {[2, 3, 4, 5, 6, 7, 8].map((count) => (
                <button
                  key={count}
                  id={`sim-count-${count}`}
                  type="button"
                  onClick={() => handleSimCountChange(count)}
                  className={`min-h-[44px] rounded-lg text-sm font-bold tabular-nums transition ${
                    simPlayerCount === count
                      ? 'wood-btn-brass'
                      : 'wood-btn-secondary'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 원목 테이블 터치 보드 */}
        <div
          ref={boardRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUpOrCancel}
          onPointerCancel={handlePointerUpOrCancel}
          className="wood-walnut-surface relative flex min-h-[340px] flex-1 touch-none select-none flex-col items-center justify-center overflow-hidden rounded-2xl border-2 border-[#b78738]/55 shadow-inner"
        >
          {/* 황동 테두리 인레이 라인 */}
          <div className="pointer-events-none absolute inset-2.5 rounded-xl border border-[#dfc084]/25" />

          {/* 중앙 안내 / 진행률 / 당첨자 */}
          <div className="pointer-events-none z-10 max-w-[230px] text-center">
            {status === 'picked' && winnerToken ? (
              <div className="rounded-xl border border-[#dfc084]/60 bg-[#1f130b]/85 px-5 py-3.5 shadow-lg backdrop-blur-xs">
                <Crown
                  size={28}
                  className="mx-auto mb-1 text-[#e8c374]"
                />
                <p className="text-[11px] font-semibold uppercase tracking-widest text-[#dfc084]">
                  {lang === 'ko' ? '선 플레이어 확정' : 'First Player'}
                </p>
                <p
                  id="first-player-winner-label"
                  className="font-serif-display mt-0.5 text-2xl font-black text-[#fff8eb]"
                >
                  {winnerToken.label}
                </p>
              </div>
            ) : status === 'counting' ? (
              <div className="rounded-xl border border-[#dfc084]/40 bg-[#1f130b]/75 px-4 py-3">
                <p className="text-xs font-bold text-[#dfc084]">
                  {lang === 'ko' ? '2초 추첨 중...' : 'Selecting...'}
                </p>
                <div className="mt-2 h-2 w-36 overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-[#e2b969] transition-all duration-75"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>
            ) : mode === 'touch' ? (
              <div className="space-y-2 px-4">
                <Fingerprint
                  size={40}
                  className="mx-auto text-[#dfc084]/80"
                />
                <p className="font-serif-display text-base font-bold text-[#f7eedb]">
                  {lang === 'ko'
                    ? '2명 이상 손가락을 올려두세요'
                    : 'Place 2+ fingers on the wood'}
                </p>
                <p className="text-xs text-[#d6be96]">
                  {lang === 'ko'
                    ? '2초간 유지하면 선 플레이어가 정해집니다. 데스크톱에서는 상단 [클릭 시뮬레이션]을 사용하세요.'
                    : 'Hold for 2 seconds to choose. On desktop, switch to Desktop Simulate above.'}
                </p>
              </div>
            ) : (
              <div className="rounded-lg bg-[#1f130b]/55 px-3.5 py-2 text-xs font-medium text-[#e9d7b5]">
                {lang === 'ko'
                  ? '아래 버튼을 눌러 2초 추첨을 시작하세요'
                  : 'Press the button below to draw'}
              </div>
            )}
          </div>

          {/* 플레이어 목재 토큰 렌더링 */}
          {activeList.map((token) => {
            const isWinner = status === 'picked' && token.id === winnerId;
            const isHighlighted =
              status === 'counting' && token.id === highlightId;
            const isDimmed = status === 'picked' && !isWinner;

            return (
              <div
                key={token.id}
                className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-150 ${
                  isWinner
                    ? 'z-20 scale-125'
                    : isHighlighted
                      ? 'z-10 scale-110'
                      : isDimmed
                        ? 'opacity-30 scale-90'
                        : 'scale-100'
                }`}
                style={{ left: `${token.x}%`, top: `${token.y}%` }}
              >
                <div
                  className={`flex h-16 w-16 items-center justify-center rounded-full border-4 text-base font-black text-[#fffaf0] shadow-lg ${
                    isWinner
                      ? 'border-[#f3d185] ring-4 ring-[#f3d185]/45'
                      : isHighlighted
                        ? 'border-[#f3d185]'
                        : 'border-[#f4e4c7]/75'
                  }`}
                  style={{ backgroundColor: token.color }}
                >
                  {token.label}
                </div>
              </div>
            );
          })}
        </div>

        {/* 시뮬레이션 액션 버튼 */}
        {mode === 'simulate' && (
          <div className="flex gap-2.5">
            <button
              id="first-player-draw-btn"
              type="button"
              disabled={status === 'counting'}
              onClick={() => startCountdownDraw(tokens)}
              className="wood-btn-brass flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-xl text-base font-bold disabled:opacity-60"
            >
              <Crown size={18} />
              <span>
                {status === 'counting'
                  ? lang === 'ko'
                    ? '추첨 중...'
                    : 'Drawing...'
                  : status === 'picked'
                    ? lang === 'ko'
                      ? '다시 추첨하기'
                      : 'Draw Again'
                    : lang === 'ko'
                      ? '2초 선 플레이어 추첨 시작'
                      : 'Start 2s First-Player Draw'}
              </span>
            </button>

            {status === 'picked' && (
              <button
                type="button"
                onClick={() => handleSimCountChange(simPlayerCount)}
                className="wood-btn-secondary flex min-h-[52px] min-w-[52px] items-center justify-center rounded-xl"
                aria-label={lang === 'ko' ? '초기화' : 'Reset'}
              >
                <RotateCcw size={18} />
              </button>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
