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
          ${darkMode ? 'bg-[#1a1a1a] text-[#e8e8e8] hover:bg-[#222]' : 'bg-white text-[#1a1a1a] hover:bg-[#f5f5f5] shadow-sm'}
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
        className={`fixed left-0 top-0 h-full z-40 w-[240px] flex flex-col transition-transform duration-300
          ${darkMode ? 'bg-[#111]' : 'bg-white'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Logo area */}
        <div className={`flex items-center gap-2.5 px-5 h-16`}>
          <GraduationCap size={20} className="text-[#e67e22]" />
          <span className={`font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`} style={{ fontSize: '16px' }}>
            BearTracks
          </span>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3 px-3 space-y-0.5">
          <p
            className={`font-medium uppercase px-3 mb-2.5 ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}
            style={{ fontSize: '11px', letterSpacing: '0.08em' }}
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
                className={`w-full flex items-center gap-3 px-3 py-2 rounded-lg font-medium transition-all duration-150
                  ${isActive
                    ? darkMode
                      ? 'bg-[#e67e22]/10 text-[#e67e22]'
                      : 'bg-[#e67e22]/10 text-[#e67e22]'
                    : darkMode
                      ? 'text-[#666] hover:text-[#999] hover:bg-[#1a1a1a]'
                      : 'text-[#666] hover:text-[#1a1a1a] hover:bg-[#f5f5f5]'
                  }
                `}
                style={{ fontSize: '13px' }}
              >
                <Icon size={17} strokeWidth={isActive ? 2 : 1.5} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Bottom section */}
        <div className={`px-5 py-4 border-t ${darkMode ? 'border-[#2a2a2a]' : 'border-[#e5e5e5]'} space-y-3`}>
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
      <span className={`font-medium ${darkMode ? 'text-[#999]' : 'text-[#666]'}`} style={{ fontSize: '11px' }}>
        Cumulative GPA
      </span>
      <span className={`font-mono font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`} style={{ fontSize: '13px' }}>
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
        <span className={`font-medium ${darkMode ? 'text-[#999]' : 'text-[#666]'}`} style={{ fontSize: '11px' }}>
          Units Progress
        </span>
        <span className={`font-mono font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`} style={{ fontSize: '11px' }}>
          {Math.round(completed + inProgress)} / {total}
        </span>
      </div>
      <div className={`h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#222]' : 'bg-[#e5e5e5]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, background: 'linear-gradient(90deg, #e67e22, #d35400)' }}
        />
      </div>
    </div>
  );
}
