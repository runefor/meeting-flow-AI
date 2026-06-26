# MeetingFlow AI

회의 후 정리, 액션 아이템 누락, 후속 공유 지연을 줄이기 위해 만든 AI 회의록 정리 MVP입니다. 사용자가 회의 제목, 날짜, 참석자, 회의 원문을 입력하면 백엔드가 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 만들고 저장된 회의록을 다시 조회할 수 있게 했습니다.

이 프로젝트는 고투엑스코리아의 AI 서비스 빌더 업무를 염두에 두고 작게 만들었습니다. 큰 기능을 많이 붙이기보다, 반복되는 사내 업무 문제를 화면, 데이터, API, 생성 결과, 검수 기준으로 나눠 실제로 실행 가능한 MVP로 닫았습니다.

- VibeX prototype: https://meetingflow-ai-220939.vibe-x.app
- Status: VibeX로 게시한 프론트엔드 프로토타입이며, 최종 완성본은 로컬 백엔드 연동과 함께 확인합니다.

## Why This MVP

조직에서 회의는 자주 열리지만, 회의가 끝난 뒤 정리와 공유는 사람마다 다르게 처리됩니다. 이 프로젝트는 그 뒤처리 과정을 하나의 제품 흐름으로 묶었습니다.

- 회의 원문을 입력하면 요약과 결정사항을 분리합니다.
- 담당자, 마감일, 우선순위, 상태가 있는 액션 아이템을 남깁니다.
- 후속 공유에 바로 쓸 수 있는 이메일 초안을 생성합니다.
- 저장된 회의록을 목록과 상세 화면에서 다시 확인합니다.
- 별도 ActionItem API 없이도 기존 회의 상세 응답을 재사용해 할 일을 집계합니다.

## Company-use Fit

고투엑스코리아 업무에서 바로 읽힐 부분은 VibeX를 써 봤다는 사실 자체보다, 아이디어를 작은 실행 단위로 나누고 결과물을 확인 가능한 형태로 만든 과정입니다.

- 고객사나 내부 팀의 서비스 아이디어를 MVP 범위로 줄였습니다.
- 화면 요구사항과 백엔드 API 계약을 분리했습니다.
- AI 생성 결과를 그대로 믿지 않고 저장, 재조회, 에러 상태까지 확인했습니다.
- VibeX 생성 프론트엔드를 실제 API와 맞물리도록 보강했습니다.
- 프롬프트에서 만들지 말아야 할 범위를 먼저 정해 과한 기능 생성을 막았습니다.

## Repository Structure

```text
meeting-flow-AI-for-gotoxkorea/
├── frontend/   # VibeX 생성 React/Vite 프론트엔드, Codex로 API 연동 보강
├── backend/    # Spring Boot 백엔드 API, MockAiClient, PostgreSQL 저장
├── docs/       # 데모 시나리오와 VibeX 프론트엔드 생성 프롬프트
└── README.md   # 전체 실행/데모 안내
```

## Development Process

이 프로젝트는 VibeX와 Codex를 역할별로 나누어 사용했습니다.

- VibeX: 초기 프론트엔드 화면과 사용자 흐름 생성
- Codex: 생성된 프론트엔드의 빌드 안정성, API service layer, 백엔드 응답 스키마, 예외 상태 처리 보강
- Spring Boot Backend: 회의록 생성, MockAiClient 기반 구조화 결과 생성, DB 저장 및 재조회 API 제공

VibeX는 빠른 프로토타이핑에 사용했고, Codex는 실제 백엔드 API와 연결 가능한 형태로 안정화하는 데 사용했습니다. VibeX에 넣은 프론트엔드 생성 지시는 `docs/vibex-frontend-prompt.md`에 남겼습니다.

## MVP Scope

포함한 범위:

- `POST /api/meetings`: 회의 생성, Mock AI 분석, PostgreSQL 저장, 상세 결과 반환
- `GET /api/meetings`: 저장된 회의 목록 조회
- `GET /api/meetings/{id}`: 저장된 회의 상세 조회
- 프론트엔드 화면: Home, Create Meeting, Meetings, Meeting Detail, Action Items
- `VITE_API_BASE_URL` 기반 프론트엔드 API 주소 전환
- 인증 없이 로컬 데모 가능한 흐름

제외한 범위:

