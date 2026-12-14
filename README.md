# 보드스코어 (BoardScore)

보드게임 테이블 위에서 3초 만에 켜서 인기 보드게임별 점수 계산과 결과 공유를 끝내는 초경량 모바일 퍼스트 웹 앱(**Unofficial Companion App**)입니다.

## 주요 특징 (MVP Phase 1)

- **무로그인·오프라인 우선**: Dexie(IndexedDB) 기반으로 플레이어와 전적을 브라우저 로컬에 즉시 저장
- **데이터 주도(Data-Driven) 점수 계산 엔진**: `counter`, `ratio`, `lookup`, `formula`(사전 검증 수식 레지스트리, `eval` 미사용) 및 `tieBreaker` 순위 계산 지원
- **Phase 1 지원 게임 3종**: 세븐원더스(`7-wonders`), 윙스팬(`wingspan`), 캐스캐디아(`cascadia`) + 확장팩 토글 지원
- **모바일 퍼스트 UI**: `max-w-md` 중앙 정렬, 44px 이상 터치 영역, `lucide-react` 아이콘 기반의 깔끔한 컬러 카드 UI, `KO/EN` 다국어 전환
- **결과 공유**: 동점자 처리·항목별 최고 득점자 뱃지·`html-to-image` PNG 결과 카드 저장

## 시작하기

```bash
npm install
npm run dev
```

## 테스트 및 빌드

```bash
# 단위 테스트 실행
npm test

# 프로덕션 빌드
npm run build
```

상세 검증 결과는 [TEST_RESULTS.md](./TEST_RESULTS.md), 기획 명세는 [PRD.md](./PRD.md)를 참고하세요.

> 본 프로젝트는 공식 보드게임 퍼블리셔와 무관한 비공식 컴패니언 앱(Unofficial Companion App)이며, 공식 박스 아트·로고·일러스트를 사용하지 않습니다.
