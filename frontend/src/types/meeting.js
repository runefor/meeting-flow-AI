// 회의록 도메인 관련 상수 / 헬퍼 (백엔드 field 명을 그대로 유지합니다)
export const PRIORITY_META = {
  HIGH: { label: '높음', className: 'bg-red-50 text-red-700 ring-1 ring-red-200', dot: 'bg-red-500' },
  MEDIUM: { label: '보통', className: 'bg-amber-50 text-amber-700 ring-1 ring-amber-200', dot: 'bg-amber-500' },
  LOW: { label: '낮음', className: 'bg-teal-50 text-teal-700 ring-1 ring-teal-200', dot: 'bg-teal-500' },
};
export function getPriorityMeta(priority) {
  return (
    PRIORITY_META[priority] || {
      label: priority || '미지정',
      className: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
      dot: 'bg-slate-400',
    }
  );
}
export const STATUS_META = {
  TODO: { label: '할 일', className: 'bg-slate-100 text-slate-700 ring-1 ring-slate-200', dot: 'bg-slate-400' },
  IN_PROGRESS: { label: '진행 중', className: 'bg-indigo-50 text-indigo-700 ring-1 ring-indigo-200', dot: 'bg-indigo-500' },
  DONE: { label: '완료', className: 'bg-green-50 text-green-700 ring-1 ring-green-200', dot: 'bg-green-500' },
};
export function getStatusMeta(status) {
  return (
    STATUS_META[status] || {
      label: status || '미지정',
      className: 'bg-slate-100 text-slate-600 ring-1 ring-slate-200',
      dot: 'bg-slate-400',
    }
  );
}
export const STATUS_ORDER = ['TODO', 'IN_PROGRESS', 'DONE'];
export const PRIORITY_ORDER = ['HIGH', 'MEDIUM', 'LOW'];

function parseDateOnly(dateStr) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return new Date(dateStr);
  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

export function formatDate(dateStr, fallback = '-') {
  if (!dateStr) return fallback;
  try {
    const d = parseDateOnly(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('ko-KR', { year: 'numeric', month: 'long', day: 'numeric' }).format(d);
  } catch {
    return dateStr;
  }
}
export function formatDateTime(dateStr, fallback = '-') {
  if (!dateStr) return fallback;
  try {
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return dateStr;
    return new Intl.DateTimeFormat('ko-KR', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(d);
  } catch {
    return dateStr;
  }
}
export function formatDueDate(dateStr) {
  if (!dateStr) return '기한 없음';
  return formatDate(dateStr, '기한 없음');
}
