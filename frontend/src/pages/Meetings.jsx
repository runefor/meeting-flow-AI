import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, List, Search } from 'lucide-react';
import { getMeetings } from '@/services/meetingApi';
import MeetingCard from '@/components/MeetingCard';
import { ListSkeleton, EmptyState, ErrorState } from '@/components/StateViews';
export default function Meetings() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchInput, setSearchInput] = useState('');
  const [search, setSearch] = useState('');
  const isComposingRef = useRef(false);
  useEffect(() => {
    if (isComposingRef.current) return;
    const timer = setTimeout(() => setSearch(searchInput), 300);
    return () => clearTimeout(timer);
  }, [searchInput]);
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMeetings();
      const sorted = (Array.isArray(data) ? data : [])
        .slice()
        .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')));
      setMeetings(sorted);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return meetings;
    return meetings.filter((m) => {
      const inTitle = String(m.title || '').toLowerCase().includes(q);
      const inSummary = String(m.summary || '').toLowerCase().includes(q);
      const inPart = (Array.isArray(m.participants) ? m.participants : []).some((p) =>
        String(p).toLowerCase().includes(q)
      );
      return inTitle || inSummary || inPart;
    });
  }, [meetings, search]);
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">회의록 목록</h2>
          <p className="mt-1 text-sm text-slate-500">
            저장된 모든 회의록을 확인합니다. {!loading && !error && `(${meetings.length}건)`}
          </p>
        </div>
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            value={searchInput}
            onChange={(e) => setSearchInput(e.target.value)}
            onCompositionStart={() => {
              isComposingRef.current = true;
            }}
            onCompositionEnd={(e) => {
              isComposingRef.current = false;
              setSearchInput(e.currentTarget.value);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing && !isComposingRef.current) {
                setSearch(searchInput);
              }
            }}
            placeholder="제목 · 참석자 · 요약 검색"
            className="w-full sm:w-72 pl-9 pr-4 py-2.5 rounded-xl border border-slate-300 bg-white text-sm outline-none focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100"
          />
        </div>
      </div>
      {loading ? (
        <ListSkeleton count={4} />
      ) : error ? (
        <ErrorState message={error} onRetry={fetchData} />
      ) : meetings.length === 0 ? (
        <EmptyState
          icon={List}
          title="저장된 회의록이 없습니다"
          description="회의록을 생성하면 이곳에서 목록으로 확인할 수 있습니다."
        >
          <Link
            to="/create"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
          >
            <Plus className="w-4 h-4" />
            회의록 생성하기
          </Link>
        </EmptyState>
      ) : filtered.length === 0 ? (
        <EmptyState icon={Search} title="검색 결과가 없습니다" description={`"${search}" 에 해당하는 회의록을 찾지 못했습니다.`} />
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {filtered.map((m) => (
            <MeetingCard key={m.id} meeting={m} />
          ))}
        </motion.div>
      )}
    </div>
  );
}