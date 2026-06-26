import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Target, Loader2, Users, Calendar, ArrowRight, AlertCircle, Filter } from 'lucide-react';
import { getMeetings, getMeeting } from '@/services/meetingApi';
import { EmptyState, ErrorState } from '@/components/StateViews';
import PriorityBadge from '@/components/PriorityBadge';
import StatusBadge from '@/components/StatusBadge';
import { formatDueDate, STATUS_ORDER, PRIORITY_ORDER, getStatusMeta, getPriorityMeta } from '@/types/meeting';
const STATUS_FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'TODO', label: '할 일' },
  { value: 'IN_PROGRESS', label: '진행 중' },
  { value: 'DONE', label: '완료' },
];
const PRIORITY_FILTERS = [
  { value: 'ALL', label: '전체' },
  { value: 'HIGH', label: '높음' },
  { value: 'MEDIUM', label: '보통' },
  { value: 'LOW', label: '낮음' },
];
export default function ActionItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [progress, setProgress] = useState({ done: 0, total: 0 });
  const [partialFail, setPartialFail] = useState(0);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const fetchAll = async () => {
    setLoading(true);
    setError(null);
    setPartialFail(0);
    setProgress({ done: 0, total: 0 });
    try {
      const list = await getMeetings();
      const meetings = Array.isArray(list) ? list : [];
      if (meetings.length === 0) {
        setItems([]);
        setLoading(false);
        return;
      }
      setProgress({ done: 0, total: meetings.length });
      // 별도 ActionItem API 가 없으므로 각 회의 상세를 조회해 클라이언트에서 집계합니다.
      let done = 0;
      const results = await Promise.all(
        meetings.map(async (m) => {
          try {
            const detail = await getMeeting(m.id);
            return { ok: true, detail };
          } catch {
            return { ok: false };
          } finally {
            done += 1;
            setProgress({ done, total: meetings.length });
          }
        })
      );
      const aggregated = [];
      let failed = 0;
      results.forEach((r) => {
        if (r.ok && r.detail) {
          const ais = Array.isArray(r.detail.actionItems) ? r.detail.actionItems : [];
          ais.forEach((ai) =>
            aggregated.push({
              ...ai,
              meetingId: r.detail.id,
              meetingTitle: r.detail.title,
              meetingDate: r.detail.meetingDate,
            })
          );
        } else {
          failed += 1;
        }
      });
      setItems(aggregated);
      setPartialFail(failed);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchAll();
  }, []);
  const filtered = useMemo(() => {
    return items
      .filter((it) => (statusFilter === 'ALL' ? true : it.status === statusFilter))
      .filter((it) => (priorityFilter === 'ALL' ? true : it.priority === priorityFilter))
      .sort((a, b) => {
        const ps = PRIORITY_ORDER.indexOf(a.priority) - PRIORITY_ORDER.indexOf(b.priority);
        if (ps !== 0) return ps;
        return STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
      });
  }, [items, statusFilter, priorityFilter]);
  const statusCounts = useMemo(() => {
    const c = { TODO: 0, IN_PROGRESS: 0, DONE: 0 };
    items.forEach((it) => {
      if (c[it.status] != null) c[it.status] += 1;
    });
    return c;
  }, [items]);
  if (loading) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">액션 아이템</h2>
          <p className="mt-1 text-sm text-slate-500">모든 회의의 할 일을 모아 집계하고 있습니다.</p>
        </div>
        <div className="flex flex-col items-center justify-center py-20 bg-white rounded-2xl ring-1 ring-slate-200">
          <Loader2 className="w-7 h-7 text-[#4F46E5] animate-spin" />
          <p className="mt-4 text-sm text-slate-500">
            회의록을 불러오는 중...{' '}
            {progress.total > 0 && (
              <span className="font-semibold text-slate-700">
                {progress.done}/{progress.total}
              </span>
            )}
          </p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="space-y-6">
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">액션 아이템</h2>
        <ErrorState message={error} onRetry={fetchAll} />
      </div>
    );
  }
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold text-slate-900 tracking-tight">액션 아이템</h2>
        <p className="mt-1 text-sm text-slate-500">저장된 모든 회의록의 액션 아이템을 한곳에서 확인합니다.</p>
      </div>
      {partialFail > 0 && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-50 ring-1 ring-amber-200">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-amber-700">
            일부 회의록({partialFail}건)의 상세 정보를 불러오지 못했습니다. 표시된 액션 아이템에 누락이 있을 수 있습니다.
          </div>
        </div>
      )}
      {/* Status summary */}
      <div className="grid grid-cols-3 gap-3">
        {STATUS_ORDER.map((s) => {
          const meta = getStatusMeta(s);
          return (
            <div key={s} className="bg-white rounded-xl ring-1 ring-slate-200 shadow-sm p-4">
              <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                <span className={`w-2 h-2 rounded-full ${meta.dot}`} />
                {meta.label}
              </div>
              <div className="mt-2 text-2xl font-bold text-slate-900 tracking-tight">{statusCounts[s]}</div>
            </div>
          );
        })}
      </div>
      {items.length === 0 ? (
        <EmptyState
          icon={Target}
          title="액션 아이템이 없습니다"
          description="회의록을 생성하면 액션 아이템이 이곳에 집계됩니다."
        >
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
          >
            회의록 생성하기
          </Link>
        </EmptyState>
      ) : (
        <>
          {/* Filters */}
          <div className="bg-white rounded-2xl ring-1 ring-slate-200 shadow-sm p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
              <Filter className="w-3.5 h-3.5" />
              필터
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center gap-4">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-500 w-12">상태</span>
                {STATUS_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setStatusFilter(f.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      statusFilter === f.value
                        ? 'bg-[#4F46E5] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="text-xs text-slate-500 w-12">우선</span>
                {PRIORITY_FILTERS.map((f) => (
                  <button
                    key={f.value}
                    onClick={() => setPriorityFilter(f.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition ${
                      priorityFilter === f.value
                        ? 'bg-[#0D9488] text-white'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
          {filtered.length === 0 ? (
            <EmptyState icon={Filter} title="조건에 맞는 액션 아이템이 없습니다" description="필터를 변경해 다시 확인해 주세요." />
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.3 }}
              className="space-y-3"
            >
              {filtered.map((ai, i) => (
                <div key={`${ai.meetingId}-${ai.id ?? i}`} className="bg-white rounded-xl ring-1 ring-slate-200 shadow-sm p-4">
                  <div className="flex items-start justify-between gap-3">
                    <p className="text-sm font-semibold text-slate-900 leading-relaxed">{ai.task}</p>
                    <div className="flex flex-shrink-0 gap-1.5">
                      <PriorityBadge priority={ai.priority} />
                      <StatusBadge status={ai.status} />
                    </div>
                  </div>
                  <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1.5">
                      <Users className="w-3.5 h-3.5" />
                      {ai.owner || '담당자 미지정'}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Calendar className="w-3.5 h-3.5" />
                      {formatDueDate(ai.dueDate)}
                    </span>
                  </div>
                  <Link
                    to={`/meetings/${ai.meetingId}`}
                    className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-[#4F46E5] hover:text-[#4338CA]"
                  >
                    <span className="line-clamp-1">{ai.meetingTitle || `회의록 #${ai.meetingId}`}</span>
                    <ArrowRight className="w-3.5 h-3.5 flex-shrink-0" />
                  </Link>
                </div>
              ))}
            </motion.div>
          )}
        </>
      )}
    </div>
  );
}