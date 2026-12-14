# 보드스코어 (BoardScore) — Phase 1 테스트 및 빌드 검증 결과

- **검증 일시**: 2026-12-14 (UTC 05:08 / KST 14:08)
- **검증 대상**: BoardScore MVP Phase 1 (점수 계산 엔진, 대표 게임 3종 JSON, 모바일 퍼스트 UI)
- **실행 환경**: Node.js 22 / Vite `6.4.6` / TypeScript `5.8.3` / Vitest `3.2.7`

---

## 1. 요약

| 검증 항목 | 실행 명령어 | 결과 | 상세 |
| --- | --- | --- | --- |
| 단위 테스트 | `npx vitest run --reporter=verbose` | **통과 (18/18)** | 테스트 파일 1개, 총 18개 케이스 성공 (실행 16ms, 전체 934ms) |
| 타입 검사 & 프로덕션 빌드 | `npm run build` (`tsc -b && vite build`) | **성공 (에러 0건)** | 1,660 모듈 변환, 번들 빌드 완료 (9.02s) |

---

## 2. Vitest 단위 테스트 상세 결과

테스트 파일: [`src/engine/__tests__/calculator.test.ts`](./src/engine/__tests__/calculator.test.ts)

### 2.1 `counter` 카테고리
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `returns exact integer score including negative numbers within bounds` | 음수(`-6`) 포함 범위 내 정수 점수 정확 반환 |
| PASS | `clamps values outside min/max bounds and handles undefined safely` | `min`/`max` 경계 초과 값 클램핑 및 `undefined` 안전 처리 |

### 2.2 `ratio` 카테고리 (세븐원더스 보유 동전 3개당 1점)
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `floors 3 coins per 1 point accurately` | `0, 2 → 0점`, `3, 5 → 1점`, `6, 8 → 2점`, `9 → 3점`, 음수 입력 방어 |
| PASS | `supports round and ceil rounding modes` | `round`, `ceil` 반올림/올림 옵션 동작 검증 |

### 2.3 `lookup` 카테고리 (아그리콜라 구간표)
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `maps counts across Agricola field brackets accurately` | 아그리콜라 밭 구간표(`0~1 → -1`, `2 → 1`, `3 → 2`, `4 → 3`, `5+ → 4`) 검증 |
| PASS | `maps Agricola grain ranges and clamps out-of-range inputs` | 아그리콜라 곡식 구간표(`0 → -1`, `1~3 → 1`, `4~5 → 2`, `6~7 → 3`, `8+ → 4`) 및 범위 외 클램핑 검증 |

### 2.4 `formula` 카테고리 (세븐원더스 과학 세트, `eval` 미사용)
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `computes identical symbol squares + 7 points per complete set` | `(0,0,0)=0`, `(2,0,0)=4`, `(1,1,1)=10`, `(2,2,2)=26`, `(3,1,1)=18`, `(4,2,1)=28` 정확 계산 |
| PASS | `sanitizes negative and missing values in science breakdown` | 음수·누락 입력 안전 보정 및 기호 제곱/세트 보너스 분해 검증 |
| PASS | `throws on unknown formulaId instead of using eval` | 미등록 `formulaId` 실행 시 명시적 오류 발생(`eval` 미사용) |

### 2.5 확장팩 필터링
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `excludes expansion categories unless enabled` | `expansionsUsed` 활성화 여부에 따른 `leaders_score` 카테고리 포함/제외 및 총점 반영 검증 |

### 2.6 `tieBreaker` 및 동점자 순위 처리 엣지케이스
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `breaks ties using tieBreaker category score` | 총점 동점 시 `tieBreaker` 항목(`treasury`) 점수로 순위 결정 |
| PASS | `breaks ties on raw input when ratio category score is equal (5 coins vs 4 coins)` | `ratio` 환산 점수가 동일(1점)할 때 원본 보유 동전 수(`5` vs `4`)로 타이브레이크 처리 |
| PASS | `supports chained multi-level tieBreakers` | 다중 `tieBreaker` 배열(`['a', 'b']`) 순차 비교 검증 |
| PASS | `assigns shared competition rank (1, 1, 3) on complete tie` | 총점·타이브레이커까지 완전 동점 시 공동 순위(`1, 1, 3`) 부여 |
| PASS | `handles ties cleanly when game defines no tieBreaker` | `tieBreaker`가 없는 게임에서 총점 동점 시 공동 순위 부여 |
| PASS | `computes category leaders excluding zero-only categories` | 0점 초과 항목 기준 최고 득점자(공동 1위 포함) 집계 검증 |

### 2.7 대표 게임 3종 JSON 무결성 검증
| 상태 | 테스트 케이스 | 검증 내용 |
| :---: | --- | --- |
| PASS | `validates all bundled games have valid categories, formulas, and tieBreakers` | `7-wonders`, `wingspan`, `cascadia` JSON의 중복 ID 없음, 수식 레지스트리 등록 여부, `tieBreaker` 유효성 검증 |
| PASS | `calculates Wingspan and Cascadia end-to-end scores with tie-breakers` | 윙스팬(오세아니아 확장 + `food_on_cards` 타이브레이커), 캐스캐디아(`nature_tokens` 타이브레이커) 종단 점수 계산 검증 |

---

## 3. 프로덕션 빌드 산출물 (`npm run build`)

```text
dist/index.html                   0.60 kB │ gzip:   0.40 kB
dist/assets/index-8YM7SHIa.css   34.10 kB │ gzip:   6.62 kB
dist/assets/index-GDGfuo06.js   415.51 kB │ gzip: 128.71 kB
✓ built in 9.02s
```

- TypeScript 엄격 모드(`strict: true`, `noUnusedLocals: true`, `noUnusedParameters: true`) 기준 타입 에러 **0건**
- 공식 보드게임 로고·일러스트 미사용(`lucide-react` 아이콘 및 컬러 카드 UI 전용)
