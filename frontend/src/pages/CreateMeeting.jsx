import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Plus, X, Loader2, AlertCircle, Zap, Users, FileText, Calendar } from 'lucide-react';
import { createMeeting, ApiError } from '@/services/meetingApi';
import DatePicker from '@/components/DatePicker';
const SAMPLE_TRANSCRIPT = [
  '김민수: 오늘은 VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의를 시작하겠습니다. 먼저 핵심 기능 범위부터 정리하시죠.',
  '이서연: 1차 MVP는 회의 원문을 입력받아 요약, 결정사항, 액션 아이템, 후속 이메일 초안을 생성하는 데까지로 한정하는 게 좋겠습니다.',
  '박지훈: 동의합니다. 음성 STT나 파일 업로드는 2차 스코프로 미루고, 우선 텍스트 입력 기반으로만 진행하시죠.',
  '최유진: 프론트엔드는 좌측 사이드바 기반의 B2B SaaS 대시보드로 구성하고, 생성/목록/상세 화면을 먼저 완성하겠습니다.',
  '이서연: 백엔드 엔드포인트는 POST /api/meetings, GET /api/meetings, GET /api/meetings/{id} 세 개로 고정합시다.',
  '김민수: 액션 아이템에는 우선순위와 상태, 담당자, 마감일을 포함하고, 마감일은 없을 수도 있으니 null 처리에 유의해 주세요.',
  '박지훈: 후속 이메일 초안은 참석자 전체에게 공유하는 형식으로 자동 생성되도록 하겠습니다.',
  '최유진: 다음 회의 전까지 프론트엔드 데모 화면과 API 연동을 마무리하고 공유드리겠습니다.',
  '김민수: 좋습니다. 그럼 6월 말까지 MVP 데모를 완성하는 것을 목표로 하겠습니다. 수고하셨습니다.',
].join('\n');
const SAMPLE = {
  title: 'VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의 (보완판)',
  meetingDate: '2026-06-26',
  participants: ['김민수', '이서연', '박지훈', '최유진'],
  transcript: SAMPLE_TRANSCRIPT,
};
const FIELD_LABELS = {
  title: '회의 제목',
  meetingDate: '회의 날짜',
  participants: '참석자',
  transcript: '회의 원문',
};
function FieldError({ message }) {
  if (!message) return null;
  return (
    <p className="mt-1.5 flex items-center gap-1.5 text-xs text-red-600">
      <AlertCircle className="w-3.5 h-3.5" />
      {message}
    </p>
  );
}
export default function CreateMeeting() {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [meetingDate, setMeetingDate] = useState('');
  const [participants, setParticipants] = useState([]);
  const [participantInput, setParticipantInput] = useState('');
  const [transcript, setTranscript] = useState('');
  const [errors, setErrors] = useState({});
  const [generalError, setGeneralError] = useState(null);
  const [loading, setLoading] = useState(false);
  const fillSample = () => {
    setTitle(SAMPLE.title);
    setMeetingDate(SAMPLE.meetingDate);
    setParticipants([...SAMPLE.participants]);
    setTranscript(SAMPLE.transcript);
    setParticipantInput('');
    setErrors({});
    setGeneralError(null);
  };
  const clearAll = () => {
    setTitle('');
    setMeetingDate('');
    setParticipants([]);
    setParticipantInput('');
    setTranscript('');
    setErrors({});
    setGeneralError(null);
  };
  const addParticipant = () => {
    const v = participantInput.trim();
    if (!v) return;
    if (participants.includes(v)) {
      setParticipantInput('');
      return;
    }
    setParticipants((prev) => [...prev, v]);
    setParticipantInput('');
    setErrors((e) => ({ ...e, participants: undefined }));
  };
  const removeParticipant = (name) => {
    setParticipants((prev) => prev.filter((p) => p !== name));
  };
  const validate = () => {
    const next = {};
    if (!title.trim()) next.title = '회의 제목을 입력해 주세요.';
    if (!meetingDate) next.meetingDate = '회의 날짜를 선택해 주세요.';
    if (participants.length === 0) next.participants = '참석자를 1명 이상 추가해 주세요.';
    if (!transcript.trim()) next.transcript = '회의 원문을 입력해 주세요.';
    return next;
  };
  const handleSubmit = async () => {
    setGeneralError(null);
    const v = validate();
    if (Object.keys(v).length > 0) {
      setErrors(v);
      return;
    }
    setErrors({});
    const payload = {
      title: title.trim(),
      meetingDate,
      participants,
      transcript: transcript.trim(),
    };
    setLoading(true);
    try {
      const created = await createMeeting(payload);
      const newId = created && (created.id ?? created.meetingId);
      if (newId == null) {
        setGeneralError('회의록은 생성되었지만 응답에서 id를 확인하지 못했습니다.');
        return;
      }
      navigate(`/meetings/${newId}`);
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setErrors(err.fieldErrors);
        setGeneralError(err.message || '입력값을 다시 확인해 주세요.');
      } else {
        setGeneralError(err.message || '회의록 생성에 실패했습니다.');
      }
    } finally {
      setLoading(false);
    }
  };
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h2 className="text-xl font-bold text-slate-900 tracking-tight">회의록 생성</h2>
          <p className="mt-1 text-sm text-slate-500">
            회의 정보를 입력하면 백엔드가 요약 · 결정사항 · 액션 아이템 · 후속 이메일 초안을 생성합니다.
          </p>
        </div>
        <button
          onClick={fillSample}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-teal-50 text-[#0D9488] text-sm font-semibold ring-1 ring-teal-100 hover:bg-teal-100 active:scale-95 transition"
        >
          <Zap className="w-4 h-4" />
          샘플 채우기
        </button>
      </div>
      {generalError && (
        <div className="flex items-start gap-3 p-4 rounded-xl bg-red-50 ring-1 ring-red-200">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm text-red-700">{generalError}</div>
        </div>
      )}
      <div role="form" aria-label="회의록 생성 폼" className="bg-white rounded-2xl ring-1 ring-slate-200 shadow-sm p-5 sm:p-7 space-y-6">
        {/* Title */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
            <FileText className="w-4 h-4 text-slate-400" />
            {FIELD_LABELS.title}
            <span className="text-red-500">*</span>
          </label>
          <input
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              if (errors.title) setErrors((er) => ({ ...er, title: undefined }));
            }}
            placeholder="예) VibeX 기반 AI 회의록 정리 서비스 MVP 개발 회의"
            className={`w-full px-4 py-3 rounded-xl border bg-white outline-none transition ${
              errors.title
                ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
            }`}
          />
          <FieldError message={errors.title} />
        </div>
        {/* Meeting date */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
            <Calendar className="w-4 h-4 text-slate-400" />
            {FIELD_LABELS.meetingDate}
            <span className="text-red-500">*</span>
          </label>
          <DatePicker
            value={meetingDate}
            onChange={(v) => {
              setMeetingDate(v);
              if (errors.meetingDate) setErrors((er) => ({ ...er, meetingDate: undefined }));
            }}
            error={!!errors.meetingDate}
          />
          <FieldError message={errors.meetingDate} />
        </div>
        {/* Participants */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
            <Users className="w-4 h-4 text-slate-400" />
            {FIELD_LABELS.participants}
            <span className="text-red-500">*</span>
          </label>
          <div
            className={`w-full px-3 py-2.5 rounded-xl border bg-white transition ${
              errors.participants ? 'border-red-400' : 'border-slate-300 focus-within:border-[#4F46E5] focus-within:ring-2 focus-within:ring-indigo-100'
            }`}
          >
            {participants.length > 0 && (
              <div className="flex flex-wrap gap-2 mb-2">
                {participants.map((p) => (
                  <span
                    key={p}
                    className="inline-flex items-center gap-1.5 pl-3 pr-2 py-1 rounded-lg bg-indigo-50 text-[#4F46E5] text-sm font-medium ring-1 ring-indigo-100"
                  >
                    {p}
                    <button
                      type="button"
                      onClick={() => removeParticipant(p)}
                      className="w-4 h-4 flex items-center justify-center rounded hover:bg-indigo-100"
                      aria-label={`${p} 삭제`}
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={participantInput}
                onChange={(e) => setParticipantInput(e.target.value)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ',') && !e.nativeEvent.isComposing) {
                    e.preventDefault();
                    addParticipant();
                  }
                }}
                placeholder="참석자 이름 입력 후 Enter"
                className="flex-1 px-1 py-1.5 outline-none text-sm bg-transparent"
              />
              <button
                type="button"
                onClick={addParticipant}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-slate-100 text-slate-700 text-xs font-semibold hover:bg-slate-200 active:scale-95 transition"
              >
                <Plus className="w-3.5 h-3.5" />
                추가
              </button>
            </div>
          </div>
          <FieldError message={errors.participants} />
        </div>
        {/* Transcript */}
        <div>
          <label className="flex items-center gap-2 text-sm font-semibold text-slate-800 mb-2">
            <FileText className="w-4 h-4 text-slate-400" />
            {FIELD_LABELS.transcript}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={transcript}
            onChange={(e) => {
              setTranscript(e.target.value);
              if (errors.transcript) setErrors((er) => ({ ...er, transcript: undefined }));
            }}
            rows={10}
            placeholder="회의 원문 텍스트를 붙여넣어 주세요."
            className={`w-full px-4 py-3 rounded-xl border bg-white outline-none transition resize-y leading-relaxed text-sm ${
              errors.transcript
                ? 'border-red-400 focus:ring-2 focus:ring-red-200'
                : 'border-slate-300 focus:border-[#4F46E5] focus:ring-2 focus:ring-indigo-100'
            }`}
          />
          <div className="mt-1.5 flex items-center justify-between">
            <FieldError message={errors.transcript} />
            <span className="ml-auto text-xs text-slate-400">{transcript.length.toLocaleString('ko-KR')}자</span>
          </div>
        </div>
        <div className="pt-2 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-3 border-t border-slate-100">
          <button
            onClick={clearAll}
            disabled={loading}
            className="px-5 py-3 rounded-xl text-slate-600 text-sm font-semibold hover:bg-slate-50 active:scale-95 transition disabled:opacity-50"
          >
            초기화
          </button>
          <button
            onClick={handleSubmit}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                AI 분석 요청 중...
              </>
            ) : (
              <>
                <Zap className="w-4 h-4" />
                회의록 생성하기
              </>
            )}
          </button>
        </div>
      </div>
      <p className="text-xs text-slate-400 text-center sm:text-right">
        생성 요청은 <span className="font-mono">POST /api/meetings</span> 로 전송됩니다.
      </p>
    </motion.div>
  );
}