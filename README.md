# MeetingFlow AI

VibeX 프론트엔드 -> Spring Boot AI 백엔드 -> PostgreSQL 저장 흐름을 검증하는 포트폴리오 데모입니다.

MeetingFlow AI는 고투엑스코리아 지원을 염두에 두고 자발적으로 만든 v0.1 백엔드 프로젝트입니다. VibeX로 만든 프론트엔드가 실제 Spring Boot 백엔드를 호출하고, 회의록 텍스트를 AI 분석 계층에 위임한 뒤, 구조화된 결과를 PostgreSQL에 저장하는 흐름을 보여주는 것이 목적입니다.

## 기술 스택

- Java 21
- Spring Boot 3.5
- Spring Web / Validation
- Spring Data JPA
- Docker Compose 기반 PostgreSQL
- `AiClient` 인터페이스 뒤에 둔 Mock AI

## MVP 범위

포함한 기능:

- `POST /api/meetings`: 회의 생성, Mock AI 분석, PostgreSQL 저장, 상세 결과 반환
- `GET /api/meetings`: 저장된 회의 목록 조회
- `GET /api/meetings/{id}`: 결정사항과 액션아이템을 포함한 회의 상세 조회
- 로컬 VibeX 개발 환경용 CORS: `localhost:5173`, `localhost:3000`
- 구조화된 검증 오류와 회의 없음 오류 응답

v0.1에서 의도적으로 제외한 기능:

- 실제 OpenAI 호환 API 호출 또는 API 키 관리
- STT / 오디오 업로드
- 인증 / JWT / 사용자 계정 / 멀티테넌트 소유권
- 비동기 AI 작업 처리, 재시도, 공급자 장애 대응
- 운영용 스키마 마이그레이션 도구
- 결정사항 또는 액션아이템 단독 CRUD
- 프론트엔드 구현과 배포

`POST /api/meetings`에서 생성과 분석을 한 번에 처리하는 방식은 v0.1 데모를 위한 선택입니다. 실제 AI 호출 지연, 재시도, 비동기 상태 관리가 중요해지는 단계에서는 분석 요청을 별도 명령 엔드포인트나 작업 큐로 분리하는 것이 좋습니다.

보안 메모: 이 프로젝트는 특정 회사와의 직무 적합성을 보여주기 위해 자발적으로 만든 포트폴리오 데모이며, 회사에서 부여한 과제나 운영 배포용 서비스가 아닙니다. 로컬 전용 DB 노출, 요청 크기 제한, 구조화된 API 오류 응답은 반영했지만, 인증, tenant 소유권, 비동기 AI 처리, 마이그레이션 도구는 운영 전환 시 추가할 항목으로 남겼습니다.

## 로컬 실행

Git Bash 또는 macOS/Linux 셸:

```bash
docker compose up -d
SPRING_PROFILES_ACTIVE=local ./gradlew bootRun
```

PowerShell:

```powershell
docker compose up -d
$env:SPRING_PROFILES_ACTIVE="local"; ./gradlew.bat bootRun
```

시스템에 설치된 Gradle을 사용할 때:

```bash
SPRING_PROFILES_ACTIVE=local gradle bootRun
```

로컬 데모 DB 설정(`SPRING_PROFILES_ACTIVE=local`):

```text
jdbc:postgresql://localhost:5432/meetingflow
user: meetingflow
password: meetingflow-local-only
```

