import { getCategoryColor } from '../../data/categoryColors';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { useApp } from '../../context/AppContext';

export default function CourseCard({ course, onClick, compact = false, draggable = false }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const borderColor = getCategoryColor(course.category);

  const cardBg = darkMode
    ? 'bg-[#151922] hover:bg-[#1b2130]'
    : 'bg-white hover:bg-[#f8fafc]';
  const borderClass = darkMode ? 'border-[#1e2736]' : 'border-[#e2e8f0]';

  if (compact) {
    return (
      <div
        onClick={() => onClick?.(course)}
        draggable={draggable}
        onDragStart={(e) => {
          e.dataTransfer.setData('courseId', course.id);
        }}
        className={`flex items-center gap-3 px-4 py-3 rounded-xl border cursor-pointer transition-colors ${cardBg} ${borderClass}`}
        style={{ borderLeftWidth: '3px', borderLeftColor: borderColor }}
      >
        <span className="font-mono text-[15px] font-bold">{course.code}</span>
        <span className={`text-[14px] truncate flex-1 ${darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>{course.title}</span>
        <span className={`text-[13px] font-mono font-medium ${darkMode ? 'text-[#475569]' : 'text-[#94a3b8]'}`}>{course.units}u</span>
      </div>
    );
  }

  return (
    <div
      onClick={() => onClick?.(course)}
      draggable={draggable}
      onDragStart={(e) => {
        e.dataTransfer.setData('courseId', course.id);
      }}
      className={`p-5 rounded-2xl border cursor-pointer transition-colors ${cardBg} ${borderClass}`}
      style={{ borderLeftWidth: '3px', borderLeftColor: borderColor }}
    >
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="font-mono text-[15px] font-bold">{course.code}</span>
          <p className={`text-[14px] mt-1 ${darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>
            {course.title}
          </p>
        </div>
        <StatusBadge status={course.status} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {course.category.map(cat => (
          <CategoryBadge key={cat} category={cat} />
        ))}
        <span className={`text-[13px] font-mono font-medium ml-auto ${darkMode ? 'text-[#475569]' : 'text-[#94a3b8]'}`}>{course.units} units</span>
        {course.grade && (
          <span className="text-[13px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#22c55e]/10 text-[#22c55e]">{course.grade}</span>
        )}
      </div>
    </div>
  );
}
