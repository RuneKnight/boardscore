# 보드스코어 (BoardScore) — Phase 1 & Phase 2 테스트·빌드·UI 캡쳐 검증 결과

- **검증 일시**: 2026-12-14 (UTC 05:30 / KST 14:30)
- **검증 대상**: BoardScore MVP Phase 1 + Phase 2 (점수 계산 엔진, 대표 게임 3종, 테이블 미니 툴 3종, Dexie 로컬 전적·통계 원장, 월넛/오크 나무 질감 Un-slop 리디자인)
- **실행 환경**: Node.js 22 / Vite `6.4.6` / TypeScript `5.8.3` / Vitest `3.2.7` / Chromium (`480×880` 모바일 퍼스트 뷰포트)

---

## 1. 종합 요약

| 검증 항목 | 실행 방법 | 결과 | 상세 |
| --- | --- | --- | --- |
| 단위 테스트 (Phase 1 + 2) | `npx vitest run --reporter=verbose` | **통과 (25/25)** | 테스트 파일 2개 (`calculator.test.ts` 18건, `phase2.test.ts` 7건) |
| 타입 검사 & 프로덕션 빌드 | `npm run build` (`tsc -b && vite build`) | **성공 (에러 0건)** | 1,666 모듈 변환, 번들 빌드 완료 |
| 브라우저 E2E 시나리오 & UI 캡쳐 | `http://localhost:4173` 실브라우저 조작 (`480×880`) | **통과 (7/7 시나리오)** | JS 런타임 에러 0건, 7개 핵심 화면 캡쳐 및 검수 완료 |

---

## 2. Vitest 단위 테스트 상세 결과 (25/25 PASS)

### 2.1 Phase 1 점수 계산 엔진 ([`src/engine/__tests__/calculator.test.ts`](./src/engine/__tests__/calculator.test.ts) — 18건)
- **`counter`**: 음수(`-6`) 포함 범위 내 점수, `min`/`max` 클램핑, `undefined` 안전 처리 (2/2 PASS)
- **`ratio` (세븐원더스 동전 3개당 1점)**: `floor` 내림 계산(`0..9`), `round`/`ceil` 옵션 검증 (2/2 PASS)
- **`lookup` (아그리콜라 구간표)**: 밭(`0~1 → -1`, `2 → 1`, ..., `5+ → 4`) 및 곡식 구간표 + 범위 외 클램핑 (2/2 PASS)
- **`formula` (세븐원더스 과학 세트, `eval` 미사용)**: 기호 제곱 합 + 3종 세트당 +7점, 음수/누락 방어, 미등록 수식 에러 (3/3 PASS)
- **확장팩 필터링**: `expansionsUsed` 활성화 여부에 따른 카테고리 포함/제외 (1/1 PASS)
- **`tieBreaker` & 동점자 엣지케이스**: 단일/다중 타이브레이커, `ratio` 동점 시 원본 동전 수(`5` vs `4`) 비교, 완전 동점 공동 순위(`1, 1, 3`), 무타이브레이커 동점, 항목별 최고 득점자 집계 (6/6 PASS)
- **대표 게임 3종 JSON 무결성**: `7-wonders`, `wingspan`, `cascadia` 스키마 검증 및 종단 계산 (2/2 PASS)

### 2.2 Phase 2 전적 통계 & 미니 툴 엔진 ([`src/engine/__tests__/phase2.test.ts`](./src/engine/__tests__/phase2.test.ts) — 7건)
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `computes player win rates, co-wins, averages, and game summaries` | 플레이어별 승률(공동 우승 포함), 평균 점수, 최고점, 게임별 플레이 횟수/평균 우승 점수 집계 |
| PASS | `filters statistics by specific gameId` | 특정 게임(`cascadia`) 기준 전적·승률 필터링 검증 |
| PASS | `groups matches by descending calendar date` | 최신순 날짜별 매치 그룹핑 검증 |
| PASS | `formats durations across seconds, minutes, and hours` | `00:00`, `00:59`, `01:00`, `1:01:05` 시·분·초 포맷팅 검증 |
| PASS | `ticks countdown and elapsed timer states without dropping below zero` | 카운트다운 0 하한 클램핑 및 누적 시간 증가 검증 |
| PASS | `advances turn index cyclically and ranks universal scoreboard ties` | 순환 턴 전환 및 범용 점수판 공동 순위(`1, 1, 3, 4`) 검증 |
| PASS | `picks valid random winner index within bounds` | 선 플레이어 랜덤 지목 인덱스 경계 검증 |

---

## 3. 브라우저 실동작 E2E 검증 및 화면 캡쳐 (7/7 PASS)

### 3.1 홈 화면 — 나무 질감 & Un-slop 리디자인
- 다크 월넛 상단/하단 프레임, 허니 오크 원목 테이블톱 캔버스, 오크 조각 타일 도구함(선 정하기·턴 타이머·범용 점수판), 단일 리넨 원장 게임 목록 정상 렌더링 확인.

![홈 화면](./docs/screenshots/01-home.png)

### 3.2 선 플레이어 정하기 (`FirstPlayerTool`)
- 클릭 시뮬레이션 모드(4인)에서 `[2초 선 플레이어 추첨 시작]` 실행 후 2초 카운트다운을 거쳐 `P4`가 황금 링 및 왕관 배지로 확정됨을 확인.

![선 플레이어 정하기](./docs/screenshots/02-first-player.png)

### 3.3 턴 타이머 (`TurnTimerTool`)
- 60초 턴 제한 모드로 시작 후 중앙 원목 패드를 탭해 `플레이어 1` → `플레이어 2`로 즉시 턴 전환되고 하단 누적 시간 원장(`00:01`)이 기록됨을 확인.

![턴 타이머](./docs/screenshots/03-turn-timer.png)

### 3.4 범용 점수판 (`UniversalScoreboardTool`)
- `플레이어 1`(+10×2 = `20점`), `플레이어 2`(+5 = `5점`) 반영 후 `[순위순 정렬 중]` 토글로 공동 3위 포함 순위 표시 정상 동작 확인. *(검수 중 발견된 하단 `+ 추가` 버튼 줄바꿈도 `whitespace-nowrap`으로 즉시 보완)*

![범용 점수판](./docs/screenshots/04-universal-scoreboard.png)

### 3.5 세븐원더스 점수 입력 (`ScoreEntryPage`)
- `군사 충돌` +10점, `보유 동전` 6개 → +2점(`ratio` 3개당 1점) 실시간 계산되어 하단 고정 바 총점 `12점`과 상단 탭 배지에 즉시 반영됨을 확인.

![세븐원더스 점수 입력](./docs/screenshots/05-score-entry.png)

### 3.6 최종 결과 요약 (`ResultPage`)
- 우승자(`플레이어 1`, `12점`) 월넛 명패, 전체 순위표(`12점 / 5점 / 0점`), 항목별 최고 득점 스탬프, 상세 점수표, `Unofficial Companion App` 워터마크 정상 표시 확인.

![최종 결과 요약](./docs/screenshots/06-final-results.png)

### 3.7 전적 및 통계 원장 (`HistoryPage` — Dexie IndexedDB 연동)
- 결과 화면에서 `[전적 저장 후 기록 보기]` 클릭 시 IndexedDB에 저장되고 총 플레이 `1`, 참여 인원 `3`, 플레이어별 승률 바(`100% / 0% / 0%`), 게임별 요약, 날짜별 기록 리스트가 즉시 렌더링됨을 확인.

![전적 및 통계 원장](./docs/screenshots/07-history-ledger.png)
