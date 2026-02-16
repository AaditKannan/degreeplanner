import { LayoutDashboard, ClipboardCheck, Calendar, BookOpen, Map, Settings, ChevronLeft, ChevronRight } from 'lucide-react';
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
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { activePage, darkMode } = state.settings;

  const bgClass = darkMode ? 'bg-[#0f0f0f] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]';
  const hoverClass = darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]';
  const activeClass = darkMode ? 'bg-[#1a1a1a] text-white' : 'bg-[#e5e1db] text-[#1a202c]';
  const textClass = darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]';

  return (
    <>
      {/* Mobile hamburger */}
      <button
        className={`fixed top-4 left-4 z-50 p-2 rounded-lg md:hidden ${bgClass} border`}
        onClick={() => setMobileOpen(!mobileOpen)}
      >
        <BookOpen size={20} />
      </button>

      {/* Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/50 z-40 md:hidden" onClick={() => setMobileOpen(false)} />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed left-0 top-0 h-full z-40 border-r transition-all duration-200 flex flex-col
          ${bgClass}
          ${collapsed ? 'w-16' : 'w-56'}
          ${mobileOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}
      >
        {/* Logo */}
        <div className={`flex items-center gap-3 px-4 h-16 border-b ${darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]'}`}>
          {!collapsed && (
            <span className="font-semibold text-lg tracking-tight">BearTracks</span>
          )}
          <button
            className={`ml-auto p-1 rounded ${hoverClass} hidden md:block`}
            onClick={() => setCollapsed(!collapsed)}
          >
            {collapsed ? <ChevronRight size={16} /> : <ChevronLeft size={16} />}
          </button>
        </div>

        {/* Nav items */}
        <nav className="flex-1 py-3 px-2 space-y-1">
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
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors
                  ${isActive ? activeClass : `${textClass} ${hoverClass}`}
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
              >
                <Icon size={18} />
                {!collapsed && <span>{item.label}</span>}
              </button>
            );
          })}
        </nav>

        {/* Unit counter */}
        {!collapsed && (
          <div className={`px-4 py-3 border-t ${darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]'}`}>
            <UnitCounter />
          </div>
        )}
      </aside>
    </>
  );
}

function UnitCounter() {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const courses = Object.values(state.courses);

  const completed = courses
    .filter(c => c.status === 'completed')
    .reduce((sum, c) => sum + c.units, 0);
  const inProgress = courses
    .filter(c => c.status === 'in-progress')
    .reduce((sum, c) => sum + c.units, 0);
  const total = 120;
  const pct = Math.min(100, Math.round(((completed + inProgress) / total) * 100));

  return (
    <div className="text-xs space-y-1.5">
      <div className="flex justify-between">
        <span className={darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}>Units</span>
        <span className="font-mono font-medium">{completed + inProgress} / {total}</span>
      </div>
      <div className={`h-1.5 rounded-full ${darkMode ? 'bg-[#1e1e1e]' : 'bg-[#d6d3cd]'}`}>
        <div
          className="h-full rounded-full bg-meche transition-all duration-500"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
