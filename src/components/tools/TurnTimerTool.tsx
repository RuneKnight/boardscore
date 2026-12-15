import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Settings2,
  SkipForward,
  Timer,
  Users,
} from 'lucide-react';
import {
  advanceTurnIndex,
  formatDurationMs,
  tickTimerPlayer,
  type TimerMode,
  type TimerPlayerState,
} from '../../engine/tools';
import type { Language, Player } from '../../engine/types';
import { triggerHaptic } from '../../utils/haptics';

interface TurnTimerToolProps {
  players: Player[];
  lang: Language;
  onBack: () => void;
}

const PRESET_SECONDS = [30, 60, 120, 180];

export function TurnTimerTool({ players, lang, onBack }: TurnTimerToolProps) {
  const [phase, setPhase] = useState<'setup' | 'active'>('setup');
  const [mode, setMode] = useState<TimerMode>('countdown');
  const [turnLimitSec, setTurnLimitSec] = useState(60);
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    players.slice(0, Math.min(4, Math.max(2, players.length))).map((p) => p.id),
  );

  const [timerPlayers, setTimerPlayers] = useState<TimerPlayerState[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isRunning, setIsRunning] = useState(false);

  const togglePlayer = (id: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(id)) {
        return prev.length > 2 ? prev.filter((x) => x !== id) : prev;
      }
      return prev.length < 8 ? [...prev, id] : prev;
    });
  };

  const startSession = () => {
    const chosen = selectedIds
      .map((id) => players.find((p) => p.id === id))
      .filter((p): p is Player => Boolean(p));

    const initial: TimerPlayerState[] = chosen.map((p, idx) => ({
      id: p.id,
      name: p.name,
      remainingMs: turnLimitSec * 1000,
      elapsedMs: 0,
      turnsTaken: idx === 0 ? 1 : 0,
    }));

    setTimerPlayers(initial);
    setActiveIndex(0);
    setIsRunning(true);
    setPhase('active');
  };

  useEffect(() => {
    if (phase !== 'active' || !isRunning) return;
    let lastTick = Date.now();
    const interval = window.setInterval(() => {
      const now = Date.now();
      const delta = now - lastTick;
      lastTick = now;

      setTimerPlayers((prev) =>
        prev.map((p, idx) =>
          idx === activeIndex ? tickTimerPlayer(p, delta, mode) : p,
        ),
      );
    }, 100);

    return () => window.clearInterval(interval);
  }, [phase, isRunning, activeIndex, mode]);

  const handleNextTurn = () => {
    if (timerPlayers.length === 0) return;
    triggerHaptic(16);
    const nextIdx = advanceTurnIndex(activeIndex, timerPlayers.length);
    setTimerPlayers((prev) =>
      prev.map((p, idx) => {
        if (idx !== nextIdx) return p;
        return {
          ...p,
          remainingMs:
            mode === 'countdown' ? turnLimitSec * 1000 : p.remainingMs,
          turnsTaken: p.turnsTaken + 1,
        };
      }),
    );
    setActiveIndex(nextIdx);
    setIsRunning(true);
  };

  const handleReset = () => {
    setIsRunning(false);
    setActiveIndex(0);
    setTimerPlayers((prev) =>
      prev.map((p, idx) => ({
        ...p,
        remainingMs: turnLimitSec * 1000,
        elapsedMs: 0,
        turnsTaken: idx === 0 ? 1 : 0,
      })),
    );
  };

  const currentPlayer = timerPlayers[activeIndex];
  const isTimeUp =
    mode === 'countdown' && currentPlayer && currentPlayer.remainingMs <= 0;

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas">
      <header className="wood-walnut-surface sticky top-0 z-20 flex items-center justify-between border-b border-[#b78738]/40 px-3 py-3 text-[#f7eedb]">
        <button
          id="timer-back-btn"
          type="button"
          onClick={onBack}
          className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#f7eedb] transition active:scale-95"
          aria-label={lang === 'ko' ? '홈으로' : 'Back'}
        >
          <ArrowLeft size={20} />
        </button>

        <div className="text-center">
          <h1 className="font-serif-display text-lg font-bold">
            {lang === 'ko' ? '턴 타이머' : 'Turn Timer'}
          </h1>
          <p className="text-[11px] text-[#dfc084]">
            {mode === 'countdown'
              ? lang === 'ko'
                ? `턴당 ${turnLimitSec}초 제한`
                : `${turnLimitSec}s per turn`
              : lang === 'ko'
                ? '플레이어별 누적 시간'
                : 'Cumulative Turn Clock'}
          </p>
        </div>

        {phase === 'active' ? (
          <button
            type="button"
            onClick={() => {
              setIsRunning(false);
              setPhase('setup');
            }}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#dfc084] transition active:scale-95"
            aria-label={lang === 'ko' ? '설정' : 'Settings'}
          >
            <Settings2 size={18} />
          </button>
        ) : (
          <div className="w-[44px]" />
        )}
      </header>

      {phase === 'setup' ? (
        <main className="flex flex-1 flex-col justify-between gap-4 px-4 py-4">
          <div className="space-y-4">
            {/* 측정 방식 선택 */}
            <section className="linen-sheet rounded-xl p-4">
              <h2 className="mb-3 flex items-center gap-1.5 text-sm font-bold text-[#24170f]">
                <Clock size={16} className="text-[#8c5d23]" />
                <span>{lang === 'ko' ? '타이머 방식' : 'Timer Mode'}</span>
              </h2>
              <div className="grid grid-cols-2 gap-2">
                <button
                  id="timer-mode-countdown"
                  type="button"
                  onClick={() => setMode('countdown')}
                  className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl px-3 text-xs font-bold transition ${
                    mode === 'countdown'
                      ? 'wood-btn-primary'
                      : 'wood-btn-secondary'
                  }`}
                >
                  <Timer size={16} className="mb-1" />
                  <span>{lang === 'ko' ? '턴 제한 시간' : 'Turn Limit'}</span>
                </button>
                <button
                  id="timer-mode-elapsed"
                  type="button"
                  onClick={() => setMode('elapsed')}
                  className={`flex min-h-[56px] flex-col items-center justify-center rounded-xl px-3 text-xs font-bold transition ${
                    mode === 'elapsed'
                      ? 'wood-btn-primary'
                      : 'wood-btn-secondary'
                  }`}
                >
                  <Clock size={16} className="mb-1" />
                  <span>{lang === 'ko' ? '누적 시간 측정' : 'Elapsed Time'}</span>
                </button>
              </div>

              {mode === 'countdown' && (
                <div className="mt-4 border-t border-[#d8c7ab] pt-3.5">
                  <p className="mb-2 text-xs font-semibold text-[#67503d]">
                    {lang === 'ko' ? '턴당 제한 시간' : 'Limit per turn'}
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {PRESET_SECONDS.map((sec) => (
                      <button
                        key={sec}
                        type="button"
                        onClick={() => setTurnLimitSec(sec)}
                        className={`min-h-[44px] rounded-lg text-xs font-bold tabular-nums ${
                          turnLimitSec === sec
                            ? 'wood-btn-brass'
                            : 'wood-btn-secondary'
                        }`}
                      >
                        {sec < 60
                          ? `${sec}${lang === 'ko' ? '초' : 's'}`
                          : `${sec / 60}${lang === 'ko' ? '분' : 'm'}`}
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </section>

            {/* 플레이어 선택 */}
            <section className="linen-sheet rounded-xl p-4">
              <div className="mb-3 flex items-center justify-between">
                <h2 className="flex items-center gap-1.5 text-sm font-bold text-[#24170f]">
                  <Users size={16} className="text-[#8c5d23]" />
                  <span>{lang === 'ko' ? '순서대로 참여자 선택' : 'Select Players'}</span>
                </h2>
                <span className="text-xs font-bold text-[#67503d]">
                  {selectedIds.length}
                  {lang === 'ko' ? '명' : 'P'}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                {players.map((p) => {
                  const idx = selectedIds.indexOf(p.id);
                  const active = idx !== -1;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => togglePlayer(p.id)}
                      className={`flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-sm font-bold ${
                        active ? 'wood-btn-primary' : 'wood-btn-secondary'
                      }`}
                    >
                      {active && (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#dfc084]/25 text-[11px] text-[#f3d494]">
                          {idx + 1}
                        </span>
                      )}
                      <span>{p.name}</span>
                    </button>
                  );
                })}
              </div>
            </section>
          </div>

          <button
            id="timer-start-btn"
            type="button"
            disabled={selectedIds.length < 2}
            onClick={startSession}
            className="wood-btn-brass flex min-h-[54px] w-full items-center justify-center gap-2 rounded-xl text-base font-bold disabled:opacity-50"
          >
            <Play size={18} />
            <span>{lang === 'ko' ? '타이머 시작' : 'Start Timer'}</span>
          </button>
        </main>
      ) : (
        <main className="flex flex-1 flex-col gap-3.5 px-4 py-4">
          {/* 원탭 다음 턴 대형 목재 패드 */}
          <button
            id="timer-next-turn-pad"
            type="button"
            onClick={handleNextTurn}
            className={`relative flex min-h-[250px] flex-col items-center justify-center rounded-2xl border-2 p-6 text-center shadow-lg transition active:scale-[0.99] ${
              isTimeUp
                ? 'border-[#e68a7c] bg-[#6e241a] text-[#fff6f2]'
                : 'wood-walnut-surface border-[#c59b52]/70 text-[#faf2e3]'
            }`}
          >
            <span className="rounded-md border border-[#dfc084]/40 bg-black/25 px-2.5 py-0.5 text-[11px] font-bold tracking-wider text-[#dfc084]">
              {lang === 'ko'
                ? `${currentPlayer?.turnsTaken ?? 1}번째 턴`
                : `TURN ${currentPlayer?.turnsTaken ?? 1}`}
            </span>

            <p
              id="timer-active-player"
              className="font-serif-display mt-3 text-2xl font-black"
            >
              {currentPlayer?.name}
            </p>

            <p
              id="timer-clock-display"
              className="font-serif-display mt-2 text-6xl font-black tabular-nums tracking-tight"
            >
              {currentPlayer
                ? formatDurationMs(
                    mode === 'countdown'
                      ? currentPlayer.remainingMs
                      : currentPlayer.elapsedMs,
                  )
                : '00:00'}
            </p>

            {isTimeUp ? (
              <p className="mt-3 text-xs font-bold text-[#ffd2ca]">
                {lang === 'ko'
                  ? '시간 초과! 화면을 탭해 다음 턴으로 넘기세요'
                  : 'Time up! Tap to pass turn'}
              </p>
            ) : (
              <p className="mt-4 inline-flex items-center gap-1.5 text-xs font-semibold text-[#dfc084]">
                <SkipForward size={14} />
                <span>
                  {lang === 'ko'
                    ? '여기를 탭하면 다음 플레이어 턴으로 전환'
                    : 'Tap anywhere here for next turn'}
                </span>
              </p>
            )}
          </button>

          {/* 제어 버튼 */}
          <div className="grid grid-cols-2 gap-2.5">
            <button
              id="timer-pause-resume-btn"
              type="button"
              onClick={() => setIsRunning((prev) => !prev)}
              className="wood-btn-secondary flex min-h-[48px] items-center justify-center gap-2 rounded-xl text-sm font-bold"
            >
              {isRunning ? <Pause size={17} /> : <Play size={17} />}
              <span>
                {isRunning
                  ? lang === 'ko'
                    ? '일시정지'
                    : 'Pause'
                  : lang === 'ko'
                    ? '재개'
                    : 'Resume'}
              </span>
            </button>
            <button
              id="timer-reset-btn"
              type="button"
              onClick={handleReset}
              className="wood-btn-secondary flex min-h-[48px] items-center justify-center gap-2 rounded-xl text-sm font-bold"
            >
              <RotateCcw size={17} />
              <span>{lang === 'ko' ? '초기화' : 'Reset'}</span>
            </button>
          </div>

          {/* 전체 플레이어 턴/누적 기록 */}
          <section className="linen-sheet overflow-hidden rounded-xl">
            <div className="border-b border-[#d8c7ab] bg-[#efe4ce]/65 px-4 py-2.5 text-xs font-bold text-[#5a4330]">
              {lang === 'ko' ? '플레이어별 누적 사용 시간' : 'Player Time Ledger'}
            </div>
            <div className="divide-y divide-[#e2d4bc]">
              {timerPlayers.map((p, idx) => {
                const isCurrent = idx === activeIndex;
                return (
                  <div
                    key={p.id}
                    className={`flex items-center justify-between px-4 py-2.5 ${
                      isCurrent ? 'bg-[#e8d5b3]/55' : ''
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${
                          isCurrent ? 'bg-[#a93f2e]' : 'bg-[#c5b293]'
                        }`}
                      />
                      <span className="text-sm font-bold text-[#24170f]">
                        {p.name}
                      </span>
                      <span className="text-[11px] text-[#7a614b]">
                        ({p.turnsTaken}
                        {lang === 'ko' ? '턴' : 'T'})
                      </span>
                    </div>
                    <span className="text-sm font-extrabold tabular-nums text-[#3b281a]">
                      {formatDurationMs(p.elapsedMs)}
                    </span>
                  </div>
                );
              })}
            </div>
          </section>
        </main>
      )}
    </div>
  );
}
