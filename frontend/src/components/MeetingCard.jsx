import { Link } from 'react-router-dom';
import { Calendar, Users, ArrowRight, Clock } from 'lucide-react';
import { formatDate, formatDateTime } from '@/types/meeting';
export default function MeetingCard({ meeting }) {
  const participants = Array.isArray(meeting.participants) ? meeting.participants : [];
  const visible = participants.slice(0, 3);
  const rest = participants.length - visible.length;
  return (
    <Link
      to={`/meetings/${meeting.id}`}
      className="group flex flex-col bg-white rounded-xl ring-1 ring-slate-200 shadow-sm p-5 transition-all duration-300 hover:-translate-y-0.5 hover:shadow-md hover:ring-[#4F46E5]/30"
    >
      <h3 className="text-base font-semibold text-slate-900 tracking-tight line-clamp-2 group-hover:text-[#4F46E5] transition-colors">
        {meeting.title || '제목 없음'}
      </h3>
      <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-slate-500">
        <span className="inline-flex items-center gap-1.5">
          <Calendar className="w-3.5 h-3.5" />
          {formatDate(meeting.meetingDate)}
        </span>
        <span className="inline-flex items-center gap-1.5">
          <Users className="w-3.5 h-3.5" />
          {participants.length}명
        </span>
      </div>
      {participants.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-1.5">
          {visible.map((p, i) => (
            <span key={i} className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-600 text-xs ring-1 ring-slate-100">
              {p}
            </span>
          ))}
          {rest > 0 && (
            <span className="px-2 py-0.5 rounded-md bg-slate-50 text-slate-400 text-xs ring-1 ring-slate-100">
              +{rest}
            </span>
          )}
        </div>
      )}
      {meeting.summary && (
        <p className="mt-3 text-sm text-slate-600 leading-relaxed line-clamp-2">{meeting.summary}</p>
      )}
      <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-400">
        <span className="inline-flex items-center gap-1.5">
          <Clock className="w-3.5 h-3.5" />
          {formatDateTime(meeting.createdAt, '생성일 미상')}
        </span>
        <ArrowRight className="w-4 h-4 text-slate-300 group-hover:text-[#4F46E5] group-hover:translate-x-0.5 transition-all" />
      </div>
    </Link>
  );
}