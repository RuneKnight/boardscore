# 보드스코어 (BoardScore) — Phase 1 ~ 3 통합 테스트·빌드·UI 캡쳐 검증 결과

- **최종 검증 일시**: 2026-12-14 (UTC 05:55 / KST 14:55)
- **검증 대상**: BoardScore MVP Phase 1 + Phase 2 + Phase 3
  - Phase 1: 데이터 주도 점수 계산 엔진(`eval` 미사용) + 대표 3종 게임
  - Phase 2: 테이블 미니 툴 3종 + Dexie 로컬 전적/통계 원장 + 월넛/오크 나무 질감 Un-slop 리디자인
  - Phase 3: 전체 15종 보드게임 카탈로그(무료 5종 + Pro 10종), 전용 수식/구간표 검산, MVP Pro 잠금 해제 토글, 1:1/세로 PNG 공유 카드(`ShareCard`) 및 과거 전적 재공유
- **실행 환경**: Node.js 22 / Vite `6.4.6` / TypeScript `5.8.3` / Vitest `3.2.7` / Chromium (`480×880` 모바일 퍼스트 뷰포트)

---

## 1. 종합 요약

| 검증 항목 | 실행 방법 | 결과 | 상세 |
| --- | --- | --- | --- |
| 단위 테스트 (Phase 1 + 2 + 3) | `npx vitest run --reporter=verbose` | **통과 (32/32)** | 테스트 파일 3개 (`calculator.test.ts` 18건, `games-catalog.test.ts` 7건, `phase2.test.ts` 7건) |
| 타입 검사 & 프로덕션 빌드 | `npm run build` (`tsc -b && vite build`) | **성공 (에러 0건)** | 1,680 모듈 변환, 번들 빌드 완료 (5.12s) |
| 브라우저 E2E 시나리오 & UI 캡쳐 | 실브라우저 조작 (`480×880`, Phase 2+3 총 12개 화면) | **통과 (12/12 화면)** | **콘솔 에러 0건**, JS 런타임 에러 0건, 12장 시각 검수 완료 |

---

## 2. Vitest 단위 테스트 상세 결과 (32/32 PASS)

### 2.1 핵심 점수 계산 엔진 ([`src/engine/__tests__/calculator.test.ts`](./src/engine/__tests__/calculator.test.ts) — 18건)
- **`counter`**: 음수(`-6`) 포함 범위 내 점수, `min`/`max` 클램핑, `undefined` 안전 처리 (2/2 PASS)
- **`ratio` (세븐원더스 보유 동전 3:1)**: `floor`/`round`/`ceil` 검증 (2/2 PASS)
- **`lookup` (아그리콜라 구간표)**: 밭·곡식 구간표 및 범위 외 클램핑 (2/2 PASS)
- **`formula` (세븐원더스 과학 세트, `eval` 미사용)**: 제곱 합 + 세트 보너스, 음수 방어, 미등록 수식 에러 (3/3 PASS)
- **확장팩 필터링**: `expansionsUsed` 활성화 여부에 따른 카테고리 포함/제외 (1/1 PASS)
- **`tieBreaker` & 동점자 엣지케이스**: 단일/다중 타이브레이커, `ratio` 동점 시 원본 동전 수 비교, 공동 순위(`1, 1, 3`), 무타이브레이커, 항목별 최고 득점자 (6/6 PASS)
- **번들 JSON 기본 무결성 & 윙스팬/캐스캐디아 종단 계산** (2/2 PASS)

### 2.2 Phase 3 전체 15종 카탈로그 & 공식 룰 검산 ([`src/engine/__tests__/games-catalog.test.ts`](./src/engine/__tests__/games-catalog.test.ts) — 7건)
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `ships exact 5 free games and 10 Pro games per PRD` | PRD 5장 기준 무료 5종 + Pro 10종 정확한 탑재 검증 |
| PASS | `validates bilingual labels, formulas, lookup tables, and initial inputs for all 15 games` | 15종 전체 `ko`/`en` 누락 없음, 중복 ID 없음, 수식/구간표/초기값 무결성 검증 |
| PASS | `verifies Agricola 7 lookup brackets + farmstead scoring accurately` | 아그리콜라 7개 구간표(밭·목장·곡식·채소·양·멧돼지·소) 빈 농장(-12점) 및 풍요 농장(50점) 검산 |
| PASS | `verifies Ark Nova official Appeal vs Conservation track conversion` | 아크 노바 공식 매력도-보존 목표치 환산 `(100,0)=0`, `(80,10)=0`, `(75,15)=+10`, `(70,20)=+20`, `(60,8)=-24` 검산 |
| PASS | `verifies Azul bonus set formula and floor penalty` | 아줄 종료 보너스(가로×2, 세로×7, 동일색5개×10) + 바닥선 감점 검산 |
| PASS | `verifies Catan settlements(×1)/cities(×2) and Patchwork empty space(-2) penalty` | 카탄 마을/도시 수식 및 패치워크 빈 칸 `-2` 감점 + 보유 단추 타이브레이커 검산 |
| PASS | `verifies 7 Wonders Duel civilian tie-breaker and 3:1 coin ratio` | 세븐원더스 듀얼 보유 동전 3:1 및 시민 건물(파랑) 타이브레이커 검산 |

