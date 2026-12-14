# 보드스코어(BoardScore) 게임 카탈로그 제작 프롬프트 가이드

새로운 보드게임을 보드스코어 카탈로그(`src/data/games/*.json`)에 추가할 때 사용하는 **표준 컨텐츠 제작 프롬프트**입니다.
아래 템플릿의 `[여기에 게임 이름 입력]` 부분만 바꿔서 AI에게 전달하면, 엔진 규격·공식 룰·저작권 안전 원칙·검산 테스트까지 한 번에 생성할 수 있습니다.

---

## 1. 복붙용 제작 프롬프트 템플릿

```markdown
너는 보드게임 룰북 검수자이자 **보드스코어(BoardScore)** 데이터 주도 점수 계산 엔진의 시니어 엔지니어다.
아래 보드게임을 보드스코어 카탈로그에 추가하기 위한 **JSON 설정 파일 + 등록 코드 + Vitest 검산 테스트**를 작성해줘.

### 추가할 게임
- 게임명: [여기에 게임 이름 입력 (예: 듄: 임페리움 / 브라스: 버밍엄 / 오딘을 위하여)]
- 티어: [무료(isPro: false) 또는 Pro(isPro: true)]
- 포함할 대표 확장팩(선택): [예: 익스 팬션명 또는 없음]

---

### 필수 준수 규칙 (Strict Guardrails)

1. **저작권 안전 원칙**
   - 공식 박스 아트, 로고, 일러스트 URL, 퍼블리셔 상표 문구를 절대 포함하지 않는다.
   - 오직 아래 허용된 `lucide-react` 아이콘명과 HEX 컬러(`#RRGGBB`)만 사용한다.

2. **보드게임 공식 룰 정확성**
   - **승점(VP)에 실제로 반영되는 항목만** `categories`에 포함한다.
   - 승점에 직접 더해지지 않는 자원(예: 동점자 비교 전용 재화)을 일반 `counter` 항목으로 넣어 총점을 부풀리지 않는다.
   - 감점이 발생할 수 있는 항목(빈 칸, 빚, 실패 티켓 등)은 반드시 `min`을 음수로 설정한다(예: `min: -50`, `max: 0`).
   - 모든 텍스트(`title`, `subtitle`, `categories[].label`, `subInputs[].label`, `expansions[].label`)는 자연스러운 한국어(`ko`)와 공식 영문(`en`) 이중 언어로 작성한다.
   - `tieBreaker`는 공식 룰북의 동점자 처리 기준에 가장 가까운 `category.id` 배열을 사용한다(모든 ID는 `categories`에 실제로 존재해야 함).
   - 확장팩 전용 카테고리의 `requiresExpansion` 값은 반드시 `expansions[].id`와 정확히 일치해야 한다.

3. **지원하는 4가지 카테고리 타입 (`type`) 선택 기준**
   - `counter`: 직접 점수를 입력/증감하는 항목 (`min`, `max` 선택 지정)
   - `ratio`: 일정 개수당 1점으로 환산되는 항목 (예: 동전 3개당 1점 → `unitPerPoint: 3`, `rounding: "floor" | "round" | "ceil"`)
   - `lookup`: 보유 수량별 구간 점수표 (예: 아그리콜라 밭/가축 → `table: [{ min, max, points }]`). 구간은 `0`부터 최댓값(`99` 등)까지 **빈틈이나 겹침 없이 연속**되어야 한다.
   - `formula`: 복합 수식이 필요한 항목 (`eval` 절대 금지!). 반드시 사전 등록된 `formulaId`만 사용한다.
     - 현재 등록된 `formulaId`:
       - `7w_science_set` (`compass`, `gear`, `tablet`)
       - `ark_nova_final` (`appeal`, `conservation`)
       - `catan_settlements` (`settlements`, `cities`)
       - `azul_bonus_set` (`rows`, `columns`, `colors`)
       - `patchwork_empty_penalty` (`empty_spaces`)
       - `sum_sub_inputs`
     - 위 목록에 없는 신규 수식이 꼭 필요하면, `src/engine/formulas.ts`에 추가할 순수 TypeScript 함수 코드도 함께 제안한다.

