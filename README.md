# 보드스코어 (BoardScore)

보드게임 테이블 위에서 3초 만에 켜서 선 정하기, 턴 타이머, 인기 보드게임 15종 점수 계산, 로컬 전적·통계, 결과 이미지 공유까지 끝내는 초경량 모바일 퍼스트 웹 앱(**Unofficial Tabletop Companion**)입니다.

## 주요 기능 (MVP Phase 1 ~ 3 완료)

- **월넛/오크 원목 & 리넨 스코어패드 디자인**: 천연 목재 질감과 양각/음각 푸시 버튼, `Noto Serif KR` + `IBM Plex Sans KR` 타이포그래피로 아날로그 테이블톱 감성 구현
- **데이터 주도(Data-Driven) 점수 계산 엔진 (`eval` 미사용)**: `counter`, `ratio`, `lookup`(구간표), `formula`(사전 검증 수식 레지스트리), 단일/다중 `tieBreaker` 및 공동 순위 계산
- **MVP 15종 보드게임 카탈로그**:
  - 무료 5종: 세븐원더스, 윙스팬, 캐스캐디아, 스플렌더, 아줄
  - Pro 10종 (MVP 테스트 잠금 해제 토글 제공): 아그리콜라, 테라포밍 마스, 세븐원더스 듀얼, 티켓 투 라이드, 카탄, 카르카손, 아크 노바, 에버델, 킹도미노, 패치워크
- **테이블 미니 툴 3종**: 선 플레이어 정하기(멀티터치 2초 홀드 + 클릭 시뮬레이션), 턴 타이머(턴 제한/누적 시간), 범용 점수판(2~8인)
- **로컬 전적·통계 원장 & PNG 공유 카드**: Dexie(IndexedDB) 오프라인 저장, 플레이어 승률/게임별 통계, 세로 원장형·정사각형 1:1 `html-to-image` PNG 공유 및 과거 전적 재공유

## 시작하기

```bash
npm install
npm run dev
```

## 테스트 및 빌드

```bash
# 단위 테스트 실행 (32 tests)
npm test

# 프로덕션 빌드
npm run build
```

상세 검증 및 화면 캡쳐 결과는 [TEST_RESULTS.md](./TEST_RESULTS.md), 기획 명세는 [PRD.md](./PRD.md), 신규 보드게임 추가용 컨텐츠 제작 프롬프트는 [docs/GAME_AUTHORING_PROMPT.md](./docs/GAME_AUTHORING_PROMPT.md)를 참고하세요.

> 본 프로젝트는 공식 보드게임 퍼블리셔와 무관한 비공식 컴패니언 앱(Unofficial Companion App)이며, 공식 박스 아트·로고·일러스트를 사용하지 않습니다.
