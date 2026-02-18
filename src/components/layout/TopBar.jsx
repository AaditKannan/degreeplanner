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
    <header className={`sticky top-0 z-30 flex items-center justify-between px-4 sm:px-6 lg:px-8 py-4 backdrop-blur-md
      ${darkMode ? 'bg-[#111]/90 border-b border-[#2a2a2a]' : 'bg-[#fafafa]/90 border-b border-[#e0e0e0]'}
    `}>
      <div className="flex items-center gap-4 pl-12 lg:pl-0 min-w-0">
        <div className="min-w-0">
          <div className="flex items-center gap-3">
            <h1 className={`text-xl font-bold leading-tight ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
              {PAGE_TITLES[activePage] || ''}
            </h1>
            {currentSemester && (
              <span className="text-[12px] font-medium px-2.5 py-1 rounded-full bg-[#e67e22]/10 text-[#e67e22] whitespace-nowrap">
                {currentSemester.name}
              </span>
            )}
          </div>
          <p className={`hidden sm:block text-[13px] mt-0.5 ${darkMode ? 'text-[#777]' : 'text-[#888]'}`}>
            {PAGE_DESCRIPTIONS[activePage] || ''}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          onClick={onQuickAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-[14px] font-semibold transition-all
            bg-[#e67e22] text-white hover:bg-[#d35400] shadow-sm"
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">Add Course</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className={`p-2.5 rounded-lg transition-colors
            ${darkMode ? 'hover:bg-[#222] text-[#777] hover:text-[#ccc]' : 'hover:bg-[#eee] text-[#888] hover:text-[#1a1a1a]'}
          `}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
