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
        className={`fixed top-3.5 left-4 z-50 p-2 rounded-lg md:hidden transition-colors
          ${darkMode ? 'bg-[#141414] text-[#e2e8f0] hover:bg-[#1e1e1e]' : 'bg-[#ede9e3] text-[#1a202c] hover:bg-[#e5e1db]'}
        `}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-40 w-60 flex flex-col transition-transform duration-300
          ${darkMode ? 'bg-[#0c0c0c] border-r border-[#1a1a1a]' : 'bg-[#eae6e0] border-r border-[#d6d3cd]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center gap-2.5 px-5 h-14 border-b ${darkMode ? 'border-[#1a1a1a]' : 'border-[#d6d3cd]'}`}>
          <div className={`w-7 h-7 rounded-lg flex items-center justify-center ${darkMode ? 'bg-[#60a5fa]/10' : 'bg-[#3b82f6]/10'}`}>
            <GraduationCap size={16} className="text-[#60a5fa]" />
          </div>
          <div>
            <span className="font-semibold text-sm tracking-tight">BearTracks</span>
            <span className={`block text-[10px] leading-none ${darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]'}`}>Degree Planner</span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-3 space-y-0.5">
          <p className={`text-[10px] font-medium uppercase tracking-wider px-3 mb-2 ${darkMode ? 'text-[#3a3a3a]' : 'text-[#b0aba3]'}`}>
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
                className={`w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-[13px] font-medium transition-all duration-150
                  ${isActive
                    ? darkMode
                      ? 'bg-[#1a1a1a] text-white shadow-sm shadow-black/20'
                      : 'bg-[#e0dbd4] text-[#1a202c] shadow-sm shadow-black/5'
                    : darkMode
                      ? 'text-[#6b7280] hover:text-[#9ca3af] hover:bg-[#141414]'
                      : 'text-[#78716c] hover:text-[#44403c] hover:bg-[#e5e1db]'
                  }
                `}
              >
                <Icon size={17} strokeWidth={isActive ? 2 : 1.5} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className={`px-4 py-4 border-t ${darkMode ? 'border-[#1a1a1a]' : 'border-[#d6d3cd]'} space-y-3`}>
          {/* GPA */}
          <GpaDisplay />
          {/* Unit counter */}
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
      <span className={`text-[11px] ${darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]'}`}>Cumulative GPA</span>
      <span className="text-sm font-mono font-semibold">{gpa}</span>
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
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className={`text-[11px] ${darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]'}`}>Units Progress</span>
        <span className="text-[11px] font-mono font-medium">{Math.round(completed + inProgress)} / {total}</span>
      </div>
      <div className={`h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }}
        />
      </div>
    </div>
  );
}
