import { LayoutDashboard, ClipboardCheck, Calendar, BookOpen, Map, Settings, Menu, X, GraduationCap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useState } from 'react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'requirements', label: 'Requirements', icon: ClipboardCheck },
  { id: 'schedule', label: 'Schedule', icon: Calendar },
  { id: 'coursebank', label: 'Course Bank', icon: BookOpen },
  { id: 'planner', label: 'Planner', icon: Map },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export default function Sidebar() {
  const { state, dispatch } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activePage, darkMode } = state.settings;

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className={`fixed top-4 left-4 z-50 p-2.5 rounded-xl lg:hidden transition-colors
          ${darkMode ? 'bg-[#151922] text-[#f1f5f9] hover:bg-[#1b2130]' : 'bg-white text-[#0f172a] hover:bg-[#f1f5f9] shadow-sm'}
        `}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-40 w-[260px] flex flex-col transition-transform duration-300
          ${darkMode ? 'bg-[#0f1115] border-r border-[#1e2736]' : 'bg-white border-r border-[#e2e8f0]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center gap-3 px-6 h-16 border-b ${darkMode ? 'border-[#1e2736]' : 'border-[#e2e8f0]'}`}>
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${darkMode ? 'bg-[#3b82f6]/10' : 'bg-[#3b82f6]/10'}`}>
            <GraduationCap size={22} className="text-[#3b82f6]" />
          </div>
          <div>
            <span className="font-bold leading-tight" style={{ fontSize: '17px' }}>BearTracks</span>
            <span className={`block leading-tight ${darkMode ? 'text-[#64748b]' : 'text-[#475569]'}`} style={{ fontSize: '12px' }}>
              Degree Planner
            </span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          <p
            className={`font-semibold uppercase px-3 mb-3 ${darkMode ? 'text-[#475569]' : 'text-[#94a3b8]'}`}
            style={{ fontSize: '11px', letterSpacing: '0.1em' }}
          >
            Navigation
          </p>
          {NAV_ITEMS.map(item => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => {
                  dispatch({ type: 'SET_PAGE', payload: item.id });
                  setMobileOpen(false);
                }}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl font-medium transition-all duration-150
                  ${isActive
                    ? darkMode
                      ? 'bg-[#1b2130] text-[#f1f5f9] border-l-[3px] border-[#3b82f6]'
                      : 'bg-[#eff6ff] text-[#0f172a] border-l-[3px] border-[#3b82f6]'
                    : darkMode
                      ? 'text-[#64748b] hover:text-[#94a3b8] hover:bg-[#151922]'
                      : 'text-[#475569] hover:text-[#0f172a] hover:bg-[#f1f5f9]'
                  }
                `}
                style={{ fontSize: '14px' }}
              >
                <Icon size={18} strokeWidth={isActive ? 2 : 1.5} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className={`px-5 py-5 border-t ${darkMode ? 'border-[#1e2736]' : 'border-[#e2e8f0]'} space-y-4`}>
          <GpaDisplay />
          <UnitCounter />
        </div>
      </aside>
    </>
  );
}

function GpaDisplay() {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const courses = Object.values(state.courses).filter(c => c.grade && c.status === 'completed' && !c.isAP);

  const gradePoints = { 'A+': 4, 'A': 4, 'A-': 3.7, 'B+': 3.3, 'B': 3, 'B-': 2.7, 'C+': 2.3, 'C': 2, 'C-': 1.7, 'D+': 1.3, 'D': 1, 'D-': 0.7, 'F': 0 };

  let totalPoints = 0, totalUnits = 0;
  courses.forEach(c => {
    const gp = gradePoints[c.grade];
    if (gp !== undefined) {
      totalPoints += gp * c.units;
      totalUnits += c.units;
    }
  });

  const gpa = totalUnits > 0 ? (totalPoints / totalUnits).toFixed(2) : '—';

  return (
    <div className="flex items-center justify-between">
      <span className={`font-medium ${darkMode ? 'text-[#64748b]' : 'text-[#475569]'}`} style={{ fontSize: '12px' }}>
        Cumulative GPA
      </span>
      <span className={`font-mono font-bold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`} style={{ fontSize: '14px' }}>
        {gpa}
      </span>
    </div>
  );
}

function UnitCounter() {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const courses = Object.values(state.courses);

  const completed = courses.filter(c => c.status === 'completed').reduce((s, c) => s + c.units, 0);
  const inProgress = courses.filter(c => c.status === 'in-progress').reduce((s, c) => s + c.units, 0);
  const total = 120;
  const pct = Math.min(100, Math.round(((completed + inProgress) / total) * 100));

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className={`font-medium ${darkMode ? 'text-[#64748b]' : 'text-[#475569]'}`} style={{ fontSize: '12px' }}>
          Units Progress
        </span>
        <span className={`font-mono font-semibold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`} style={{ fontSize: '12px' }}>
          {Math.round(completed + inProgress)} / {total}
        </span>
      </div>
      <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#1b2130]' : 'bg-[#e2e8f0]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }}
        />
      </div>
    </div>
  );
}
