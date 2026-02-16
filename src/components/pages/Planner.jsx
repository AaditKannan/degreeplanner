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

  // Group semesters by academic year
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

  const cardCls = `rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`;
  const borderCls = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const mutedText = darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]';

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
    <div className="space-y-5">
      {/* Unassigned courses */}
      {unassigned.length > 0 && (
        <div
          className={`${cardCls} p-4 transition-all`}
          onDrop={handleUnassignDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex items-center gap-2 mb-3">
            <Inbox size={14} className={mutedText} />
            <h3 className="text-xs font-semibold">Unassigned Courses</h3>
            <span className={`text-[11px] font-mono ${mutedText}`}>{unassigned.length}</span>
          </div>
          <div className="flex flex-wrap gap-2">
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
          <div className="flex items-center gap-2 mb-3">
            <span className={`text-xs font-semibold ${mutedText}`}>{year}–{parseInt(year) + 1}</span>
            <div className={`flex-1 h-px ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`} />
          </div>
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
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
      className={`${cardCls} flex flex-col transition-all ${isCurrent ? 'ring-1 ring-[#60a5fa]/30' : ''}`}
      onDrop={e => onDrop(e, semester.name)}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <div className={`px-4 py-3 border-b ${borderCls} flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <h3 className="text-xs font-semibold">{semester.name}</h3>
          {isCurrent && (
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#60a5fa]/15 text-[#60a5fa] font-medium">current</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {warnings.length > 0 && (
            <AlertTriangle size={12} className="text-amber-400" />
          )}
          <span
            className="text-[11px] font-mono font-semibold"
            style={unitColor ? { color: unitColor } : undefined}
          >
            {totalUnits}u
          </span>
        </div>
      </div>

      <div className="p-2 space-y-1 min-h-[80px] flex-1">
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
          <div className={`py-6 text-center text-[11px] ${darkMode ? 'text-[#252525]' : 'text-[#c4c0ba]'}`}>
            Drop courses here
          </div>
        )}
      </div>

      {warnings.length > 0 && (
        <div className={`px-3 py-2.5 border-t ${borderCls} space-y-1`}>
          {warnings.map((w, i) => (
            <p key={i} className="text-[10px] text-amber-400/80 flex items-center gap-1.5 leading-relaxed">
              <AlertTriangle size={9} className="shrink-0" /> {w}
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
      className={`flex items-center gap-2 px-3 py-2 rounded-lg cursor-grab active:cursor-grabbing transition-colors border
        ${darkMode ? 'bg-[#0c0c0c] border-[#1a1a1a] hover:bg-[#141414]' : 'bg-[#e8e4de] border-[#d6d3cd] hover:bg-[#e0dbd4]'}
      `}
      style={{ borderLeftWidth: '3px', borderLeftColor: color }}
    >
      <GripVertical size={11} className={`${mutedText} shrink-0`} />
      <span className="font-mono text-[11px] font-semibold truncate">{course.code}</span>
      <span className={`text-[10px] truncate flex-1 ${darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]'}`}>{course.title}</span>
      <span className={`text-[10px] font-mono ${mutedText} shrink-0`}>{course.units}u</span>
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
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg cursor-grab active:cursor-grabbing transition-colors border text-[11px]
        ${darkMode ? 'bg-[#0c0c0c] border-[#1a1a1a] hover:bg-[#141414]' : 'bg-[#e8e4de] border-[#d6d3cd] hover:bg-[#e0dbd4]'}
      `}
    >
      <span className="w-1.5 h-1.5 rounded-full shrink-0" style={{ backgroundColor: color }} />
      <span className="font-mono font-medium">{course.code}</span>
      <span className={`${mutedText}`}>{course.units}u</span>
    </div>
  );
}