- 실제 OpenAI API 호출/API 키 관리
- STT/오디오 업로드/파일 업로드
- 로그인, JWT, 사용자 계정, 권한 관리
- 액션 아이템 단독 CRUD
- 운영 배포, 운영용 마이그레이션, 멀티테넌트

## Local-only Runtime Boundary

이 저장소는 포트폴리오 로컬 데모용입니다. 기본 Spring profile은 `local`로 고정되어 있고, 백엔드는 로컬 PostgreSQL + `ddl-auto: update` 조합으로만 검증합니다. 운영 배포용 profile, DB 마이그레이션, 계정/권한, HTTPS, secret rotation은 일부러 포함하지 않았습니다.

외부 네트워크나 실제 사용자 데이터에 노출하지 마세요. 운영화가 필요하면 먼저 인증/권한, Flyway 또는 Liquibase 마이그레이션, 운영 DB 계정, CORS origin, 배포 secret 관리를 별도 작업으로 추가해야 합니다.

## API Contract

프론트엔드는 아래 백엔드 API만 호출합니다.

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/meetings` | 회의 생성, AI 분석, 저장 |
| GET | `/api/meetings` | 회의 목록 조회 |
| GET | `/api/meetings/{id}` | 회의 상세 재조회 |

주요 필드:

```text
id, title, meetingDate, participants, transcript, summary,
decisions, actionItems, followUpEmailDraft, createdAt, updatedAt
```

## Environment Variables

프론트엔드:

```bash
VITE_API_BASE_URL=http://localhost:8080
```

백엔드 로컬 DB:

```text
jdbc:postgresql://localhost:5432/meetingflow
user: meetingflow
password: meetingflow-local-only
```

`backend/.env.example`을 참고해 Docker Compose용 값을 바꿀 수 있습니다.

## Run Locally

### 1. Backend

```bash
cd backend
docker compose up -d
./gradlew bootRun
```

PowerShell:

```powershell
cd backend
docker compose up -d
./gradlew.bat bootRun
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

브라우저에서 `http://localhost:5173`을 엽니다.

## Screenshots

포트폴리오에는 아래 순서로 사용합니다.

- `docs/screenshots/01-home-flow.png`: 서비스 목적과 전체 흐름
- `docs/screenshots/02-create-meeting.png`: 샘플 회의 입력 화면
- `docs/screenshots/03-meeting-detail.png`: 요약, 결정사항, 액션 아이템, 후속 이메일 초안이 보이는 핵심 결과 화면
- `docs/screenshots/04-action-items.png`: 저장된 회의록 기반 액션 아이템 집계 화면

## Demo Scenario

1. Create Meeting 화면에서 회의 제목, 날짜, 참석자, 원문 입력
2. `POST /api/meetings` 호출
3. 응답 `id`로 Meeting Detail 이동
4. `GET /api/meetings/{id}`로 DB 저장 결과 재조회
5. summary, decisions, actionItems, followUpEmailDraft 표시
6. Meetings 목록에서 같은 상세 화면으로 다시 진입
7. Action Items 화면에서 회의 상세 응답 기반 액션 아이템 집계 확인

자세한 발표 흐름은 `docs/demo-scenario.md`에 정리했습니다.

## Verification

백엔드:

```bash
cd backend
./gradlew test
./gradlew bootJar
```

프론트엔드:

```bash
cd frontend
npm install
npm run lint
npm run build
```

## Current Limitations and Next Steps

- AI 결과는 `MockAiClient` 기반입니다. 실제 OpenAI 호환 API 연동은 후속 확장 범위입니다.
- Action Items는 별도 API 없이 `GET /api/meetings` 후 상세를 재조회해 클라이언트에서 집계합니다.
- 인증은 MVP 제외 범위라 라우팅에서 노출하지 않습니다.
- 데모 캡처는 `docs/screenshots/`에 추가하면 됩니다.

## GitHub Upload Checklist

- [ ] `backend/./gradlew test` 통과
- [ ] `backend/./gradlew bootJar` 통과
- [ ] `frontend/npm run lint` 통과
- [ ] `frontend/npm run build` 통과
- [ ] `frontend/.env` 같은 로컬 환경 파일 제외 확인
- [ ] README 실행 방법이 실제 폴더 구조와 일치하는지 확인
- [ ] 데모 캡처가 필요하면 `docs/screenshots/`에 추가
