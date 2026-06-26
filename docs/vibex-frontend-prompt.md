# VibeX 프론트엔드 생성 프롬프트

## 1. VibeX에 넣을 최종 프롬프트

고투엑스코리아 지원용 포트폴리오 데모 프로젝트 **MeetingFlow AI**의 프론트엔드만 생성해 주세요.

이 서비스는 사용자가 회의 제목, 날짜, 참석자, 회의 원문 텍스트를 입력하면 기존 Spring Boot 백엔드가 회의 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 생성하고 DB에 저장하는 AI 회의록 정리 서비스입니다.

프론트엔드는 백엔드 API를 호출하고 결과를 보기 좋게 표시하는 역할만 합니다.

## 절대 만들지 말 것

- 백엔드
- DB
- AI API 직접 호출
- 로그인 / 회원가입 / JWT
- STT / 음성 업로드
- 파일 업로드
- 결제 / 팀 관리
- Decision 단독 CRUD
- ActionItem 단독 CRUD
- 백엔드 비즈니스 로직의 프론트 구현

## 디자인 방향

- B2B SaaS 스타일
- 좌측 사이드바
- 카드 기반 UI
- 깔끔한 대시보드
- 실제 업무 도구처럼 보이게 구성
- 포트폴리오 시연에 적합한 완성도
- 과하게 화려한 마케팅 사이트 느낌은 피하기

사이드바 메뉴:

- Home
- Create Meeting
- Meetings
- Action Items

## 필요한 화면

### 1. 홈 화면

- 서비스명: MeetingFlow AI
- 설명: 회의 원문을 입력하면 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 구조화하는 AI 회의록 정리 서비스
- CTA:
  - 회의록 생성하기
  - 저장된 회의록 보기
- 데모 흐름 표시:
  - 회의 원문 입력
  - AI 분석 요청
  - 구조화 결과 저장
  - 목록 / 상세 재조회

### 2. 회의록 생성 화면

입력 필드:

- `title`
- `meetingDate`
- `participants`
- `transcript`

요청 JSON은 반드시 아래 구조를 유지하세요.

```json
{
  "title": "VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의 (보완판)",
  "meetingDate": "2026-06-26",
  "participants": ["김민수", "이서연", "박지훈", "최유진"],
  "transcript": "회의 원문 텍스트"
}
```

동작:

1. 사용자가 회의 정보를 입력한다.
2. `POST /api/meetings`를 호출한다.
3. loading 상태를 보여준다.
4. 성공하면 응답의 `id`를 사용해 상세 화면으로 이동한다.
5. 실패하면 에러 메시지를 보여준다.

샘플 채우기 버튼을 추가해도 됩니다.

### 3. 회의록 목록 대시보드

`GET /api/meetings`를 호출해 저장된 회의록 목록을 보여주세요.

목록 응답 구조:

```json
[
  {
    "id": 1,
    "title": "회의 제목",
    "meetingDate": "2026-06-26",
    "participants": ["김민수", "이서연"],
    "summary": "회의 요약",
    "createdAt": "2026-06-26T00:00:00+09:00"
  }
]
```

목록 화면에는 empty state, loading, error state를 포함하세요.  
목록 항목 클릭 시 상세 화면으로 이동하세요.

### 4. 회의록 상세 화면

`GET /api/meetings/{id}`를 호출해 상세 데이터를 보여주세요.  
새로고침 후에도 URL의 `id`로 다시 조회해야 합니다.

상세 응답 구조:

```json
{
  "id": 1,
  "title": "회의 제목",
  "meetingDate": "2026-06-26",
  "participants": ["김민수", "이서연"],
  "transcript": "회의 원문",
  "summary": "회의 요약",
  "decisions": [
    {
      "id": 1,
      "content": "결정사항 내용"
    }
  ],
  "actionItems": [
    {
      "id": 1,
      "task": "해야 할 일",
      "owner": "담당자",
      "dueDate": "2026-07-03",
      "priority": "HIGH",
      "status": "TODO"
    }
  ],
  "followUpEmailDraft": "후속 이메일 초안",
  "createdAt": "2026-06-26T00:00:00+09:00",
  "updatedAt": "2026-06-26T00:00:00+09:00"
}
```

상세 화면 섹션:

- 기본 정보
- 요약 `summary`
- 결정사항 `decisions[].content`
- 액션 아이템 `actionItems`
- 후속 이메일 초안 `followUpEmailDraft`
- 회의 원문 `transcript`

`priority` 값:

- `LOW`
- `MEDIUM`
- `HIGH`

`status` 값:

- `TODO`
- `IN_PROGRESS`
- `DONE`

`dueDate`는 `null`일 수 있으므로 안전하게 처리하세요.

### 5. 액션 아이템 화면 또는 섹션

별도 ActionItem API는 없습니다.  
`GET /api/meetings/{id}` 응답의 `actionItems`만 사용하세요.

새 endpoint를 만들지 마세요.

## API 연결 규칙

