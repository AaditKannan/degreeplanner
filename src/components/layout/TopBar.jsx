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
    <header className={`sticky top-0 z-30 h-16 flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 glass-card
      ${darkMode ? 'bg-[#09090b]/80 border-b border-[#27272a]' : 'bg-[#fafaf9]/80 border-b border-[#e4e4e7]'}
    `}>
      <div className="flex items-center gap-4 pl-12 lg:pl-0">
        <div>
          <h1 className="text-lg font-bold leading-tight">{PAGE_TITLES[activePage] || ''}</h1>
          <p className={`text-xs ${darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]'} hidden sm:block`}>
            {PAGE_DESCRIPTIONS[activePage] || ''}
          </p>
        </div>
        {currentSemester && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-lg hidden sm:inline-block
            ${darkMode ? 'bg-[#60a5fa]/10 text-[#60a5fa]' : 'bg-[#3b82f6]/10 text-[#3b82f6]'}
          `}>
            {currentSemester.name}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onQuickAdd}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-semibold transition-all
            ${darkMode
              ? 'bg-[#60a5fa] text-[#09090b] hover:bg-[#93c5fd] shadow-lg shadow-[#60a5fa]/20'
              : 'bg-[#3b82f6] text-white hover:bg-[#2563eb] shadow-lg shadow-[#3b82f6]/20'}
          `}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">Add Course</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className={`p-2.5 rounded-xl transition-colors
            ${darkMode ? 'hover:bg-[#27272a] text-[#71717a] hover:text-[#a1a1aa]' : 'hover:bg-[#f4f4f5] text-[#71717a] hover:text-[#3f3f46]'}
          `}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
