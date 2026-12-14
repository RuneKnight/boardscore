export type Language = 'ko' | 'en';

export type LocalizedText = {
  ko: string;
  en: string;
};

export type CategoryType = 'counter' | 'ratio' | 'lookup' | 'formula';

export interface LookupRange {
  min: number;
  max: number;
  points: number;
}

export interface SubInputConfig {
  key: string;
  label: LocalizedText;
  min?: number;
  max?: number;
}

export interface ScoreCategory {
  id: string;
  label: LocalizedText;
  icon: string; // lucide-react 아이콘명
  color: string; // HEX 컬러
  type: CategoryType;
  requiresExpansion?: string;
  min?: number;
  max?: number;
  // type === 'ratio'
  unitPerPoint?: number;
  rounding?: 'floor' | 'round' | 'ceil';
  // type === 'lookup'
  table?: LookupRange[];
  // type === 'formula'
  subInputs?: SubInputConfig[];
  formulaId?: string;
}

export interface ExpansionConfig {
  id: string;
  label: LocalizedText;
  isPro: boolean;
}

export interface GameConfig {
  gameId: string;
  title: LocalizedText;
  subtitle?: LocalizedText;
  accentColor?: string;
  icon?: string;
  playerRange: { min: number; max: number };
  isPro: boolean;
  expansions?: ExpansionConfig[];
  categories: ScoreCategory[];
  tieBreaker?: string[]; // 동점 시 우선 비교할 category id 배열
}

export type RawInputValue = number | Record<string, number>;
export type RawInputsMap = Record<string, RawInputValue>;

export interface Player {
  id: string;
  name: string;
  createdAt: string;
}

export interface PlayerScoreInput {
  playerId: string;
  name: string;
  rawInputs: RawInputsMap;
}

export interface PlayerMatchResult {
  playerId: string;
  name: string;
  rawInputs: RawInputsMap;
  categoryScores: Record<string, number>;
  totalScore: number;
  rank: number;
  tiedWithOthers?: boolean;
  tieBreakerResolvedBy?: string;
}

export interface MatchRecord {
  matchId: string;
  gameId: string;
  expansionsUsed: string[];
  playedAt: string;
  results: PlayerMatchResult[];
}

export interface CategoryLeader {
  categoryId: string;
  label: LocalizedText;
  icon: string;
  color: string;
  score: number;
  winners: { playerId: string; name: string }[];
}
