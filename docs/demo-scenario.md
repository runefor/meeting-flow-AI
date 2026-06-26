# Demo Scenario

MeetingFlow AI는 회의 이후 정리, 액션 아이템 누락, 후속 공유 지연을 줄이는 로컬 MVP입니다. 데모에서는 “AI를 붙였다”보다 회의 데이터를 저장하고 다시 확인할 수 있는 업무 흐름을 보여주는 데 집중합니다.

- VibeX prototype: https://meetingflow-ai-220939.vibe-x.app
- Note: 위 링크는 VibeX에 게시한 프론트엔드 프로토타입입니다. 최종 데모는 로컬 Spring Boot 백엔드와 함께 실행해 저장·재조회 흐름까지 보여줍니다.

## 준비

1. `backend/`에서 로컬 DB와 Spring Boot 서버를 실행합니다.
2. `frontend/`에서 Vite 개발 서버를 실행합니다.
3. 브라우저에서 `http://localhost:5173`을 엽니다.

## 시연 흐름

1. Home에서 서비스가 처리하는 흐름을 짧게 보여줍니다.
   - 회의 원문 입력
   - AI 분석 요청
   - 구조화 결과 저장
   - 목록과 상세 재조회

2. Create Meeting에서 샘플 회의록을 채웁니다.
   - 제목, 날짜, 참석자, 회의 원문을 확인합니다.
   - 이 입력이 `POST /api/meetings` 요청 본문이 된다고 설명합니다.

3. 회의록을 생성합니다.
   - 백엔드는 MockAiClient로 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 만듭니다.
   - 생성 결과는 PostgreSQL에 저장됩니다.

4. Meeting Detail에서 저장된 결과를 확인합니다.
   - URL의 `id`로 `GET /api/meetings/{id}`를 다시 호출합니다.
   - 새로고침해도 같은 회의록을 다시 조회할 수 있는지 보여줍니다.

5. Meetings 목록으로 이동합니다.
   - `GET /api/meetings`로 저장된 회의 목록을 확인합니다.
   - 같은 회의 상세로 다시 들어가 저장과 재조회가 분리되어 있음을 보여줍니다.

6. Action Items 화면으로 이동합니다.
   - 별도 ActionItem API를 만들지 않았다는 점을 설명합니다.
   - 회의 목록을 가져온 뒤 각 회의 상세를 재조회해 액션 아이템을 집계합니다.
   - MVP에서는 새 엔드포인트를 늘리기보다 기존 API 계약을 재사용했습니다.

## 캡처 파일

- `docs/screenshots/01-home-flow.png`: 서비스 목적과 전체 흐름
- `docs/screenshots/02-create-meeting.png`: 샘플 회의 입력 화면
- `docs/screenshots/03-meeting-detail.png`: 핵심 결과 화면
- `docs/screenshots/04-action-items.png`: 액션 아이템 집계 화면

## 회사 업무와 연결해 설명할 포인트

- 회의록 자동화는 사내 협업, 고객 미팅 정리, 후속 공유에 바로 연결됩니다.
- 입력, 저장, 재조회, 예외 상태까지 작게 닫아 둬야 실제 업무 도구로 확장할 수 있습니다.
- VibeX는 초기 화면을 빠르게 잡는 데 쓰고, Codex는 API 연결과 에러 처리를 보강하는 데 썼습니다.
- 실제 운영으로 가려면 인증, 권한, 마이그레이션, 실제 AI API 연동을 별도 범위로 추가해야 합니다.

## 짧은 설명 문장

회의 이후 정리와 후속 공유가 늦어지는 문제를 줄이기 위해, 회의 원문을 요약, 결정사항, 액션 아이템, 후속 이메일 초안으로 나누고 저장된 결과를 다시 조회하는 MVP를 만들었습니다.
