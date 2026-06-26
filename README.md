# MeetingFlow AI

VibeX로 만든 프론트엔드 초안을 로컬에서 Codex로 보강하고, Spring Boot 백엔드와 연결해 관리하는 포트폴리오용 모노레포입니다.

## Repository Structure

```text
meetingflow-ai/
├── frontend/   # VibeX 생성 React/Vite 프론트엔드, Codex로 API 연동 보강
├── backend/    # Spring Boot 백엔드 API, MockAiClient, PostgreSQL 저장
├── README.md   # 전체 실행/데모 안내
└── docs/       # 데모 캡처와 보충 문서용
```

## Development Process

이 프로젝트는 VibeX와 Codex를 역할별로 나누어 사용했습니다.

- VibeX: 초기 프론트엔드 화면과 사용자 플로우 생성
- Codex: 생성된 프론트엔드 코드의 빌드 안정성, API service layer, 백엔드 응답 스키마, 예외 상태 처리 보강
- Spring Boot Backend: 회의록 생성, MockAiClient 기반 구조화 결과 생성, DB 저장 및 재조회 API 제공

VibeX는 빠른 프로토타이핑에 사용했고, Codex는 실제 백엔드 API와 연결 가능한 형태로 코드를 안정화하는 데 사용했습니다.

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

## Demo Scenario

1. Create Meeting 화면에서 회의 제목, 날짜, 참석자, 원문 입력
2. `POST /api/meetings` 호출
3. 응답 `id`로 Meeting Detail 이동
4. `GET /api/meetings/{id}`로 DB 저장 결과 재조회
5. summary, decisions, actionItems, followUpEmailDraft 표시
6. Meetings 목록에서 같은 상세 화면으로 다시 진입
7. Action Items 화면에서 회의 상세 응답 기반 액션 아이템 집계 확인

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
