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

export default function TopBar({ onQuickAdd }) {
  const { state, dispatch } = useApp();
  const { darkMode, activePage } = state.settings;

  const currentSemester = state.currentSemesterId
    ? state.semesters[state.currentSemesterId]
    : null;

  return (
    <header className={`sticky top-0 z-30 h-14 flex items-center justify-between px-5 md:px-8 backdrop-blur-md
      ${darkMode ? 'bg-[#0a0a0a]/80 border-b border-[#1a1a1a]' : 'bg-[#f5f2ee]/80 border-b border-[#d6d3cd]'}
    `}>
      <div className="flex items-center gap-3 pl-10 md:pl-0">
        <h1 className="text-base font-semibold">{PAGE_TITLES[activePage] || ''}</h1>
        {currentSemester && (
          <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full hidden sm:inline-block
            ${darkMode ? 'bg-[#60a5fa]/10 text-[#60a5fa]' : 'bg-[#3b82f6]/10 text-[#3b82f6]'}
          `}>
            {currentSemester.name}
          </span>
        )}
      </div>

      <div className="flex items-center gap-1.5">
        <button
          onClick={onQuickAdd}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-[13px] font-medium transition-all
            ${darkMode
              ? 'bg-[#60a5fa]/10 text-[#60a5fa] hover:bg-[#60a5fa]/20'
              : 'bg-[#3b82f6]/10 text-[#3b82f6] hover:bg-[#3b82f6]/20'}
          `}
        >
          <Plus size={15} />
          <span className="hidden sm:inline">Add Course</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className={`p-2 rounded-lg transition-colors
            ${darkMode ? 'hover:bg-[#1a1a1a] text-[#6b7280]' : 'hover:bg-[#e5e1db] text-[#78716c]'}
          `}
        >
          {darkMode ? <Sun size={17} /> : <Moon size={17} />}
        </button>
      </div>
    </header>
  );
}
