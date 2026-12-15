import { useState } from 'react';
import { Check, Layers, Plus, Trash2, Users, X } from 'lucide-react';
import type { GameConfig, Language, Player } from '../engine/types';
import { GameIcon } from './common/GameIcon';

interface PlayerSetupSheetProps {
  game: GameConfig;
  players: Player[];
  lang: Language;
  onAddPlayer: (name: string) => Promise<Player>;
  onDeletePlayer?: (playerId: string) => Promise<void>;
  onClose: () => void;
  onStart: (selectedPlayers: Player[], expansionsUsed: string[]) => void;
}

export function PlayerSetupSheet({
  game,
  players,
  lang,
  onAddPlayer,
  onDeletePlayer,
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
  const [isManagingPlayers, setIsManagingPlayers] = useState(false);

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

  const handleDeleteExisting = async (playerId: string) => {
    if (!onDeletePlayer || players.length <= 2) return;
    await onDeletePlayer(playerId);
    setSelectedIds((prev) => prev.filter((id) => id !== playerId));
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
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#180e07]/65 backdrop-blur-[2px]"
      onClick={onClose}
    >
      <div
        className="linen-sheet safe-bottom w-full max-w-md overflow-hidden rounded-t-3xl border-b-0 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* 월넛 상단 프레임 헤더 */}
        <div className="wood-walnut-surface border-b border-[#b78738]/45 px-5 pb-4 pt-3 text-[#f7eedb]">
          <div className="mx-auto mb-3 h-1 w-12 rounded-full bg-[#dfc084]/45" />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/20 text-[#fffaf0] shadow-sm"
                style={{ backgroundColor: game.accentColor ?? '#6e482b' }}
              >
                <GameIcon name={game.icon} size={22} />
              </div>
              <div>
                <h2 className="font-serif-display text-lg font-bold">
                  {game.title[lang]}
                </h2>
                <p className="text-xs text-[#dfc084]">
                  {lang === 'ko'
                    ? `권장 인원 ${game.playerRange.min}~${game.playerRange.max}명`
                    : `${game.playerRange.min}–${game.playerRange.max} Players`}
                </p>
              </div>
            </div>

            <button
              id="setup-close-btn"
              type="button"
              onClick={onClose}
              aria-label={lang === 'ko' ? '닫기' : 'Close'}
              className="flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg border border-[#c59b52]/30 bg-black/20 text-[#f7eedb] transition active:scale-95"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="p-5 pb-7">
          {/* 플레이어 선택 */}
          <div className="mb-5">
            <div className="mb-2.5 flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-sm font-extrabold text-[#24170f]">
                <Users size={15} className="text-[#8c5d23]" />
                {lang === 'ko' ? '함께할 플레이어 선택' : 'Select Players'}
              </span>
              <div className="flex items-center gap-2.5">
                {onDeletePlayer && players.length > 2 && (
                  <button
                    type="button"
                    onClick={() => setIsManagingPlayers((prev) => !prev)}
                    className="text-xs font-bold text-[#8c5d23] underline underline-offset-2"
                  >
                    {isManagingPlayers
                      ? lang === 'ko'
                        ? '완료'
                        : 'Done'
                      : lang === 'ko'
                        ? '목록 편집'
                        : 'Edit'}
                  </button>
                )}
                <span
                  className={`text-xs font-extrabold tabular-nums ${
                    isCountValid ? 'text-[#2d5c45]' : 'text-[#a93f2e]'
                  }`}
                >
                  {selectedPlayers.length} / {game.playerRange.max}
                  {lang === 'ko' ? '명' : ''}
                </span>
              </div>
            </div>

            <div className="mb-3 flex flex-wrap gap-2">
              {players.map((player) => {
                const selected = selectedIds.includes(player.id);
                const orderIndex = selectedIds.indexOf(player.id);
                return (
                  <div key={player.id} className="inline-flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => togglePlayer(player.id)}
                      className={`flex min-h-[44px] items-center gap-1.5 rounded-lg px-3.5 text-sm font-bold ${
                        selected ? 'wood-btn-primary' : 'wood-btn-secondary'
                      }`}
                    >
                      {selected ? (
                        <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#dfc084]/25 text-xs font-extrabold text-[#f5d897]">
                          {orderIndex + 1}
                        </span>
                      ) : (
                        <Check size={14} className="opacity-35" />
                      )}
                      <span>{player.name}</span>
                    </button>
                    {isManagingPlayers && players.length > 2 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteExisting(player.id)}
                        aria-label={`${player.name} ${lang === 'ko' ? '삭제' : 'delete'}`}
                        className="flex min-h-[40px] min-w-[36px] items-center justify-center rounded-lg border border-[#d6b2a8] bg-[#f7e7e3] text-[#a93f2e]"
                      >
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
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
                className="min-h-[44px] flex-1 rounded-lg border border-[#cbb695] bg-[#fdfaf2] px-3.5 text-sm text-[#24170f] placeholder:text-[#9a8268] focus:border-[#8c5d23] focus:outline-none"
              />
              <button
                type="submit"
                disabled={!newPlayerName.trim() || isAdding}
                className="wood-btn-primary flex min-h-[44px] min-w-[44px] shrink-0 items-center justify-center gap-1 whitespace-nowrap rounded-lg px-3.5 text-sm font-bold disabled:opacity-40"
              >
                <Plus size={16} />
                <span>{lang === 'ko' ? '추가' : 'Add'}</span>
              </button>
            </form>
          </div>

          {/* 확장팩 토글 */}
          {game.expansions && game.expansions.length > 0 && (
            <div className="mb-6">
              <div className="mb-2 flex items-center gap-1.5 text-sm font-extrabold text-[#24170f]">
                <Layers size={15} className="text-[#8c5d23]" />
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
                          ? 'border-[#a87424] bg-[#f0e2c3]'
                          : 'border-[#d6c4a6] bg-[#fbf7ee]'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-[#24170f]">
                          {exp.label[lang]}
                        </span>
                        {exp.isPro && (
                          <span className="rounded border border-[#b78738]/40 bg-[#ead6ad] px-1.5 py-0.5 text-[10px] font-bold text-[#6e4815]">
                            {lang === 'ko' ? '확장' : 'EXP'}
                          </span>
                        )}
                      </div>
                      <div
                        className={`flex h-6 w-11 items-center rounded-full p-0.5 transition-colors ${
                          enabled ? 'bg-[#3b2516]' : 'bg-[#d4c2a3]'
                        }`}
                      >
                        <div
                          className={`h-5 w-5 rounded-full bg-[#fbf6ea] shadow-xs transition-transform ${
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
            <p className="mb-3 text-center text-xs font-bold text-[#a93f2e]">
              {lang === 'ko'
                ? `최소 ${game.playerRange.min}명 이상의 플레이어를 선택해주세요.`
                : `Please select at least ${game.playerRange.min} player(s).`}
            </p>
          )}

          <button
            id="setup-start-scoring-btn"
            type="button"
            disabled={!isCountValid}
            onClick={() => onStart(selectedPlayers, expansionsUsed)}
            className="wood-btn-brass flex min-h-[52px] w-full items-center justify-center rounded-xl text-base font-extrabold disabled:opacity-40"
          >
            {lang === 'ko' ? '점수 계산 시작' : 'Start Scoring'}
          </button>
        </div>
      </div>
    </div>
  );
}