API 호출 코드는 service layer로 분리하세요.

예시:

```text
src/
  services/
    meetingApi.ts
  types/
    meeting.ts
  components/
  pages/
```

컴포넌트 안에 직접 `fetch` 로직을 넣지 마세요.

필요한 service 함수:

- `createMeeting(payload)`
- `getMeetings()`
- `getMeeting(id)`

API base URL은 환경변수로 분리하세요.

Vite:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Next.js:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:8080
```

백엔드 endpoint는 아래 3개만 사용하세요.

```http
POST /api/meetings
GET /api/meetings
GET /api/meetings/{id}
```

field name을 임의로 바꾸지 마세요.

반드시 유지할 field:

- `title`
- `meetingDate`
- `participants`
- `transcript`
- `summary`
- `decisions`
- `actionItems`
- `followUpEmailDraft`
- `createdAt`
- `updatedAt`

## 에러 처리

백엔드 에러 응답:

```json
{
  "timestamp": "2026-06-26T00:00:00+09:00",
  "status": 400,
  "error": "Bad Request",
  "message": "Validation failed",
  "fieldErrors": {
    "title": "must not be blank"
  }
}
```

프론트는 다음 상태를 처리하세요.

- loading
- error
- empty state
- validation error
- 404 not found

## 데모 시나리오

1. 홈 화면에서 “회의록 생성하기” 클릭
2. 회의 제목, 날짜, 참석자, 회의 원문 입력
3. 생성 버튼 클릭
4. `POST /api/meetings` 호출
5. 생성 결과 상세 화면 표시
6. 목록 화면 이동
7. `GET /api/meetings`로 저장된 회의록 목록 조회
8. 목록에서 회의록 클릭
9. `GET /api/meetings/{id}`로 DB에 저장된 상세 결과 재조회

---

## 2. VibeX 1차 생성 후 수정 요청 프롬프트

### 수정 프롬프트 A: UI 완성도 개선

현재 UI를 더 실제 B2B SaaS 업무 도구처럼 다듬어 주세요. 좌측 사이드바, 카드 기반 대시보드, 상태/우선순위 배지, loading/error/empty state를 명확히 보여주세요. 과한 마케팅 사이트 느낌보다 포트폴리오 시연에 적합한 실무형 대시보드 느낌으로 정리해 주세요.

### 수정 프롬프트 B: API 구조 수정

API 호출을 컴포넌트에서 분리해 `services/meetingApi.ts` 같은 service layer로 옮겨 주세요. API base URL은 환경변수만 사용하세요. endpoint는 `POST /api/meetings`, `GET /api/meetings`, `GET /api/meetings/{id}`만 사용하고, 백엔드 field name을 임의로 바꾸지 마세요.

---

## 3. VibeX 결과물 검수 체크리스트

## API

- [ ] `VITE_API_BASE_URL` 또는 `NEXT_PUBLIC_API_BASE_URL`을 사용하는가?
- [ ] `POST /api/meetings`를 호출하는가?
- [ ] `GET /api/meetings`를 호출하는가?
- [ ] `GET /api/meetings/{id}`를 호출하는가?
- [ ] 임의 endpoint를 만들지 않았는가?
- [ ] `participants`를 string array로 보내는가?
- [ ] `meetingDate`를 `YYYY-MM-DD`로 보내는가?

## 화면

- [ ] 홈 화면이 있는가?
- [ ] 회의록 생성 화면이 있는가?
- [ ] 회의록 목록 화면이 있는가?
- [ ] 회의록 상세 화면이 있는가?
- [ ] 액션 아이템 섹션이 있는가?

## 응답 표시

- [ ] `summary`를 표시하는가?
- [ ] `decisions[].content`를 표시하는가?
- [ ] `actionItems[].task`를 표시하는가?
- [ ] `actionItems[].owner`를 표시하는가?
- [ ] `actionItems[].dueDate`가 null이어도 깨지지 않는가?
- [ ] `actionItems[].priority`를 표시하는가?
- [ ] `actionItems[].status`를 표시하는가?
- [ ] `followUpEmailDraft`를 표시하는가?
- [ ] `transcript`를 표시하는가?

## 상태 처리

- [ ] loading 상태가 있는가?
- [ ] error 상태가 있는가?
- [ ] empty state가 있는가?
- [ ] validation error를 표시하는가?
- [ ] 생성 성공 후 상세 화면으로 이동하는가?
- [ ] 상세 화면 새로고침 후에도 GET API로 재조회하는가?

## 제외 기능

- [ ] 로그인 / 회원가입이 없는가?
- [ ] STT / 음성 업로드가 없는가?
- [ ] 파일 업로드가 없는가?
- [ ] 결제가 없는가?
- [ ] 팀 관리가 없는가?
- [ ] 프론트에서 AI API를 직접 호출하지 않는가?
- [ ] ActionItem 단독 CRUD를 만들지 않았는가?
- [ ] Decision 단독 CRUD를 만들지 않았는가?
