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
    <header className={`sticky top-0 z-30 h-14 flex items-center justify-between px-4 sm:px-6 md:px-8 lg:px-10 backdrop-blur-md
      ${darkMode ? 'bg-[#111]/90 border-b border-[#2a2a2a]' : 'bg-[#fafafa]/90 border-b border-[#e5e5e5]'}
    `}>
      <div className="flex items-center gap-4 pl-12 lg:pl-0">
        <div>
          <h1 className={`font-semibold leading-tight ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}
            style={{ fontSize: '20px' }}
          >
            {PAGE_TITLES[activePage] || ''}
          </h1>
          <p
            className={`hidden sm:block ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}
            style={{ fontSize: '13px' }}
          >
            {PAGE_DESCRIPTIONS[activePage] || ''}
          </p>
        </div>
        {currentSemester && (
          <span
            className="font-medium px-2.5 py-1 rounded-full hidden sm:inline-block bg-[#e67e22]/10 text-[#e67e22]"
            style={{ fontSize: '12px' }}
          >
            {currentSemester.name}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onQuickAdd}
          className="flex items-center gap-2 px-4 py-2 rounded-lg font-semibold transition-all
            bg-[#e67e22] text-white hover:bg-[#d35400] shadow-sm"
          style={{ fontSize: '14px' }}
        >
          <Plus size={16} strokeWidth={2.5} />
          <span className="hidden sm:inline">Add Course</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className={`p-2.5 rounded-lg transition-colors
            ${darkMode ? 'hover:bg-[#222] text-[#666] hover:text-[#999]' : 'hover:bg-[#f5f5f5] text-[#999] hover:text-[#1a1a1a]'}
          `}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