Docker Compose는 PostgreSQL을 `127.0.0.1`에만 바인딩합니다. 로컬 데모 비밀번호는 `POSTGRES_PASSWORD`로 덮어쓰거나 `.env.example`을 `.env`로 복사해 바꿀 수 있습니다. local 프로필이 아닌 실행에서는 `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, `SPRING_DATASOURCE_PASSWORD`를 직접 제공해야 합니다. 기본 JPA 모드는 `validate`이고, local 프로필에서만 빠른 데모 실행을 위해 `update`를 사용합니다.

## API

| 메서드 | 경로 | 목적 |
| --- | --- | --- |
| POST | `/api/meetings` | 회의 생성, Mock AI 분석, 결과 저장 |
| GET | `/api/meetings` | 저장된 회의 목록 조회 |
| GET | `/api/meetings/{id}` | 저장된 회의 상세 조회 |

## Demo Scenario

이 백엔드는 VibeX로 생성할 프론트엔드와 연결하기 위한 AI 회의록 API입니다.

현재 프론트엔드는 VibeX 승인 대기 상태이지만, 백엔드는 VibeX 프론트가 호출할 수 있는 REST API 계약을 기준으로 먼저 구현했습니다.

### 1. 회의록 생성

`POST /api/meetings`

회의 제목, 날짜, 참석자, 회의 원문을 입력하면 백엔드가 `MockAiClient`를 통해 회의 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 생성하고 DB에 저장합니다.

### 2. 회의록 목록 조회

`GET /api/meetings`

생성된 회의록 목록을 조회합니다.

### 3. 회의록 상세 재조회

`GET /api/meetings/{id}`

저장된 회의록의 요약, 결정사항, 액션 아이템을 다시 조회합니다.

## VibeX Integration Plan

VibeX 승인 이후에는 다음 화면을 생성해 백엔드와 연결할 계획입니다.

- 회의록 입력 화면
- 회의록 결과 상세 화면
- 회의록 목록 대시보드
- 액션 아이템 확인 화면

프론트엔드는 아래 API만 호출하면 동작하도록 설계했습니다.

| 화면 | 호출 API |
| --- | --- |
| 회의록 생성 화면 | `POST /api/meetings` |
| 회의록 목록 화면 | `GET /api/meetings` |
| 회의록 상세 화면 | `GET /api/meetings/{id}` |

## Curl 데모 스크립트

회의 생성:

```bash
curl -i -X POST http://localhost:8080/api/meetings \
  -H "Content-Type: application/json" \
  -d '{
    "title": "VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의 (보완판)",
    "meetingDate": "2026-06-26",
    "participants": ["김민수", "이서연", "박지훈", "최유진"],
    "transcript": "VibeX 승인 지연으로 프론트는 대기 중이고 백엔드와 README를 먼저 정리한다. 회의 중 OpenAI API 사용 의견이 다시 나왔지만 데모 안정성 때문에 MockAiClient 사용으로 재확정했다. STT와 인증은 제외하고 ActionItem 상태 변경 API는 일정 문제로 보류한다. PostgreSQL과 Docker Compose는 유지하며 데모는 입력, 구조화, 저장, 재조회 흐름으로 확정한다."
  }'
```

새로고침이나 재접속 후 저장된 회의 목록 조회:

```bash
curl http://localhost:8080/api/meetings
```

반환된 id로 상세 조회:

```bash
curl http://localhost:8080/api/meetings/1
```

동일한 흐름은 루트의 `api-test.http`에서도 바로 실행할 수 있습니다.
긴 회의 원문 기반 검증 자료는 `src/test/resources/fixtures/`에 분리해 두었습니다.

응답 예시:

```json
{
  "id": 1,
  "title": "VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의 (보완판)",
  "meetingDate": "2026-06-26",
  "participants": ["김민수", "이서연", "박지훈", "최유진"],
  "transcript": "...",
  "summary": "VibeX 승인 지연으로 프론트엔드는 대기 상태이며 백엔드와 README 정리를 우선 진행한다...",
  "decisions": [
    { "id": 1, "content": "AI 연동은 최종적으로 MockAiClient를 MVP에 사용하고 실제 연동은 후속 확장으로 미룬다." },
    { "id": 2, "content": "STT 기능은 MVP에서 제외하고 텍스트 입력만 지원한다." }
  ],
  "actionItems": [
    {
      "id": 1,
      "task": "VibeX Integration Plan 섹션을 README에 정리",
      "owner": "박지훈",
      "dueDate": "2026-07-03",
      "priority": "HIGH",
      "status": "TODO"
    }
  ],
  "followUpEmailDraft": "안녕하세요. 오늘 회의에서 논의된 내용을 공유드립니다..."
}
```

## 검증

```bash
./gradlew test
./gradlew bootJar
```
