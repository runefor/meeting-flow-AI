import { AlertCircle, RefreshCw, Loader2 } from 'lucide-react';
export function CardSkeleton() {
  return (
    <div className="bg-white rounded-xl ring-1 ring-slate-200 shadow-sm p-5 animate-pulse">
      <div className="h-5 bg-slate-200 rounded w-3/4 mb-4" />
      <div className="flex gap-2 mb-4">
        <div className="h-4 bg-slate-100 rounded w-24" />
        <div className="h-4 bg-slate-100 rounded w-20" />
      </div>
      <div className="h-3 bg-slate-100 rounded w-full mb-2" />
      <div className="h-3 bg-slate-100 rounded w-5/6" />
    </div>
  );
}
export function ListSkeleton({ count = 4 }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={i} />
      ))}
    </div>
  );
}
export function InlineLoading({ label = '불러오는 중...' }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-slate-500">
      <Loader2 className="w-5 h-5 animate-spin" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
export function EmptyState({ icon: Icon, title, description, children }) {
  return (
    <div className="text-center py-16 px-4 bg-white rounded-2xl ring-1 ring-slate-200">
      {Icon && (
        <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-slate-50 flex items-center justify-center">
          <Icon className="w-7 h-7 text-slate-400" />
        </div>
      )}
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {description && <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">{description}</p>}
      {children && <div className="mt-6 flex justify-center">{children}</div>}
    </div>
  );
}
export function ErrorState({ title = '데이터를 불러오지 못했습니다', message, onRetry }) {
  return (
    <div className="text-center py-16 px-4 bg-white rounded-2xl ring-1 ring-red-100">
      <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-red-50 flex items-center justify-center">
        <AlertCircle className="w-7 h-7 text-red-500" />
      </div>
      <h3 className="text-lg font-semibold text-slate-900">{title}</h3>
      {message && <p className="mt-2 text-sm text-slate-500 max-w-md mx-auto leading-relaxed">{message}</p>}
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
        >
          <RefreshCw className="w-4 h-4" />
          다시 시도
        </button>
      )}
    </div>
  );
}