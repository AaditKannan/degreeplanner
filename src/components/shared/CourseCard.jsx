import { getCategoryColor } from '../../data/categoryColors';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { useApp } from '../../context/AppContext';

export default function CourseCard({ course, onClick, compact = false, draggable = false }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const borderColor = getCategoryColor(course.category);

  const cardBg = darkMode
    ? 'bg-[#1a1a1a] hover:bg-[#222]'
    : 'bg-white hover:bg-[#f5f5f5]';
  const borderClass = darkMode ? 'border-[#2a2a2a]' : 'border-[#e0e0e0]';

  if (compact) {
    return (
      <div
        onClick={() => onClick?.(course)}
        draggable={draggable}
        onDragStart={(e) => {
          e.dataTransfer.setData('courseId', course.id);
        }}
        className={`flex items-center gap-3 px-4 py-3 rounded-lg border cursor-pointer transition-colors ${cardBg} ${borderClass}`}
        style={{ borderLeftWidth: '3px', borderLeftColor: borderColor }}
      >
        <span className="font-mono text-[14px] font-semibold">{course.code}</span>
        <span className={`text-[13px] truncate flex-1 ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>{course.title}</span>
        <span className={`text-xs font-mono ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>{course.units}u</span>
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
      <div className="flex items-start justify-between gap-3 mb-3">
        <div>
          <span className="font-mono text-[14px] font-semibold">{course.code}</span>
          <p className={`text-[13px] mt-1 ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>
            {course.title}
          </p>
        </div>
        <StatusBadge status={course.status} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {course.category.map(cat => (
          <CategoryBadge key={cat} category={cat} />
        ))}
        <span className={`text-xs font-mono ml-auto ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>{course.units} units</span>
        {course.grade && (
          <span className="text-[13px] font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[#2ecc71]/10 text-[#2ecc71]">{course.grade}</span>
        )}
      </div>
    </div>
  );
}
