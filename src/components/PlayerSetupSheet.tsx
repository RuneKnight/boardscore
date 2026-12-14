import { useState } from 'react';
import { Check, Plus, Sparkles, Users, X } from 'lucide-react';
import type { GameConfig, Language, Player } from '../engine/types';
import { GameIcon } from './common/GameIcon';

interface PlayerSetupSheetProps {
  game: GameConfig;
  players: Player[];
  lang: Language;
  onAddPlayer: (name: string) => Promise<Player>;
  onClose: () => void;
  onStart: (selectedPlayers: Player[], expansionsUsed: string[]) => void;
}

export function PlayerSetupSheet({
  game,
  players,
  lang,
  onAddPlayer,
  onClose,
  onStart,
}: PlayerSetupSheetProps) {
  const defaultCount = Math.min(
    players.length,
    Math.max(game.playerRange.min, Math.min(3, game.playerRange.max)),
  );
  const [selectedIds, setSelectedIds] = useState<string[]>(() =>
    players.slice(0, defaultCount).map((p) => p.id),
  );
  const [expansionsUsed, setExpansionsUsed] = useState<string[]>([]);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [isAdding, setIsAdding] = useState(false);

  const togglePlayer = (playerId: string) => {
    setSelectedIds((prev) => {
      if (prev.includes(playerId)) {
        return prev.filter((id) => id !== playerId);
      }
      if (prev.length >= game.playerRange.max) {
        return prev;
      }
      return [...prev, playerId];
    });
  };

  const toggleExpansion = (expansionId: string) => {
    setExpansionsUsed((prev) =>
      prev.includes(expansionId)
        ? prev.filter((id) => id !== expansionId)
        : [...prev, expansionId],
    );
  };

  const handleAddPlayer = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newPlayerName.trim();
    if (!trimmed || isAdding) return;

    setIsAdding(true);
    try {
      const created = await onAddPlayer(trimmed);
      setNewPlayerName('');
      setSelectedIds((prev) =>
        prev.length < game.playerRange.max ? [...prev, created.id] : prev,
      );
    } finally {
      setIsAdding(false);
    }
  };

  const selectedPlayers = selectedIds
    .map((id) => players.find((p) => p.id === id))
    .filter((p): p is Player => Boolean(p));

  const isCountValid =
    selectedPlayers.length >= game.playerRange.min &&
    selectedPlayers.length <= game.playerRange.max;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-slate-950/50 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-t-3xl bg-white p-5 pb-7 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-12 rounded-full bg-slate-200" />

        <div className="mb-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl text-white shadow-sm"
              style={{ backgroundColor: game.accentColor ?? '#4F46E5' }}
            >
              <GameIcon name={game.icon} size={22} />
            </div>
            <div>
              <h2 className="text-lg font-extrabold text-slate-900">
                {game.title[lang]}
              </h2>
              <p className="text-xs text-slate-500">
                {lang === 'ko'
                  ? `권장 인원 ${game.playerRange.min}~${game.playerRange.max}명`
                  : `${game.playerRange.min}-${game.playerRange.max} Players`}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={lang === 'ko' ? '닫기' : 'Close'}
            className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-full bg-slate-100 text-slate-600 transition active:scale-95"
          >
            <X size={20} />
          </button>
        </div>

        {/* 플레이어 선택 */}
        <div className="mb-5">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Users size={16} className="text-indigo-600" />
              {lang === 'ko' ? '함께할 플레이어 선택' : 'Select Players'}
            </span>
            <span
              className={`text-xs font-semibold ${
                isCountValid ? 'text-emerald-600' : 'text-amber-600'
              }`}
            >
              {selectedPlayers.length} / {game.playerRange.max}
              {lang === 'ko' ? '명' : ''}
            </span>
          </div>

          <div className="mb-3 flex flex-wrap gap-2">
            {players.map((player) => {
              const selected = selectedIds.includes(player.id);
              const orderIndex = selectedIds.indexOf(player.id);
              return (
                <button
                  key={player.id}
                  type="button"
                  onClick={() => togglePlayer(player.id)}
                  className={`flex min-h-[44px] items-center gap-1.5 rounded-xl border px-3.5 text-sm font-semibold transition active:scale-95 ${
                    selected
                      ? 'border-indigo-600 bg-indigo-600 text-white shadow-xs'
                      : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  {selected ? (
                    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/20 text-xs font-bold">
                      {orderIndex + 1}
                    </span>
                  ) : (
                    <Check size={14} className="opacity-30" />
                  )}
                  <span>{player.name}</span>
                </button>
              );
            })}
          </div>

          <form onSubmit={handleAddPlayer} className="flex gap-2">
            <input
              type="text"
              value={newPlayerName}
              onChange={(e) => setNewPlayerName(e.target.value)}
              placeholder={
                lang === 'ko'
                  ? '새 플레이어 이름 추가...'
                  : 'Add new player name...'
              }
              maxLength={16}
              className="min-h-[44px] flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-none"
            />
            <button
              type="submit"
              disabled={!newPlayerName.trim() || isAdding}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center gap-1 rounded-xl bg-slate-900 px-3.5 text-sm font-semibold text-white transition active:scale-95 disabled:opacity-40"
            >
              <Plus size={16} />
              <span>{lang === 'ko' ? '추가' : 'Add'}</span>
            </button>
          </form>
        </div>

        {/* 확장팩 토글 */}
        {game.expansions && game.expansions.length > 0 && (
          <div className="mb-6">
            <div className="mb-2 flex items-center gap-1.5 text-sm font-bold text-slate-800">
              <Sparkles size={16} className="text-amber-500" />
              <span>{lang === 'ko' ? '확장팩 포함' : 'Expansions'}</span>
            </div>
            <div className="space-y-2">
              {game.expansions.map((exp) => {
                const enabled = expansionsUsed.includes(exp.id);
                return (
                  <button
                    key={exp.id}
                    type="button"
                    onClick={() => toggleExpansion(exp.id)}
                    className={`flex min-h-[48px] w-full items-center justify-between rounded-xl border px-3.5 text-left transition ${
                      enabled
                        ? 'border-indigo-300 bg-indigo-50/70'
                        : 'border-slate-200 bg-white'
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-slate-800">
                        {exp.label[lang]}
                      </span>
                      {exp.isPro && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[10px] font-bold text-amber-800">
                          PRO · FREE MVP
                        </span>
                      )}
                    </div>
                    <div
                      className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                        enabled ? 'bg-indigo-600' : 'bg-slate-200'
                      }`}
                    >
                      <div
                        className={`h-5 w-5 rounded-full bg-white shadow-xs transition-transform ${
                          enabled ? 'translate-x-5' : 'translate-x-0'
                        }`}
                      />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {!isCountValid && (
          <p className="mb-3 text-center text-xs font-medium text-amber-600">
            {lang === 'ko'
              ? `최소 ${game.playerRange.min}명 이상의 플레이어를 선택해주세요.`
              : `Please select at least ${game.playerRange.min} player(s).`}
          </p>
        )}

        <button
          type="button"
          disabled={!isCountValid}
          onClick={() => onStart(selectedPlayers, expansionsUsed)}
          className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-indigo-600 text-base font-bold text-white shadow-md shadow-indigo-600/20 transition active:scale-[0.99] disabled:bg-slate-300 disabled:shadow-none"
        >
          {lang === 'ko' ? '점수 계산 시작' : 'Start Scoring'}
        </button>
      </div>
    </div>
  );
}
