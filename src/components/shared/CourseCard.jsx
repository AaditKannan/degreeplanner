import { getCategoryColor } from '../../data/categoryColors';
import StatusBadge from './StatusBadge';
import CategoryBadge from './CategoryBadge';
import { useApp } from '../../context/AppContext';

export default function CourseCard({ course, onClick, compact = false, draggable = false }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const borderColor = getCategoryColor(course.category);

  const cardBg = darkMode ? 'bg-[#18181b] hover:bg-[#27272a]/70' : 'bg-white hover:bg-[#f4f4f5]';
  const borderClass = darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]';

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
        <span className="font-code text-sm font-semibold">{course.code}</span>
        <span className={`text-sm truncate flex-1 ${darkMode ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>{course.title}</span>
        <span className={`text-xs font-mono font-medium ${darkMode ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>{course.units}u</span>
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
          <span className="font-code text-base font-bold">{course.code}</span>
          <p className={`text-sm mt-1 ${darkMode ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>
            {course.title}
          </p>
        </div>
        <StatusBadge status={course.status} />
      </div>

      <div className="flex items-center gap-2 flex-wrap">
        {course.category.map(cat => (
          <CategoryBadge key={cat} category={cat} />
        ))}
        <span className={`text-xs font-mono font-medium ml-auto ${darkMode ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>{course.units} units</span>
        {course.grade && (
          <span className="text-xs font-mono font-semibold px-2 py-0.5 rounded-md bg-[#34d399]/10 text-[#34d399]">{course.grade}</span>
        )}
      </div>
    </div>
  );
}
