import { Plus, Sun, Moon } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export default function TopBar({ onQuickAdd }) {
  const { state, dispatch } = useApp();
  const { darkMode } = state.settings;

  const currentSemester = state.currentSemesterId
    ? state.semesters[state.currentSemesterId]
    : null;

  return (
    <header className={`h-14 flex items-center justify-between px-6 border-b
      ${darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]'}
    `}>
      <div className="flex items-center gap-3">
        {currentSemester && (
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full
            ${darkMode ? 'bg-[#1a1a1a] text-[#94a3b8]' : 'bg-[#e5e1db] text-[#64748b]'}
          `}>
            {currentSemester.name}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          onClick={onQuickAdd}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-sm font-medium transition-colors
            ${darkMode
              ? 'bg-[#1a1a1a] text-[#e2e8f0] hover:bg-[#252525]'
              : 'bg-[#e5e1db] text-[#1a202c] hover:bg-[#d6d3cd]'}
          `}
        >
          <Plus size={16} />
          <span className="hidden sm:inline">Add Course</span>
        </button>

        <button
          onClick={() => dispatch({ type: 'TOGGLE_DARK_MODE' })}
          className={`p-2 rounded-lg transition-colors
            ${darkMode ? 'hover:bg-[#1a1a1a] text-[#94a3b8]' : 'hover:bg-[#e5e1db] text-[#64748b]'}
          `}
          title={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        >
          {darkMode ? <Sun size={18} /> : <Moon size={18} />}
        </button>
      </div>
    </header>
  );
}
