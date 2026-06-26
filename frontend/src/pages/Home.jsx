import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, List, Target, ArrowRight, FileText, Zap, Check, Eye, TrendingUp, Users, Calendar } from 'lucide-react';
import { getMeetings } from '@/services/meetingApi';
import MeetingCard from '@/components/MeetingCard';
import { CardSkeleton, EmptyState, ErrorState } from '@/components/StateViews';
import { formatDate } from '@/types/meeting';
const STEPS = [
  {
    n: '01',
    title: '회의 원문 입력',
    desc: '제목, 날짜, 참석자, 회의 원문 텍스트를 입력합니다.',
  },
  {
    n: '02',
    title: 'AI 분석 요청',
    desc: '백엔드에 분석을 요청하고 처리 상태를 표시합니다.',
  },
  {
    n: '03',
    title: '구조화 결과 저장',
    desc: '요약 · 결정사항 · 액션 아이템 · 이메일 초안으로 저장합니다.',
  },
  {
    n: '04',
    title: '목록 / 상세 재조회',
    desc: '저장된 회의록을 목록과 상세 화면에서 다시 조회합니다.',
  },
];
const QUICK_ACTIONS = [
  { to: '/create', icon: Plus, title: '회의록 생성하기', desc: '새 회의 원문을 입력하고 분석을 요청합니다.', tone: 'indigo' },
  { to: '/meetings', icon: List, title: '저장된 회의록 보기', desc: '저장된 모든 회의록을 목록에서 확인합니다.', tone: 'teal' },
  { to: '/action-items', icon: Target, title: '액션 아이템', desc: '모든 회의의 할 일을 한곳에서 모아봅니다.', tone: 'slate' },
];
function Stat({ icon: Icon, label, value, loading }) {
  return (
    <div className="bg-white rounded-xl ring-1 ring-slate-200 shadow-sm p-5">
      <div className="flex items-center gap-2 text-slate-400 text-xs font-medium">
        <Icon className="w-4 h-4" />
        {label}
      </div>
      {loading ? (
        <div className="mt-3 h-7 w-16 bg-slate-100 rounded animate-pulse" />
      ) : (
        <div className="mt-2 text-2xl font-bold text-slate-900 tracking-tight">{value}</div>
      )}
    </div>
  );
}
export default function Home() {
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getMeetings();
      setMeetings(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    fetchData();
  }, []);
  const totalParticipants = new Set();
  meetings.forEach((m) => (Array.isArray(m.participants) ? m.participants : []).forEach((p) => totalParticipants.add(p)));
  const latest = meetings
    .slice()
    .sort((a, b) => String(b.meetingDate || '').localeCompare(String(a.meetingDate || '')))[0];
  const recent = meetings
    .slice()
    .sort((a, b) => String(b.createdAt || '').localeCompare(String(a.createdAt || '')))
    .slice(0, 4);
  return (
    <div className="space-y-8">
      {/* Mini hero */}
      <section className="relative overflow-hidden bg-white rounded-2xl ring-1 ring-slate-200 shadow-sm">
        <div className="pointer-events-none absolute -right-20 -top-20 w-72 h-72 bg-indigo-100/50 rounded-full blur-3xl" />
        <div className="pointer-events-none absolute right-24 bottom-0 w-44 h-44 bg-teal-100/40 rounded-full blur-3xl" />
        <div className="relative grid lg:grid-cols-2 gap-8 p-6 sm:p-8 lg:p-10 items-center">
          <div className="text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-indigo-50 text-[#4F46E5] text-xs font-semibold ring-1 ring-indigo-100">
              <Zap className="w-3.5 h-3.5" />
              AI 회의록 정리
            </span>
            <h1 className="mt-4 text-3xl md:text-4xl font-bold text-slate-900 tracking-tight">MeetingFlow AI</h1>
            <p className="mt-4 text-base text-slate-600 leading-relaxed max-w-xl mx-auto md:mx-0">
              회의 원문을 입력하면 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 자동으로 구조화하는 AI 회의록 정리 서비스입니다.
            </p>
            <div className="mt-7 flex flex-col sm:flex-row gap-3 justify-center md:justify-start">
              <Link
                to="/create"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
              >
                <Plus className="w-4 h-4" />
                회의록 생성하기
              </Link>
              <Link
                to="/meetings"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white text-[#4F46E5] text-sm font-semibold ring-1 ring-[#4F46E5]/30 hover:bg-indigo-50 active:scale-95 transition"
              >
                <Eye className="w-4 h-4" />
                저장된 회의록 보기
              </Link>
            </div>
          </div>
          <div className="hidden lg:flex min-h-72 rounded-2xl bg-gradient-to-br from-indigo-50 via-white to-teal-50 ring-1 ring-slate-200 items-center justify-center p-8">
            <div className="w-full max-w-sm rounded-2xl bg-white/80 ring-1 ring-slate-200 shadow-sm p-6 space-y-4">
              <div className="h-3 w-24 rounded bg-indigo-200" />
              <div className="space-y-2">
                <div className="h-3 rounded bg-slate-200" />
                <div className="h-3 w-5/6 rounded bg-slate-200" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="h-20 rounded-xl bg-teal-50 ring-1 ring-teal-100" />
                <div className="h-20 rounded-xl bg-indigo-50 ring-1 ring-indigo-100" />
              </div>
            </div>
          </div>
        </div>
      </section>
      {/* Stats */}
      <section className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Stat icon={TrendingUp} label="총 회의록" value={`${meetings.length}건`} loading={loading} />
        <Stat icon={Users} label="누적 참석자" value={`${totalParticipants.size}명`} loading={loading} />
        <Stat
          icon={Calendar}
          label="최근 회의"
          value={latest ? formatDate(latest.meetingDate) : '없음'}
          loading={loading}
        />
      </section>
      {/* Recent meetings */}
      <section>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900 tracking-tight">최근 회의록</h2>
            <p className="text-sm text-slate-500 mt-0.5">최근에 저장된 회의록을 확인합니다.</p>
          </div>
          <Link to="/meetings" className="inline-flex items-center gap-1 text-sm font-semibold text-[#4F46E5] hover:text-[#4338CA]">
            전체 보기
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <CardSkeleton />
            <CardSkeleton />
          </div>
        ) : error ? (
          <ErrorState message={error} onRetry={fetchData} />
        ) : recent.length === 0 ? (
          <EmptyState
            icon={FileText}
            title="아직 저장된 회의록이 없습니다"
            description="첫 회의록을 생성하면 이곳에 표시됩니다."
          >
            <Link
              to="/create"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
            >
              <Plus className="w-4 h-4" />
              회의록 생성하기
            </Link>
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {recent.map((m) => (
              <MeetingCard key={m.id} meeting={m} />
            ))}
          </div>
        )}
      </section>
      {/* Demo flow */}
      <section className="bg-slate-900 rounded-2xl p-6 sm:p-8 lg:p-10 overflow-hidden">
        <div className="text-center md:text-left">
          <h2 className="text-xl md:text-2xl font-bold text-white tracking-tight">데모 흐름</h2>
          <p className="mt-2 text-sm text-slate-400 leading-relaxed">
            회의 원문 입력부터 구조화 결과 재조회까지, 4단계로 완성되는 회의록 정리 흐름입니다.
          </p>
        </div>
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STEPS.map((step, i) => (
            <motion.div
              key={step.n}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.3, delay: i * 0.08 }}
              className="bg-slate-800/60 rounded-xl ring-1 ring-white/5 overflow-hidden"
            >
              <div className="aspect-video w-full bg-gradient-to-br from-slate-700 to-slate-900 flex items-center justify-center">
                <span className="text-4xl font-bold text-white/20">{step.n}</span>
              </div>
              <div className="p-4">
                <div className="text-2xl font-bold text-[#818CF8] tracking-tight">{step.n}</div>
                <h3 className="mt-1 text-sm font-semibold text-white">{step.title}</h3>
                <p className="mt-1.5 text-xs text-slate-400 leading-relaxed">{step.desc}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>
      {/* Quick actions */}
      <section>
        <h2 className="text-lg font-semibold text-slate-900 tracking-tight mb-4">바로가기</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {QUICK_ACTIONS.map((a) => {
            const Icon = a.icon;
            const toneBg =
              a.tone === 'indigo' ? 'bg-indigo-50' : a.tone === 'teal' ? 'bg-teal-50' : 'bg-slate-100';
            const toneText =
              a.tone === 'indigo' ? 'text-[#4F46E5]' : a.tone === 'teal' ? 'text-[#0D9488]' : 'text-slate-600';
            return (
              <Link
                key={a.to}
                to={a.to}
                className="group bg-white rounded-xl ring-1 ring-slate-200 shadow-sm p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className={`w-12 h-12 rounded-xl ${toneBg} flex items-center justify-center`}>
                  <Icon className={`w-6 h-6 ${toneText}`} />
                </div>
                <h3 className="mt-4 text-base font-semibold text-slate-900 tracking-tight">{a.title}</h3>
                <p className="mt-1.5 text-sm text-slate-500 leading-relaxed">{a.desc}</p>
                <div className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-[#4F46E5]">
                  이동하기
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </section>
    </div>
  );
}