import { useState, useMemo } from 'react';
import { AlertTriangle, GripVertical, Inbox } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryColor } from '../../data/categoryColors';

export default function Planner({ onEditCourse }) {
  const { state, dispatch } = useApp();
  const { darkMode } = state.settings;

  const semesters = Object.values(state.semesters)
    .filter(s => s.name !== 'AP Credit')
    .sort((a, b) => {
      const parse = name => {
        const [term, year] = name.split(' ');
        const termOrder = { Spring: 0, Summer: 1, Fall: 2 };
        return parseInt(year) * 10 + (termOrder[term] || 0);
      };
      return parse(a.name) - parse(b.name);
    });

  const yearGroups = useMemo(() => {
    const groups = {};
    semesters.forEach(sem => {
      const year = sem.name.split(' ')[1];
      if (!groups[year]) groups[year] = [];
      groups[year].push(sem);
    });
    return Object.entries(groups).sort(([a], [b]) => a - b);
  }, [semesters]);

  const unassigned = Object.values(state.courses).filter(
    c => !c.semester || c.status === 'wishlist'
  );

  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`;
  const borderCls = darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]';
  const mutedText = darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]';

  function handleDrop(e, semesterName) {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-[#60a5fa]/40');
    const courseId = e.dataTransfer.getData('courseId');
    if (!courseId) return;

    dispatch({
      type: 'UPDATE_COURSE',
      payload: {
        id: courseId,
        updates: {
          semester: semesterName,
          status: state.courses[courseId]?.status === 'wishlist' ? 'planned' : state.courses[courseId]?.status,
        },
      },
    });
  }

  function handleDragOver(e) {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
    e.currentTarget.classList.add('ring-2', 'ring-[#60a5fa]/40');
  }

  function handleDragLeave(e) {
    e.currentTarget.classList.remove('ring-2', 'ring-[#60a5fa]/40');
  }

  function handleUnassignDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-[#60a5fa]/40');
    const courseId = e.dataTransfer.getData('courseId');
    if (courseId) {
      dispatch({
        type: 'UPDATE_COURSE',
        payload: { id: courseId, updates: { semester: null } },
      });
    }
  }

  return (
    <div className="space-y-6">
      {/* Unassigned courses */}
      {unassigned.length > 0 && (
        <div
          className={`${cardCls} p-5 transition-all`}
          onDrop={handleUnassignDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex items-center gap-3 mb-4">
            <Inbox size={16} className={mutedText} />
            <h3 className="text-sm font-bold">Unassigned Courses</h3>
            <span className={`text-sm font-mono px-2 py-0.5 rounded-lg ${darkMode ? 'bg-[#27272a] text-[#a1a1aa]' : 'bg-[#f4f4f5] text-[#71717a]'}`}>{unassigned.length}</span>
          </div>
          <div className="flex flex-wrap gap-2.5">
            {unassigned.map(course => (
              <DraggableCourseChip
                key={course.id}
                course={course}
                onClick={() => onEditCourse(course)}
                darkMode={darkMode}
                mutedText={mutedText}
              />
            ))}
          </div>
        </div>
      )}

      {/* Year groups */}
      {yearGroups.map(([year, yearSemesters]) => (
        <div key={year}>
          <div className="flex items-center gap-3 mb-4">
            <span className="text-sm font-bold">{year}–{parseInt(year) + 1}</span>
            <div className={`flex-1 h-px ${darkMode ? 'bg-[#27272a]' : 'bg-[#e4e4e7]'}`} />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {yearSemesters.map(sem => (
              <SemesterLane
                key={sem.id}
                semester={sem}
                state={state}
                darkMode={darkMode}
                semesters={semesters}
                onEditCourse={onEditCourse}
                onDrop={handleDrop}
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                cardCls={cardCls}
                borderCls={borderCls}
                mutedText={mutedText}
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SemesterLane({ semester, state, darkMode, semesters, onEditCourse, onDrop, onDragOver, onDragLeave, cardCls, borderCls, mutedText }) {
  const courses = semester.courseIds.map(id => state.courses[id]).filter(Boolean);
  const totalUnits = courses.reduce((s, c) => s + c.units, 0);
  const isCurrent = semester.isCurrent;

  const warnings = [];
  if (totalUnits > 20) warnings.push('Over 20 units');
  if (totalUnits > 0 && totalUnits < 12 && !semester.name.includes('Summer')) warnings.push('Under 12 units');

  courses.forEach(course => {
    course.prereqs?.forEach(prereqCode => {
      const prereq = Object.values(state.courses).find(c => c.code === prereqCode);
      if (prereq && prereq.semester) {
        const prereqSem = semesters.find(s => s.name === prereq.semester);
        const thisSem = semesters.find(s => s.name === semester.name);
        if (prereqSem && thisSem && semesters.indexOf(prereqSem) >= semesters.indexOf(thisSem)) {
          warnings.push(`${course.code}: prereq ${prereqCode} not taken first`);
        }
      }
    });
  });

  const unitColor = totalUnits > 20 ? '#ef4444' : totalUnits >= 16 ? '#fbbf24' : totalUnits >= 12 ? '#34d399' : totalUnits > 0 ? '#f59e0b' : undefined;

  return (
    <div
      className={`${cardCls} flex flex-col transition-all ${isCurrent ? 'ring-2 ring-[#60a5fa]/30' : ''}`}
      onDrop={e => onDrop(e, semester.name)}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <div className={`px-5 py-3.5 border-b ${borderCls} flex items-center justify-between`}>
        <div className="flex items-center gap-2.5">
          <h3 className="text-sm font-bold">{semester.name}</h3>
          {isCurrent && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#60a5fa]/15 text-[#60a5fa] font-semibold">current</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {warnings.length > 0 && (
            <AlertTriangle size={14} className="text-amber-400" />
          )}
          <span
            className="text-sm font-mono font-bold"
            style={unitColor ? { color: unitColor } : undefined}
          >
            {totalUnits}u
          </span>
        </div>
      </div>

      <div className="p-2.5 space-y-1.5 min-h-[100px] flex-1">
        {courses.map(course => (
          <DraggableCourseItem
            key={course.id}
            course={course}
            onClick={() => onEditCourse(course)}
            darkMode={darkMode}
            mutedText={mutedText}
          />
        ))}
        {courses.length === 0 && (
          <div className={`py-8 text-center text-sm ${darkMode ? 'text-[#3f3f46]' : 'text-[#d4d4d8]'}`}>
            Drop courses here
          </div>
        )}
      </div>

      {warnings.length > 0 && (
        <div className={`px-4 py-3 border-t ${borderCls} space-y-1.5`}>
          {warnings.map((w, i) => (
            <p key={i} className="text-xs text-amber-400/80 flex items-center gap-2 leading-relaxed">
              <AlertTriangle size={11} className="shrink-0" /> {w}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

function DraggableCourseItem({ course, onClick, darkMode, mutedText }) {
  const color = getCategoryColor(course.category);

  return (
    <div
      draggable
      onDragStart={e => e.dataTransfer.setData('courseId', course.id)}
      onClick={onClick}
      className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl cursor-grab active:cursor-grabbing transition-colors border
        ${darkMode ? 'bg-[#09090b] border-[#27272a] hover:bg-[#18181b]' : 'bg-[#fafaf9] border-[#e4e4e7] hover:bg-[#f4f4f5]'}
      `}
      style={{ borderLeftWidth: '3px', borderLeftColor: color }}
    >
      <GripVertical size={12} className={`${mutedText} shrink-0`} />
      <span className="font-mono text-sm font-bold truncate">{course.code}</span>
      <span className={`text-xs truncate flex-1 ${darkMode ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>{course.title}</span>
      <span className={`text-xs font-mono font-medium ${mutedText} shrink-0`}>{course.units}u</span>
    </div>
  );
}

function DraggableCourseChip({ course, onClick, darkMode, mutedText }) {
  const color = getCategoryColor(course.category);

  return (
    <div
      draggable
      onDragStart={e => e.dataTransfer.setData('courseId', course.id)}
      onClick={onClick}
      className={`flex items-center gap-2 px-3 py-2 rounded-xl cursor-grab active:cursor-grabbing transition-colors border text-sm
        ${darkMode ? 'bg-[#09090b] border-[#27272a] hover:bg-[#18181b]' : 'bg-[#fafaf9] border-[#e4e4e7] hover:bg-[#f4f4f5]'}
      `}
    >
      <span className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: color }} />
      <span className="font-mono font-semibold">{course.code}</span>
      <span className={`${mutedText}`}>{course.units}u</span>
    </div>
  );
}
