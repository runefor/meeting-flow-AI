import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowLeft,
  Calendar,
  Users,
  Clock,
  Check,
  Target,
  Mail,
  FileText,
  Copy,
  ChevronDown,
  ChevronUp,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { getMeeting, ApiError } from '@/services/meetingApi';
import { ErrorState } from '@/components/StateViews';
import PriorityBadge from '@/components/PriorityBadge';
import StatusBadge from '@/components/StatusBadge';
import { formatDate, formatDateTime, formatDueDate } from '@/types/meeting';
function SectionCard({ icon: Icon, title, accent = 'indigo', children, count }) {
  const ring = accent === 'teal' ? 'bg-teal-50 text-[#0D9488]' : 'bg-indigo-50 text-[#4F46E5]';
  return (
    <section className="bg-white rounded-2xl ring-1 ring-slate-200 shadow-sm p-5 sm:p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${ring}`}>
          <Icon className="w-[18px] h-[18px]" />
        </div>
        <h3 className="text-base font-semibold text-slate-900 tracking-tight">{title}</h3>
        {typeof count === 'number' && (
          <span className="ml-auto text-xs font-semibold text-slate-400 bg-slate-50 px-2 py-1 rounded-md">
            {count}건
          </span>
        )}
      </div>
      {children}
    </section>
  );
}
function DetailSkeleton() {
  return (
    <div className="space-y-4 animate-pulse">
      <div className="h-9 bg-slate-200 rounded w-2/3" />
      <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-6 space-y-3">
        <div className="h-4 bg-slate-100 rounded w-1/3" />
        <div className="h-4 bg-slate-100 rounded w-1/2" />
      </div>
      <div className="bg-white rounded-2xl ring-1 ring-slate-200 p-6 space-y-3">
        <div className="h-4 bg-slate-100 rounded w-1/4" />
        <div className="h-3 bg-slate-100 rounded w-full" />
        <div className="h-3 bg-slate-100 rounded w-5/6" />
      </div>
    </div>
  );
}
export default function MeetingDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [meeting, setMeeting] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [notFound, setNotFound] = useState(false);
  const [copied, setCopied] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    setNotFound(false);
    try {
      const data = await getMeeting(id);
      setMeeting(data);
    } catch (err) {
      if (err instanceof ApiError && err.status === 404) {
        setNotFound(true);
      } else {
        setError(err.message);
      }
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
    // id 변경(새로고침 포함) 시 URL 의 id 로 재조회
  }, [id]);
  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(meeting?.followUpEmailDraft || '');
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };
  if (loading) return <DetailSkeleton />;
  if (notFound) {
    return (
      <div className="text-center py-20 px-4 bg-white rounded-2xl ring-1 ring-slate-200">
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-50 flex items-center justify-center">
          <AlertCircle className="w-7 h-7 text-slate-400" />
        </div>
        <h3 className="text-lg font-semibold text-slate-900">회의록을 찾을 수 없습니다</h3>
        <p className="mt-2 text-sm text-slate-500">
          요청하신 ID(<span className="font-mono">{id}</span>)의 회의록이 존재하지 않습니다.
        </p>
        <Link
          to="/meetings"
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          목록으로 돌아가기
        </Link>
      </div>
    );
  }
  if (error) {
    return (
      <div className="space-y-4">
        <button onClick={() => navigate('/meetings')} className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900">
          <ArrowLeft className="w-4 h-4" />
          목록으로
        </button>
        <ErrorState message={error} onRetry={fetchData} />
      </div>
    );
  }
  if (!meeting) return null;
  const participants = Array.isArray(meeting.participants) ? meeting.participants : [];
  const decisions = Array.isArray(meeting.decisions) ? meeting.decisions : [];
  const actionItems = Array.isArray(meeting.actionItems) ? meeting.actionItems : [];
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-5"
    >
      <button
        onClick={() => navigate('/meetings')}
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 hover:text-slate-900 transition-colors"
      >
        <ArrowLeft className="w-4 h-4" />
        목록으로
      </button>
      {/* Header / 기본 정보 */}
      <section className="bg-white rounded-2xl ring-1 ring-slate-200 shadow-sm p-5 sm:p-7">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-xs font-semibold ring-1 ring-indigo-100">
          <Zap className="w-3.5 h-3.5" />
          회의록 #{meeting.id}
        </span>
        <h1 className="mt-3 text-2xl font-bold text-slate-900 tracking-tight leading-snug">{meeting.title}</h1>
        <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="w-4 h-4" />
            {formatDate(meeting.meetingDate)}
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Users className="w-4 h-4" />
            참석자 {participants.length}명
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Clock className="w-4 h-4" />
            생성 {formatDateTime(meeting.createdAt)}
          </span>
        </div>
        {participants.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {participants.map((p, i) => (
              <span key={i} className="px-3 py-1 rounded-lg bg-slate-50 text-slate-700 text-sm ring-1 ring-slate-100">
                {p}
              </span>
            ))}
          </div>
        )}
      </section>
      {/* 요약 */}
      <SectionCard icon={FileText} title="요약" accent="indigo">
        {meeting.summary ? (
          <p className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap">{meeting.summary}</p>
        ) : (
          <p className="text-sm text-slate-400">요약 정보가 없습니다.</p>
        )}
      </SectionCard>
      {/* 결정사항 */}
      <SectionCard icon={Check} title="결정사항" accent="teal" count={decisions.length}>
        {decisions.length === 0 ? (
          <p className="text-sm text-slate-400">결정사항이 없습니다.</p>
        ) : (
          <ul className="space-y-2.5">
            {decisions.map((d, i) => (
              <li key={d.id ?? i} className="flex items-start gap-3 p-3 rounded-xl bg-slate-50">
                <span className="mt-0.5 w-5 h-5 rounded-full bg-teal-100 text-[#0D9488] flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3" />
                </span>
                <span className="text-sm text-slate-700 leading-relaxed">{d.content}</span>
              </li>
            ))}
          </ul>
        )}
      </SectionCard>
      {/* 액션 아이템 */}
      <SectionCard icon={Target} title="액션 아이템" accent="indigo" count={actionItems.length}>
        {actionItems.length === 0 ? (
          <p className="text-sm text-slate-400">액션 아이템이 없습니다.</p>
        ) : (
          <div className="space-y-3">
            {actionItems.map((ai, i) => (
              <div key={ai.id ?? i} className="p-4 rounded-xl ring-1 ring-slate-200">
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
                    담당자: {ai.owner || '미지정'}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5" />
                    마감: {formatDueDate(ai.dueDate)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
      {/* 후속 이메일 초안 */}
      <SectionCard icon={Mail} title="후속 이메일 초안" accent="teal">
        {meeting.followUpEmailDraft ? (
          <div>
            <div className="flex justify-end mb-3">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 active:scale-95 transition"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-green-600" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? '복사됨' : '복사'}
              </button>
            </div>
            <pre className="text-sm text-slate-700 leading-relaxed whitespace-pre-wrap font-sans bg-slate-50 rounded-xl p-4">
              {meeting.followUpEmailDraft}
            </pre>
          </div>
        ) : (
          <p className="text-sm text-slate-400">후속 이메일 초안이 없습니다.</p>
        )}
      </SectionCard>
      {/* 회의 원문 */}
      <SectionCard icon={FileText} title="회의 원문" accent="indigo">
        {meeting.transcript ? (
          <div>
            <pre
              className={`text-sm text-slate-600 leading-relaxed whitespace-pre-wrap font-sans bg-slate-50 rounded-xl p-4 overflow-hidden transition-all ${
                showTranscript ? '' : 'max-h-40'
              }`}
            >
              {meeting.transcript}
            </pre>
            <button
              onClick={() => setShowTranscript((s) => !s)}
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA]"
            >
              {showTranscript ? (
                <>
                  접기 <ChevronUp className="w-4 h-4" />
                </>
              ) : (
                <>
                  전체 보기 <ChevronDown className="w-4 h-4" />
                </>
              )}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-400">회의 원문이 없습니다.</p>
        )}
      </SectionCard>
      <p className="text-xs text-slate-400 text-center sm:text-right">
        이 화면은 <span className="font-mono">GET /api/meetings/{meeting.id}</span> 응답을 표시합니다.
        {meeting.updatedAt && <span className="ml-2">최종 수정: {formatDateTime(meeting.updatedAt)}</span>}
      </p>
    </motion.div>
  );
}