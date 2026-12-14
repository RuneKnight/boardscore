# 보드스코어 (BoardScore) — MVP 설계 명세서

## 1. 프로젝트 개요
- **컨셉**: 보드게임 테이블 위에서 3초 만에 켜서 선 정하기, 턴 타이머, 인기 게임별 점수 계산, 결과 공유까지 끝내는 초경량 올인원 모바일 웹(PWA) / 앱
- **핵심 원칙**:
  1. **무로그인·오프라인 우선(Offline-First)**: 로그인 장벽 없이 즉시 사용하며 모든 데이터는 로컬(IndexedDB)에 저장
  2. **데이터 주도(Data-Driven) 엔진**: 게임별 화면을 하드코딩하지 않고 JSON 스키마로 점수 계산기를 자동 렌더링
  3. **저작권 안전 설계**: 공식 박스 아트·로고·전용 일러스트를 사용하지 않고 범용 플랫 아이콘(`lucide-react`)만 사용 ("Unofficial Companion App" 명시)
  4. **다국어 확장성**: 모든 텍스트와 게임 메타데이터는 `ko` / `en` 이중 언어 구조로 설계

## 2. 기술 스택 및 폴더 구조
- **Frontend**: React + Vite + TypeScript + Tailwind CSS (Mobile-First, 데스크톱에서는 `max-w-md` 중앙 정렬)
- **Icons**: `lucide-react`
- **Local DB**: `dexie` (IndexedDB 래퍼)
- **Result Image Export**: `html-to-image`
- **Testing**: `vitest` (점수 계산 엔진 및 수식 단위 테스트)
- **향후 패키징**: Capacitor (iOS/Android) + RevenueCat (Pro 인앱결제)

```text
src/
├── data/
│   └── games/              # 게임별 JSON 설정 파일 (7-wonders.json, wingspan.json 등)
├── engine/
│   ├── types.ts            # GameConfig, ScoreCategory, MatchRecord 타입 정의
│   ├── formulas.ts         # 사전 검증된 복합 수식 레지스트리 (eval 사용 금지)
│   └── calculator.ts       # 점수 계산·합계·순위·동점 처리 순수 함수
├── db/
│   └── index.ts            # Dexie DB 스키마 (players, matches)
├── components/
│   ├── calculator/         # JSON 타입별 입력 UI (Counter, Ratio, Lookup, Formula)
│   ├── tools/              # 선 정하기, 턴 타이머, 범용 점수판
│   └── share/              # 결과 요약 및 PNG 공유 카드
└── pages/
    ├── HomePage.tsx
    ├── ScoreEntryPage.tsx
    ├── ResultPage.tsx
    └── HistoryPage.tsx
```

## 3. 정보 구조(IA) 및 화면 명세

### 3.1 홈 화면 (`HomePage`)
- **상단 빠른 툴 바**: `[선 정하기]`, `[턴 타이머]`, `[범용 점수판]`
- **최근 플레이 / 즐겨찾기**: 가로 스크롤 카드
- **지원 게임 목록**: 게임명 검색, 인원수 필터, Pro 뱃지 표시

### 3.2 플레이어 세팅 바텀시트
- 최근 함께 플레이한 플레이어 원탭 선택 및 신규 플레이어 즉시 추가
- 해당 게임에 확장팩이 있을 경우 토글 스위치 표시 (예: 세븐원더스 리더스/시티즈)
- `[점수 계산 시작]` 클릭 시 계산 화면 이동

### 3.3 점수 입력 화면 (`ScoreEntryPage`)
- 상단: 플레이어 전환 탭 + 전체 플레이어 한눈에 비교(그리드 뷰) 토글
- 중앙: 게임 JSON의 `categories` 순서대로 입력 카드 렌더링 (터치 영역 최소 `44px` 확보)
- 하단 고정 바: 현재 플레이어 실시간 총점 + `[최종 결과 보기]`

### 3.4 결과 요약 & 공유 화면 (`ResultPage`)
- 동점자 처리(`tieBreaker`)가 반영된 최종 순위표
- 항목별 최고 득점자 뱃지 (예: 군사 1위, 과학 1위)
- `[결과 이미지 저장/공유]`: `html-to-image`로 PNG 생성 (하단 워터마크 포함)
- `[전적 저장 후 홈으로]`: IndexedDB에 `MatchRecord` 저장

### 3.5 전적 및 통계 화면 (`HistoryPage`)
- 날짜별 플레이 기록 리스트 및 게임별·플레이어별 승률 요약

### 3.6 테이블 미니 툴 3종
- **선 플레이어 정하기**: 화면 멀티터치(2~8손가락) 2초 홀드 시 1명 랜덤 지목 (데스크톱 테스트용 클릭/시뮬레이션 모드 포함)
- **턴 타이머**: 플레이어별 턴 제한 시간 또는 누적 시간 측정, 화면 탭으로 다음 턴 전환
- **범용 점수판**: 미지원 게임을 위한 2~8인 자유 +/- 점수판 (+1, +5, +10, -1 빠른 버튼)

## 4. 데이터 주도 점수 계산 엔진 스키마

