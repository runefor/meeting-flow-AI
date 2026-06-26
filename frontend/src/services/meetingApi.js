// ─────────────────────────────────────────────────────────────
// MeetingFlow AI — API Service Layer
// 기존 Spring Boot 백엔드(POST /api/meetings, GET /api/meetings,
// GET /api/meetings/{id}) 만 호출합니다. 컴포넌트 내부에서 직접 fetch 하지 마세요.
// ─────────────────────────────────────────────────────────────
export const API_BASE_URL =
  (import.meta.env && import.meta.env.VITE_API_BASE_URL) || 'http://localhost:8080';
// 백엔드 에러 응답(fieldErrors 포함)을 표준화한 에러 객체
export class ApiError extends Error {
  constructor(message, { status = 0, fieldErrors = null, raw = null } = {}) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.raw = raw;
  }
}
async function request(path, options = {}) {
  const url = `${API_BASE_URL}${path}`;
  let res;
  try {
    res = await fetch(url, {
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...(options.headers || {}),
      },
      ...options,
    });
  } catch (networkError) {
    throw new ApiError('서버에 연결할 수 없습니다. 백엔드(API 서버)가 실행 중인지, CORS 설정이 허용되어 있는지 확인해 주세요.', {
      status: 0,
    });
  }
  const text = await res.text();
  let data = null;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }
  if (!res.ok) {
    const message =
      (data && typeof data === 'object' && data.message) ||
      `요청을 처리하지 못했습니다. (HTTP ${res.status})`;
    throw new ApiError(message, {
      status: res.status,
      fieldErrors: data && typeof data === 'object' ? data.fieldErrors || null : null,
      raw: data,
    });
  }
  return data;
}
// 회의록 생성 — 요청 JSON 구조: { title, meetingDate, participants, transcript }
export function createMeeting(payload) {
  return request('/api/meetings', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}
// 회의록 목록 조회
export function getMeetings() {
  return request('/api/meetings', { method: 'GET' });
}
// 회의록 상세 조회
export function getMeeting(id) {
  return request(`/api/meetings/${id}`, { method: 'GET' });
}