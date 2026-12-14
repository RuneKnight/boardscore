import { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  History,
  LayoutList,
  Share2,
  Square,
} from 'lucide-react';
import {
  calculateMatchResults,
  getActiveCategories,
  getCategoryLeaders,
} from '../engine/calculator';
import type {
  GameConfig,
  Language,
  MatchRecord,
  Player,
  RawInputsMap,
} from '../engine/types';
import {
  exportShareCardPng,
  ShareCard,
  type ShareCardFormat,
} from '../components/share/ShareCard';

interface ResultPageProps {
  game: GameConfig;
  players: Player[];
  expansionsUsed: string[];
  rawInputsByPlayer: Record<string, RawInputsMap>;
  lang: Language;
  onEditScores: () => void;
  onSaveMatch: (record: MatchRecord) => Promise<void>;
}

export function ResultPage({
  game,
  players,
  expansionsUsed,
  rawInputsByPlayer,
  lang,
  onEditScores,
  onSaveMatch,
}: ResultPageProps) {
  const shareCardRef = useRef<HTMLDivElement>(null);
  const [cardFormat, setCardFormat] = useState<ShareCardFormat>('vertical');
  const [isExporting, setIsExporting] = useState(false);
  const [exportStatus, setExportStatus] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  const activeCategories = useMemo(
    () => getActiveCategories(game, expansionsUsed),
    [game, expansionsUsed],
  );

  const results = useMemo(
    () =>
      calculateMatchResults(
        game,
        players.map((p) => ({
          playerId: p.id,
          name: p.name,
          rawInputs: rawInputsByPlayer[p.id] ?? {},
        })),
        expansionsUsed,
      ),
    [game, players, rawInputsByPlayer, expansionsUsed],
  );

  const leaders = useMemo(
    () => getCategoryLeaders(game, results, expansionsUsed),
    [game, results, expansionsUsed],
  );

  const playedAt = useMemo(() => new Date().toISOString(), []);

  const handleExport = async (preferWebShare: boolean) => {
    if (!shareCardRef.current || isExporting) return;
    setIsExporting(true);
    setExportStatus(null);
    try {
      const outcome = await exportShareCardPng(
        shareCardRef.current,
        `boardscore-${game.gameId}-${cardFormat}-${Date.now()}.png`,
        {
          shareTitle: `${game.title[lang]} — BoardScore`,
          preferWebShare,
        },
      );
      setExportStatus(
        outcome === 'shared'
          ? lang === 'ko'
            ? '결과 카드를 공유했습니다.'
            : 'Result card shared.'
          : lang === 'ko'
            ? '결과 이미지(PNG)가 저장되었습니다.'
            : 'Result image (PNG) downloaded.',
      );
    } catch {
      setExportStatus(
        lang === 'ko'
          ? '이미지 생성 중 오류가 발생했습니다.'
          : 'Failed to export image.',
      );
    } finally {
      setIsExporting(false);
    }
  };

  const handleSave = async () => {
    if (isSaving) return;
    setIsSaving(true);
    try {
      const record: MatchRecord = {
        matchId:
          typeof crypto !== 'undefined' && 'randomUUID' in crypto
            ? crypto.randomUUID()
            : `match-${Date.now()}`,
        gameId: game.gameId,
        expansionsUsed,
        playedAt,
        results,
      };
      await onSaveMatch(record);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="flex min-h-dvh flex-col wood-oak-canvas pb-8">
      {/* 상단 월넛 바 */}
      <header className="wood-walnut-surface sticky top-0 z-20 flex items-center justify-between border-b border-[#b78738]/45 px-3 py-2.5 text-[#f7eedb]">
        <button
          id="result-edit-btn"
          type="button"
          onClick={onEditScores}
          className="flex min-h-[44px] items-center gap-1 rounded-lg border border-[#c59b52]/30 bg-black/20 px-2.5 text-sm font-bold text-[#f7eedb] transition active:scale-95"
        >
          <ArrowLeft size={18} />
          <span>{lang === 'ko' ? '점수 수정' : 'Edit'}</span>
        </button>

        <h1 className="font-serif-display text-base font-bold">
          {lang === 'ko' ? '최종 결과' : 'Final Results'}
        </h1>

        <div className="w-[76px]" />
      </header>

      <main className="flex-1 space-y-4 px-4 pt-4">
        {/* 공유 카드 포맷 스위처 (세로 원장형 / 1:1 정사각형) */}
        <div className="wood-recessed grid grid-cols-2 gap-1.5 rounded-xl p-1.5">
          <button
            id="share-format-vertical"
            type="button"
            onClick={() => setCardFormat('vertical')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              cardFormat === 'vertical'
                ? 'wood-btn-primary text-[#f9f1e1]'
                : 'text-[#4e3826]'
            }`}
          >
            <LayoutList size={15} />
            <span>{lang === 'ko' ? '클래식 원장형' : 'Classic Ledger'}</span>
          </button>
          <button
            id="share-format-square"
            type="button"
            onClick={() => setCardFormat('square')}
            className={`flex min-h-[44px] items-center justify-center gap-1.5 rounded-lg text-xs font-bold transition ${
              cardFormat === 'square'
                ? 'wood-btn-primary text-[#f9f1e1]'
                : 'text-[#4e3826]'
            }`}
          >
            <Square size={15} />
            <span>{lang === 'ko' ? '정사각형 1:1' : 'Square 1:1'}</span>
          </button>
        </div>

        {/* 공유 가능한 원목 & 리넨 결과 카드 */}
        <ShareCard
          cardRef={shareCardRef}
          game={game}
          results={results}
          leaders={leaders}
          expansionsUsed={expansionsUsed}
          playedAt={playedAt}
          lang={lang}
          format={cardFormat}
        />

        {/* 상세 점수표 */}
        <section className="linen-sheet overflow-hidden rounded-2xl">
          <div className="border-b border-[#d8c7ab] bg-[#efe4ce]/65 px-4 py-3">
            <h3 className="text-sm font-extrabold text-[#24170f]">
              {lang === 'ko' ? '항목별 상세 점수표' : 'Detailed Breakdown'}
            </h3>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#dfd0b6] bg-[#f2e8d4]">
                  <th className="px-3 py-2.5 font-bold text-[#67503d]">
                    {lang === 'ko' ? '항목' : 'Category'}
                  </th>
                  {results.map((player) => (
                    <th
                      key={player.playerId}
                      className="px-2.5 py-2.5 text-center font-extrabold text-[#24170f]"
                    >
                      {player.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e3d5bd]">
                {activeCategories.map((category) => (
                  <tr key={category.id}>
                    <td className="px-3 py-2 font-semibold text-[#4e3826]">
                      {category.label[lang]}
                    </td>
                    {results.map((player) => {
                      const score = player.categoryScores[category.id] ?? 0;
                      return (
                        <td
                          key={player.playerId}
                          className={`px-2.5 py-2 text-center font-bold tabular-nums ${
                            score < 0 ? 'text-[#a93f2e]' : 'text-[#24170f]'
                          }`}
                        >
                          {score}
                        </td>
                      );
                    })}
                  </tr>
                ))}
                <tr className="bg-[#ecdec3] font-black">
                  <td className="px-3 py-2.5 text-[#24170f]">
                    {lang === 'ko' ? '합계' : 'Total'}
                  </td>
                  {results.map((player) => (
                    <td
                      key={player.playerId}
                      className="font-serif-display px-2.5 py-2.5 text-center text-sm tabular-nums text-[#7d4f16]"
                    >
                      {player.totalScore}
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </div>
        </section>

        {exportStatus && (
          <div className="flex items-center justify-center gap-1.5 rounded-xl border border-[#aac4ae] bg-[#e6efe4] px-3.5 py-2.5 text-xs font-bold text-[#224634]">
            <CheckCircle2 size={15} />
            <span>{exportStatus}</span>
          </div>
        )}

        {/* 하단 액션 버튼 */}
        <div className="space-y-2.5 pt-1">
          <div className="grid grid-cols-2 gap-2">
            <button
              id="result-export-png-btn"
              type="button"
              disabled={isExporting}
              onClick={() => handleExport(false)}
              className="wood-btn-secondary flex min-h-[50px] items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold disabled:opacity-50"
            >
              <Download size={17} className="text-[#8c5d23]" />
              <span>{lang === 'ko' ? 'PNG 저장' : 'Save PNG'}</span>
            </button>

            <button
              id="result-share-btn"
              type="button"
              disabled={isExporting}
              onClick={() => handleExport(true)}
              className="wood-btn-primary flex min-h-[50px] items-center justify-center gap-1.5 rounded-xl px-3 text-sm font-bold disabled:opacity-50"
            >
              <Share2 size={17} className="text-[#dfc084]" />
              <span>{lang === 'ko' ? '결과 공유' : 'Share Card'}</span>
            </button>
          </div>

          <button
            id="result-save-match-btn"
            type="button"
            disabled={isSaving}
            onClick={handleSave}
            className="wood-btn-brass flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl text-base font-extrabold disabled:opacity-50"
          >
            <History size={18} />
            <span>
              {isSaving
                ? lang === 'ko'
                  ? '저장 중...'
                  : 'Saving...'
                : lang === 'ko'
                  ? '전적 저장 후 기록 보기'
                  : 'Save Match & View Ledger'}
            </span>
          </button>
        </div>
      </main>
    </div>
  );
}
