# MeetingFlow AI

Demo: VibeX Frontend -> Spring Boot AI Backend -> PostgreSQL 저장 흐름

MeetingFlow AI is a v0.1 portfolio backend for gotoxkorea. It proves that a VibeX-generated frontend can call a real Spring Boot backend, delegate meeting transcript structuring to an AI layer, and persist the result in PostgreSQL.

## Stack

- Java 21
- Spring Boot 3.5
- Spring Web / Validation
- Spring Data JPA
- PostgreSQL via Docker Compose
- Mock AI behind `AiClient`

## MVP scope

Included:

- `POST /api/meetings`: create, mock-analyze, persist, and return full detail
- `GET /api/meetings`: list saved meetings
- `GET /api/meetings/{id}`: read persisted detail with decisions and action items
- CORS for local VibeX dev origins: `localhost:5173`, `localhost:3000`
- Structured validation and not-found errors

Excluded on purpose for v0.1:

- Real OpenAI-compatible calls or API keys
- STT/audio upload
- Auth/JWT/user accounts
- Decision or action-item standalone CRUD
- Frontend implementation and deployment

The create-and-analyze behavior in `POST /api/meetings` is a v0.1 demo choice. If real AI latency, retries, or async status become important, split analysis into a later command endpoint.

## Run locally

```bash
docker compose up -d
./gradlew bootRun
```

If you use a system Gradle instead of the wrapper:

```bash
gradle bootRun
```

Default database settings:

```text
jdbc:postgresql://localhost:5432/meetingflow
user: meetingflow
password: meetingflow
```

Override with `SPRING_DATASOURCE_URL`, `SPRING_DATASOURCE_USERNAME`, and `SPRING_DATASOURCE_PASSWORD`.

## API

| Method | Path | Purpose |
| --- | --- | --- |
| POST | `/api/meetings` | Create meeting, run Mock AI, persist result |
| GET | `/api/meetings` | List saved meetings |
| GET | `/api/meetings/{id}` | Read full persisted meeting detail |

## Curl demo script

Create a meeting:

```bash
curl -i -X POST http://localhost:8080/api/meetings \
  -H "Content-Type: application/json" \
  -d '{
    "title": "VibeX 프로젝트 기획 회의",
    "meetingDate": "2026-06-26",
    "participants": ["김민수", "이서연", "박지훈"],
    "transcript": "VibeX 프론트와 Spring Boot 백엔드를 연결하고 Mock AI 분석 결과를 PostgreSQL에 저장하기로 했다."
  }'
```

List saved meetings after refresh/re-entry:

```bash
curl http://localhost:8080/api/meetings
```

Read detail again with the returned id:

```bash
curl http://localhost:8080/api/meetings/1
```

Sample response shape:

```json
{
  "id": 1,
  "title": "VibeX 프로젝트 기획 회의",
  "meetingDate": "2026-06-26",
  "participants": ["김민수", "이서연", "박지훈"],
  "transcript": "...",
  "summary": "VibeX 프로젝트 기획 회의에서 MVP 범위, 백엔드 API, AI 구조화, PostgreSQL 저장 흐름을 논의했다.",
  "decisions": [
    { "id": 1, "content": "프론트엔드는 VibeX로 생성하고 Spring Boot 백엔드와 연동한다." }
  ],
  "actionItems": [
    {
      "id": 1,
      "task": "회의록 생성 API 구현",
      "owner": "김민수",
      "dueDate": "2026-06-30",
      "priority": "HIGH",
      "status": "TODO"
    }
  ],
  "followUpEmailDraft": "안녕하세요. 오늘 회의에서 논의된 내용을 공유드립니다..."
}
```

## Verify

```bash
./gradlew test
./gradlew bootJar
```
