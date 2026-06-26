import { useEffect, useRef, useState } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import {
  format,
  addMonths,
  subMonths,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  parseISO,
} from 'date-fns';
import { ko } from 'date-fns/locale';
const WEEKDAYS = ['일', '월', '화', '수', '목', '금', '토'];
function safeParse(str) {
  try {
    const d = parseISO(str);
    return isNaN(d.getTime()) ? new Date() : d;
  } catch {
    return new Date();
  }
}
export default function DatePicker({ value, onChange, error }) {
  const [open, setOpen] = useState(false);
  const [viewMonth, setViewMonth] = useState(() => (value ? safeParse(value) : new Date(2026, 5, 1)));
  const ref = useRef(null);
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);
  useEffect(() => {
    if (value) setViewMonth(safeParse(value));
  }, [value]);
  const selected = value ? safeParse(value) : null;
  const today = new Date();
  const monthStart = startOfMonth(viewMonth);
  const monthEnd = endOfMonth(viewMonth);
  const gridStart = startOfWeek(monthStart, { weekStartsOn: 0 });
  const gridEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
  const days = eachDayOfInterval({ start: gridStart, end: gridEnd });
  const handleSelect = (day) => {
    onChange(format(day, 'yyyy-MM-dd'));
    setOpen(false);
  };
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border bg-white text-left outline-none transition ${
          error
            ? 'border-red-400 focus:ring-2 focus:ring-red-200'
            : 'border-slate-300 focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
        }`}
      >
        <span className={value ? 'text-slate-900' : 'text-slate-400'}>
          {value ? format(safeParse(value), 'yyyy년 M월 d일 (EEE)', { locale: ko }) : '날짜를 선택해 주세요'}
        </span>
        <Calendar className="w-5 h-5 text-slate-400 flex-shrink-0" />
      </button>
      {open && (
        <div className="absolute z-30 mt-2 w-full sm:w-[20rem] bg-white rounded-2xl shadow-xl ring-1 ring-slate-200 p-4">
          <div className="flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => setViewMonth((m) => subMonths(m, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="이전 달"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="text-sm font-semibold text-slate-900">
              {format(viewMonth, 'yyyy년 M월', { locale: ko })}
            </div>
            <button
              type="button"
              onClick={() => setViewMonth((m) => addMonths(m, 1))}
              className="w-8 h-8 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
              aria-label="다음 달"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <div className="grid grid-cols-7 mb-1">
            {WEEKDAYS.map((w, i) => (
              <div
                key={w}
                className={`text-center text-xs font-medium py-1 ${
                  i === 0 ? 'text-red-400' : i === 6 ? 'text-indigo-400' : 'text-slate-400'
                }`}
              >
                {w}
              </div>
            ))}
          </div>
          <div className="grid grid-cols-7 gap-0.5">
            {days.map((day) => {
              const inMonth = isSameMonth(day, viewMonth);
              const isSelected = selected && isSameDay(day, selected);
              const isToday = isSameDay(day, today);
              return (
                <button
                  key={day.toISOString()}
                  type="button"
                  onClick={() => handleSelect(day)}
                  className={`h-9 rounded-lg text-sm transition ${
                    isSelected
                      ? 'bg-[#4F46E5] text-white font-semibold'
                      : inMonth
                      ? 'text-slate-700 hover:bg-indigo-50'
                      : 'text-slate-300 hover:bg-slate-50'
                  } ${!isSelected && isToday ? 'ring-1 ring-[#4F46E5]/40' : ''}`}
                >
                  {format(day, 'd')}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}