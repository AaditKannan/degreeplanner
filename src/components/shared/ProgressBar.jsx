import { useApp } from '../../context/AppContext';

export default function ProgressBar({ current, total, color = '#e67e22', label, unit = '' }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;

  return (
    <div className="space-y-1">
      {label && (
        <div className="flex justify-between items-center text-xs">
          <span className={darkMode ? 'text-[#999]' : 'text-[#666]'}>{label}</span>
          <span className="font-mono font-medium">
            {current} / {total}{unit && ` ${unit}`}
          </span>
        </div>
      )}
      <div className={`h-1.5 rounded-full ${darkMode ? 'bg-[#222]' : 'bg-[#e5e5e5]'}`}>
        <div
          className="h-full rounded-full transition-all duration-700 ease-out"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </div>
    </div>
  );
}
