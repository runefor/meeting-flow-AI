import { useEffect, useState } from 'react';
import { Outlet, Link, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { Home, Plus, List, Target, Menu, X } from 'lucide-react';
const NAV = [
  { to: '/', label: 'Home', icon: Home, match: (p) => p === '/' || p === '/Home' },
  { to: '/create', label: 'Create Meeting', icon: Plus, match: (p) => p.startsWith('/create') },
  { to: '/meetings', label: 'Meetings', icon: List, match: (p) => p.startsWith('/meetings') },
  { to: '/action-items', label: 'Action Items', icon: Target, match: (p) => p.startsWith('/action-items') },
];
function SidebarContent({ pathname, onNavigate }) {
  return (
    <div className="flex flex-col h-full">
      <div className="h-16 flex items-center px-6 border-b border-slate-100">
        <Link to="/" onClick={onNavigate} className="flex items-center gap-2">
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#4F46E5] text-white text-sm font-bold">MF</span>
          <span className="text-sm font-bold text-slate-900">MeetingFlow AI</span>
        </Link>
      </div>
      <nav className="flex-1 px-3 py-5 space-y-1">
        <p className="px-3 mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Workspace</p>
        {NAV.map((item) => {
          const active = item.match(pathname);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={onNavigate}
              className={`relative flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                active ? 'bg-indigo-50 text-[#4F46E5]' : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
              }`}
            >
              {active && <span className="absolute left-0 top-1.5 bottom-1.5 w-1 rounded-full bg-[#4F46E5]" />}
              <Icon className={`w-[18px] h-[18px] ${active ? 'text-[#4F46E5]' : 'text-slate-400'}`} />
              {item.label}
            </Link>
          );
        })}
      </nav>
      <div className="px-5 py-4 border-t border-slate-100">
        <div className="rounded-xl bg-gradient-to-br from-indigo-50 to-teal-50 ring-1 ring-slate-100 p-4">
          <p className="text-xs font-semibold text-slate-700">AI 회의록 정리</p>
          <p className="mt-1 text-[11px] text-slate-500 leading-relaxed">
            회의 원문을 입력하면 요약 · 결정사항 · 액션 아이템을 구조화합니다.
          </p>
        </div>
      </div>
    </div>
  );
}
export default function Layout({ currentPageName }) {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);
  const active = NAV.find((n) => n.match(location.pathname));
  const pageTitle = active ? active.label : 'MeetingFlow AI';
  const isCreate = location.pathname.startsWith('/create');
  return (
    <div className="min-h-screen bg-slate-50 overflow-x-hidden">
      {/* Desktop sidebar */}
      <aside className="hidden lg:block fixed inset-y-0 left-0 w-64 bg-white border-r border-slate-200 z-30">
        <SidebarContent pathname={location.pathname} />
      </aside>
      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="lg:hidden fixed inset-0 bg-slate-900/40 z-40"
              onClick={() => setMobileOpen(false)}
            />
            <motion.aside
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: 'tween', duration: 0.25 }}
              className="lg:hidden fixed inset-y-0 left-0 w-64 bg-white z-50 shadow-xl"
            >
              <button
                onClick={() => setMobileOpen(false)}
                className="absolute top-4 right-4 w-9 h-9 flex items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100"
                aria-label="메뉴 닫기"
              >
                <X className="w-5 h-5" />
              </button>
              <SidebarContent pathname={location.pathname} onNavigate={() => setMobileOpen(false)} />
            </motion.aside>
          </>
        )}
      </AnimatePresence>
      {/* Content */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <header className="sticky top-0 z-20 h-16 bg-white/90 backdrop-blur border-b border-slate-200">
          <div className="h-full px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden w-9 h-9 flex items-center justify-center rounded-lg text-slate-600 hover:bg-slate-100"
                aria-label="메뉴 열기"
              >
                <Menu className="w-5 h-5" />
              </button>
              <h1 className="text-base font-semibold text-slate-900 tracking-tight truncate">{pageTitle}</h1>
            </div>
            {!isCreate && (
              <Link
                to="/create"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#4F46E5] text-white text-sm font-semibold hover:bg-[#4338CA] active:scale-95 transition"
              >
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">회의록 생성</span>
                <span className="sm:hidden">생성</span>
              </Link>
            )}
          </div>
        </header>
        <main className="flex-1 px-4 sm:px-6 lg:px-8 py-6 lg:py-8">
          <div className="max-w-6xl mx-auto">
            <Outlet />
            <footer className="mt-12 pt-6 border-t border-slate-200 text-center text-xs text-slate-400">
              © 2026 MeetingFlow AI · 프론트엔드 데모 · 고투엑스코리아 포트폴리오
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}