4. **허용된 `lucide-react` 아이콘 화이트리스트 (`icon`)**
   `Award`, `Bird`, `Building`, `Building2`, `Carrot`, `Castle`, `Church`, `Coins`, `Compass`, `Crown`, `Dices`, `Droplets`, `Egg`, `Feather`, `Fence`, `Fish`, `Flag`, `Flame`, `FlaskConical`, `Flower2`, `Footprints`, `Gem`, `Grid3x3`, `Hammer`, `Heart`, `Hexagon`, `Home`, `Landmark`, `Layers`, `Leaf`, `Map`, `MapPin`, `MinusCircle`, `Mountain`, `PawPrint`, `Rabbit`, `Rocket`, `Route`, `Scissors`, `Scroll`, `Shield`, `Sparkles`, `Sprout`, `Square`, `Star`, `Store`, `Sun`, `Swords`, `Target`, `Ticket`, `Tractor`, `TrainFront`, `Trees`, `Trophy`, `Users`, `Waves`, `Wheat`
   (목록 외 아이콘이 필요하면 `src/components/common/GameIcon.tsx` 추가 패치도 같이 명시한다.)

---

### JSON 스키마 (`GameConfig`)

```json
{
  "gameId": "kebab-case-id",
  "title": { "ko": "한글 제목", "en": "English Title" },
  "subtitle": { "ko": "짧은 장르/테마 설명", "en": "Short genre subtitle" },
  "accentColor": "#8C5D23",
  "icon": "Crown",
  "playerRange": { "min": 2, "max": 4 },
  "isPro": true,
  "expansions": [
    { "id": "expansion_id", "label": { "ko": "확장명", "en": "Expansion Name" }, "isPro": true }
  ],
  "categories": [
    {
      "id": "category_id",
      "label": { "ko": "항목명", "en": "Category Label" },
      "icon": "Star",
      "color": "#2563EB",
      "type": "counter",
      "min": 0
    }
  ],
  "tieBreaker": ["category_id"]
}
```

---

### 출력 형식 (반드시 3가지 섹션으로 출력)

1. **`src/data/games/<game-id>.json`** 전체 코드
2. **신규 수식/아이콘 패치 (필요한 경우만)** + `src/data/games/index.ts` 등록 스니펫
3. **`src/engine/__tests__/games-catalog.test.ts`에 추가할 Vitest 검산 테스트 2건**
   - 케이스 1: 일반적인 플레이 종료 점수 합산 검산 (손계산 주석 포함)
   - 케이스 2: 음수 감점 / 확장팩 토글 / 동점자(`tieBreaker`) 엣지케이스 검산
```

---

## 2. 제작 후 로컬 검증 방법

새 게임 JSON을 추가하고 `src/data/games/index.ts`에 등록한 뒤 아래 명령어를 실행하면 스키마·아이콘·구간표·수식·확장팩 매칭·타입 에러를 자동으로 검증합니다.

```bash
# 전체 카탈로그 무결성 및 점수 검산 단위 테스트
npm test

# TypeScript 타입 검사 및 프로덕션 빌드
npm run build
```

### 자동 검증 테스트(`games-catalog.test.ts`)가 차단하는 항목
- 중복된 `gameId` 또는 `category.id`
- `ko` / `en` 다국어 라벨 누락
- 허용 목록(`GameIcon.tsx`)에 없는 아이콘명
- 잘못된 HEX 컬러 코드 (`#RRGGBB`)
- `expansions`에 없는 `requiresExpansion` 참조
- `categories`에 없는 `tieBreaker` 참조
- `FORMULA_REGISTRY`에 미등록된 `formulaId`
- `lookup` 구간표의 범위 역전(`max < min`), 겹침, 누락 구간
