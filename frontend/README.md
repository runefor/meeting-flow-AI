# MeetingFlow AI Frontend

VibeX로 생성한 React/Vite 프론트엔드 초안을 Codex로 보강한 포트폴리오 MVP 클라이언트입니다.

## Role

- Spring Boot 백엔드 API 호출
- 회의 생성, 목록, 상세, 액션 아이템 집계 화면 제공
- 인증/STT/파일 업로드/실제 OpenAI 호출은 제외

## Environment

```bash
VITE_API_BASE_URL=http://localhost:8080
```

## Run

```bash
npm install
npm run dev
npm run build
```

개발 서버는 `http://localhost:5173`에서 실행됩니다.
