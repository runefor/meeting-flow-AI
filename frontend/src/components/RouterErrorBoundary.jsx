import { isRouteErrorResponse, useRouteError } from 'react-router-dom';
import { AlertTriangle, RefreshCw } from 'lucide-react';

function getMessage(error) {
  if (isRouteErrorResponse(error)) {
    return error.statusText || `HTTP ${error.status}`;
  }
  return error instanceof Error ? error.message : String(error);
}

export default function RouterErrorBoundary() {
  const error = useRouteError();

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center px-4">
      <div className="max-w-md w-full text-center">
        <div className="w-20 h-20 mx-auto mb-6 bg-red-100 rounded-full flex items-center justify-center">
          <AlertTriangle className="w-10 h-10 text-red-500" />
        </div>
        <h1 className="text-3xl font-bold text-slate-900 mb-4">화면을 불러오지 못했습니다</h1>
        <p className="text-slate-600 mb-2 leading-relaxed">새로고침 후 다시 확인해 주세요.</p>
        <p className="text-xs text-slate-400 mb-8 break-words">{getMessage(error)}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="inline-flex items-center justify-center gap-2 px-6 py-3 bg-slate-900 text-white text-sm font-semibold rounded-lg hover:bg-slate-700 transition-colors"
        >
          <RefreshCw className="w-4 h-4" />
          새로고침
        </button>
      </div>
    </div>
  );
}