### 4.1 TypeScript 핵심 타입 (`src/engine/types.ts`)
```ts
export type LocalizedText = { ko: string; en: string };

export type CategoryType = 'counter' | 'ratio' | 'lookup' | 'formula';

export interface LookupRange {
  min: number;
  max: number;
  points: number;
}

export interface ScoreCategory {
  id: string;
  label: LocalizedText;
  icon: string;           // lucide-react 아이콘명
  color: string;          // HEX 컬러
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
  subInputs?: { key: string; label: LocalizedText; min?: number; max?: number }[];
  formulaId?: string;
}

export interface GameConfig {
  gameId: string;
  title: LocalizedText;
  playerRange: { min: number; max: number };
  isPro: boolean;
  expansions?: { id: string; label: LocalizedText; isPro: boolean }[];
  categories: ScoreCategory[];
  tieBreaker?: string[];  // 동점 시 우선 비교할 category id 배열
}
```

### 4.2 게임 JSON 예시 (세븐원더스)
```json
{
  "gameId": "7-wonders",
  "title": { "ko": "세븐원더스", "en": "7 Wonders" },
  "playerRange": { "min": 3, "max": 7 },
  "isPro": false,
  "expansions": [
    { "id": "leaders", "label": { "ko": "리더스", "en": "Leaders" }, "isPro": true }
  ],
  "categories": [
    { "id": "military", "label": { "ko": "군사 충돌", "en": "Military" }, "icon": "Shield", "color": "#D9534F", "type": "counter", "min": -6, "max": 18 },
    { "id": "treasury", "label": { "ko": "보유 동전", "en": "Treasury" }, "icon": "Coins", "color": "#F0AD4E", "type": "ratio", "unitPerPoint": 3, "rounding": "floor", "min": 0 },
    { "id": "wonder", "label": { "ko": "불가사의", "en": "Wonder" }, "icon": "Landmark", "color": "#C0A062", "type": "counter", "min": 0 },
    { "id": "civilian", "label": { "ko": "시민 건물", "en": "Civilian" }, "icon": "Building2", "color": "#337AB7", "type": "counter", "min": 0 },
    { "id": "commercial", "label": { "ko": "상업 건물", "en": "Commercial" }, "icon": "Store", "color": "#F5A623", "type": "counter", "min": 0 },
    { "id": "guilds", "label": { "ko": "길드", "en": "Guilds" }, "icon": "Users", "color": "#8E44AD", "type": "counter", "min": 0 },
    {
      "id": "science",
      "label": { "ko": "과학", "en": "Science" },
      "icon": "FlaskConical",
      "color": "#5CB85C",
      "type": "formula",
      "subInputs": [
        { "key": "compass", "label": { "ko": "나침반", "en": "Compass" }, "min": 0 },
        { "key": "gear", "label": { "ko": "톱니", "en": "Gear" }, "min": 0 },
        { "key": "tablet", "label": { "ko": "석판", "en": "Tablet" }, "min": 0 }
      ],
      "formulaId": "7w_science_set"
    },
    { "id": "leaders_score", "label": { "ko": "지도자", "en": "Leaders" }, "icon": "Crown", "color": "#6C5CE7", "type": "counter", "requiresExpansion": "leaders" }
  ],
  "tieBreaker": ["treasury"]
}
```

### 4.3 로컬 DB 모델 (`MatchRecord`)
```ts
export interface Player {
  id: string;
  name: string;
  createdAt: string;
}

export interface PlayerMatchResult {
  playerId: string;
  name: string;
  rawInputs: Record<string, number | Record<string, number>>;
  categoryScores: Record<string, number>;
  totalScore: number;
  rank: number;
}

export interface MatchRecord {
  matchId: string;
  gameId: string;
  expansionsUsed: string[];
  playedAt: string;
  results: PlayerMatchResult[];
}
```

## 5. MVP 1차 탑재 게임 15종
- **무료 기본 5종 (`isPro: false`)**: 세븐원더스, 윙스팬, 캐스캐디아, 스플렌더, 아줄
- **Pro 플래그 10종 (`isPro: true`, MVP 테스트 기간에는 잠금 해제 토글 제공)**: 아그리콜라, 테라포밍 마스, 세븐원더스 듀얼, 티켓 투 라이드, 카탄, 카르카손, 아크 노바, 에버델, 킹도미노, 패치워크

## 6. 단계별 구현 로드맵
- **Phase 1**: 프로젝트 초기화 + 점수 계산 엔진(`calculator.ts`, `formulas.ts`) + Vitest 단위 테스트 + 대표 게임 3종(세븐원더스, 윙스팬, 캐스캐디아) JSON 및 UI
- **Phase 2**: 테이블 미니 툴 3종(선 정하기, 턴 타이머, 범용 점수판) + Dexie 로컬 전적 저장/조회
- **Phase 3**: 결과 요약 & `html-to-image` PNG 공유 카드 + 나머지 12종 게임 JSON 추가 및 검산
- **Phase 4**: PWA 매니페스트/오프라인 캐싱 적용 + i18n(한국어/영어) 토글 + Capacitor/RevenueCat 연동 준비