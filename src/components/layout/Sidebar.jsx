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
          ${darkMode ? 'bg-[#18181b] text-[#e4e4e7] hover:bg-[#27272a]' : 'bg-white text-[#1c1917] hover:bg-[#f4f4f5] shadow-sm'}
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
        className={`fixed left-0 top-0 h-full z-40 w-64 flex flex-col transition-transform duration-300
          ${darkMode ? 'bg-[#09090b] border-r border-[#27272a]' : 'bg-white border-r border-[#e4e4e7]'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center gap-3 px-6 h-16 border-b ${darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]'}`}>
          <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${darkMode ? 'bg-[#60a5fa]/10' : 'bg-[#3b82f6]/10'}`}>
            <GraduationCap size={20} className="text-[#60a5fa]" />
          </div>
          <div>
            <span className="font-bold text-base tracking-tight">BearTracks</span>
            <span className={`block text-xs leading-tight ${darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Degree Planner</span>
          </div>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-4 px-3 space-y-1">
          <p className={`text-[11px] font-semibold uppercase tracking-widest px-3 mb-3 ${darkMode ? 'text-[#3f3f46]' : 'text-[#a1a1aa]'}`}>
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                  ${isActive
                    ? darkMode
                      ? 'bg-[#27272a] text-white shadow-sm'
                      : 'bg-[#f4f4f5] text-[#09090b] shadow-sm'
                    : darkMode
                      ? 'text-[#71717a] hover:text-[#a1a1aa] hover:bg-[#18181b]'
                      : 'text-[#71717a] hover:text-[#3f3f46] hover:bg-[#f4f4f5]'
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
        <div className={`px-5 py-5 border-t ${darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]'} space-y-4`}>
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
      <span className={`text-xs font-medium ${darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Cumulative GPA</span>
      <span className="text-sm font-mono font-bold">{gpa}</span>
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
        <span className={`text-xs font-medium ${darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]'}`}>Units Progress</span>
        <span className="text-xs font-mono font-semibold">{Math.round(completed + inProgress)} / {total}</span>
      </div>
      <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#27272a]' : 'bg-[#e4e4e7]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa)' }}
        />
      </div>
    </div>
  );
}
