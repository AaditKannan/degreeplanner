import { useApp } from '../../context/AppContext';

export default function ProgressBar({ current, total, color = '#60a5fa', label, unit = '' }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div className="space-y-1">
      {label && (
        <div className="flex justify-between items-center text-xs">
          <span className={darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}>{label}</span>
          <span className="font-mono font-medium">
            {current} / {total}{unit && ` ${unit}`}
          </span>
        </div>
      )}
      <div className={`h-1.5 rounded-full ${darkMode ? 'bg-[#1e1e1e]' : 'bg-[#d6d3cd]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