### 2.3 Phase 2 전적 통계 & 테이블 미니 툴 ([`src/engine/__tests__/phase2.test.ts`](./src/engine/__tests__/phase2.test.ts) — 7건)
- 플레이어별 승률(공동 우승 포함)·평균/최고점 집계, 게임별 필터링, 날짜별 내림차순 그룹핑 (3/3 PASS)
- 타이머 포맷팅, 카운트다운/누적 틱, 순환 턴 전환, 범용 점수판 공동 순위, 선 플레이어 랜덤 인덱스 경계 (4/4 PASS)

---

## 3. Phase 3 브라우저 E2E 검증 및 화면 캡쳐 (5/5 PASS · 콘솔 에러 0건)

### 3.1 15종 게임 카탈로그 & MVP Pro 잠금 해제 바
- 무료 5종 + Pro 10종(총 15종) 목록, `전체 15 / 무료 5 / Pro 10` 필터, `MVP 테스트: Pro 10종 무료 체험하기` 토글 및 잠금 배지 정상 표시 확인.

![15종 게임 카탈로그 & Pro 잠금](./docs/screenshots/08-home-15games-pro.png)

### 3.2 아그리콜라 `lookup` 구간표 입력 UI
- 잠긴 Pro 게임 클릭 → `ProUnlockModal` 잠금 해제 → 아그리콜라 진입 후 밭(`5+ → +4`), 목장(`3 → +3`), 곡식(`4-5 → +2`) 구간 칩 원탭 선택 및 실시간 총점 계산 검증.

![아그리콜라 구간표 입력](./docs/screenshots/09-agricola-lookup.png)

### 3.3 아크 노바 공식 트랙 환산 `formula` UI
- `최종 매력도 75`, `최종 보존 점수 15` 입력 시 공식 환산 수식(`매력도 75 − 목표 기준 65 (보존 15) = +10점`)이 실시간으로 분해 표시됨을 확인.

![아크 노바 공식 환산](./docs/screenshots/10-ark-nova-formula.png)

### 3.4 정사각형 1:1 소셜 공유 카드 (`ShareCard`)
- 결과 화면에서 `정사각형 1:1` 탭 전환 시 월넛 명패 스타일의 1:1 공유 카드(`414×414`), `PNG 저장` 및 `결과 공유` 버튼 정상 렌더링 확인.

![정사각형 1:1 결과 공유 카드](./docs/screenshots/11-result-square-share.png)

### 3.5 전적 원장 과거 기록 재공유 모달 (`HistoryPage`)
- IndexedDB에 저장된 `아크 노바` 전적 카드를 탭하면 `저장된 결과 공유 카드` 바텀시트가 열려 클래식 원장형 / 정사각형 1:1 전환 및 PNG 재저장이 가능함을 확인.

![과거 전적 재공유 모달](./docs/screenshots/12-history-reshare-modal.png)

---

## 4. Phase 2 브라우저 E2E 검증 캡쳐 아카이브 (7/7 PASS)

- [홈 화면 — 월넛/오크 테이블톱 & 도구함](./docs/screenshots/01-home.png)
- [선 플레이어 정하기 — 2초 추첨 완료](./docs/screenshots/02-first-player.png)
- [턴 타이머 — 원탭 턴 전환 & 누적 원장](./docs/screenshots/03-turn-timer.png)
- [범용 점수판 — 2~8인 자유 +/- & 순위 정렬](./docs/screenshots/04-universal-scoreboard.png)
- [세븐원더스 점수 입력](./docs/screenshots/05-score-entry.png)
- [최종 결과 요약](./docs/screenshots/06-final-results.png)
- [전적 및 통계 원장](./docs/screenshots/07-history-ledger.png)
