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
        className={`fixed top-4 left-4 z-50 p-2.5 rounded-lg lg:hidden transition-colors
          ${darkMode ? 'bg-[#1a1a1a] text-[#e8e8e8] hover:bg-[#222]' : 'bg-white text-[#1a1a1a] hover:bg-[#f5f5f5] shadow-md'}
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
        className={`fixed left-0 top-0 h-full z-40 w-[260px] flex flex-col transition-transform duration-300 border-r
          ${darkMode ? 'bg-[#141414] border-[#2a2a2a]' : 'bg-white border-[#e0e0e0] shadow-sm'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center gap-3 px-6 h-[64px] border-b ${darkMode ? 'border-[#2a2a2a]' : 'border-[#e0e0e0]'}`}>
          <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${darkMode ? 'bg-[#e67e22]/15' : 'bg-[#e67e22]/10'}`}>
            <GraduationCap size={20} className="text-[#e67e22]" />
          </div>
          <div>
            <span className={`font-bold text-[16px] leading-tight block ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
              BearTracks
            </span>
            <span className={`text-[11px] leading-tight block ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>
              Degree Planner
            </span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          <p
            className={`font-semibold uppercase px-3 mb-3 tracking-wider ${darkMode ? 'text-[#555]' : 'text-[#aaa]'}`}
            style={{ fontSize: '10px' }}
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[14px] font-medium transition-all duration-150
                  ${isActive
                    ? darkMode
                      ? 'bg-[#e67e22]/12 text-[#e67e22]'
                      : 'bg-[#e67e22]/8 text-[#d35400]'
                    : darkMode
                      ? 'text-[#888] hover:text-[#ccc] hover:bg-[#1a1a1a]'
                      : 'text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5]'
                  }
                `}
              >
                <Icon size={18} strokeWidth={isActive ? 2 : 1.5} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className={`px-5 py-5 border-t ${darkMode ? 'border-[#2a2a2a]' : 'border-[#e0e0e0]'} space-y-4`}>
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
      <span className={`text-[12px] font-medium ${darkMode ? 'text-[#888]' : 'text-[#777]'}`}>
        Cumulative GPA
      </span>
      <span className={`font-mono font-bold text-[15px] ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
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
        <span className={`text-[12px] font-medium ${darkMode ? 'text-[#888]' : 'text-[#777]'}`}>
          Units Progress
        </span>
        <span className={`font-mono font-semibold text-[12px] ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
          {Math.round(completed + inProgress)} / {total}
        </span>
      </div>
      <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#222]' : 'bg-[#e5e5e5]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #e67e22, #d35400)' }}
        />
      </div>
    </div>
  );
}
