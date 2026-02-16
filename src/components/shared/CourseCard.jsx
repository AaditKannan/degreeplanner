import { getCategoryColor } from '../../data/categoryColors';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { useApp } from '../../context/AppContext';

export default function CourseCard({ course, onClick, compact = false, draggable = false }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const borderColor = getCategoryColor(course.category);

  const cardBg = darkMode ? 'bg-[#141414] hover:bg-[#1a1a1a]' : 'bg-[#ede9e3] hover:bg-[#e5e1db]';
  const borderClass = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';

  if (compact) {
    return (
      <div
        onClick={() => onClick?.(course)}
        draggable={draggable}
        onDragStart={(e) => {
          e.dataTransfer.setData('courseId', course.id);
        }}
        className={`flex items-center gap-2 px-3 py-2 rounded-lg border cursor-pointer transition-colors ${cardBg} ${borderClass}`}
        style={{ borderLeftWidth: '3px', borderLeftColor: borderColor }}
      >
        <span className="font-code text-xs font-medium">{course.code}</span>
        <span className="text-xs text-[#94a3b8] truncate flex-1">{course.title}</span>
        <span className="text-[10px] font-mono text-[#64748b]">{course.units}u</span>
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
      className={`p-4 rounded-lg border cursor-pointer transition-colors ${cardBg} ${borderClass}`}
      style={{ borderLeftWidth: '3px', borderLeftColor: borderColor }}
    >
      <div className="flex items-start justify-between gap-2 mb-2">
        <div>
          <span className="font-code text-sm font-medium">{course.code}</span>
          <p className={`text-xs mt-0.5 ${darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>
            {course.title}
          </p>
        </div>
        <StatusBadge status={course.status} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {course.category.map(cat => (
          <CategoryBadge key={cat} category={cat} />
        ))}
        <span className="text-[10px] font-mono text-[#64748b] ml-auto">{course.units} units</span>
        {course.grade && (
          <span className="text-[10px] font-mono font-medium text-[#94a3b8]">{course.grade}</span>
        )}
      </div>
    </div>
  );
}
