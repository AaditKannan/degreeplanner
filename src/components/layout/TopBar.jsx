import { Plus, Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';

const PAGE_TITLES = {
  dashboard: 'Dashboard',
  requirements: 'Requirements',
  schedule: 'Schedule',
  coursebank: 'Course Bank',
  planner: 'Planner',
  settings: 'Settings',
};

const PAGE_DESCRIPTIONS = {
  dashboard: 'Track your academic progress at a glance',
  requirements: 'Monitor degree requirements and audit',
  schedule: 'View your weekly class schedule',
  coursebank: 'Browse and manage all your courses',
  planner: 'Plan courses across semesters',
  settings: 'Customize your experience',
};

export default function TopBar({ onQuickAdd }) {
  const { state, dispatch } = useApp();
  const { darkMode, activePage } = state.settings;

  const currentSemester = state.currentSemesterId
    ? state.semesters[state.currentSemesterId]
    : null;

  return (
    <header className={`sticky top-0 z-30 h-16 flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 backdrop-blur-md
      ${darkMode ? 'bg-[#0f1115]/80 border-b border-[#1e2736]' : 'bg-[#f8fafc]/80 border-b border-[#e2e8f0]'}
    `}>
      <div className="flex items-center gap-4 pl-12 lg:pl-0">
        <div>
          <h1 className={`text-2xl font-bold leading-tight ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>
            {PAGE_TITLES[activePage] || ''}
          </h1>
          <p
            className={`hidden sm:block ${darkMode ? 'text-[#64748b]' : 'text-[#475569]'}`}
            style={{ fontSize: '13px' }}
          >
            {PAGE_DESCRIPTIONS[activePage] || ''}
          </p>
        </div>
        {currentSemester && (
          <span
            className="font-medium px-2.5 py-1 rounded-full hidden sm:inline-block bg-[#3b82f6]/10 text-[#3b82f6]"
            style={{ fontSize: '12px' }}
          >
            {currentSemester.name}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onQuickAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-xl font-semibold transition-all
            bg-[#3b82f6] text-white hover:bg-[#2563eb] shadow-lg shadow-[#3b82f6]/20"
          style={{ fontSize: '14px' }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">Add Course</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className={`p-2.5 rounded-xl transition-colors
            ${darkMode ? 'hover:bg-[#1b2130] text-[#64748b] hover:text-[#94a3b8]' : 'hover:bg-[#f1f5f9] text-[#475569] hover:text-[#0f172a]'}
          `}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
