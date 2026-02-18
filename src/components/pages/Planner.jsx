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

  const cardCls = `rounded-lg border ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`;
  const borderCls = darkMode ? 'border-[#2a2a2a]' : 'border-[#e5e5e5]';
  const mutedText = darkMode ? 'text-[#666]' : 'text-[#999]';

  function handleDrop(e, semesterName) {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-[#e67e22]/30');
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
    e.currentTarget.classList.add('ring-2', 'ring-[#e67e22]/30');
  }

  function handleDragLeave(e) {
    e.currentTarget.classList.remove('ring-2', 'ring-[#e67e22]/30');
  }

  function handleUnassignDrop(e) {
    e.preventDefault();
    e.currentTarget.classList.remove('ring-2', 'ring-[#e67e22]/30');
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
      {unassigned.length > 0 && (
        <div
          className={`${cardCls} p-4 transition-all`}
          onDrop={handleUnassignDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
        >
          <div className="flex items-center gap-2.5 mb-3">
            <Inbox size={15} className={mutedText} />
            <h3 className={`text-sm font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>Unassigned</h3>
            <span className={`text-xs font-mono px-1.5 py-0.5 rounded-md ${darkMode ? 'bg-[#222] text-[#999]' : 'bg-[#f5f5f5] text-[#666]'}`}>{unassigned.length}</span>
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

      {yearGroups.map(([year, yearSemesters]) => (
        <div key={year}>
          <div className="flex items-center gap-3 mb-3">
            <span className={`text-sm font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{year}–{parseInt(year) + 1}</span>
            <div className={`flex-1 h-px ${darkMode ? 'bg-[#2a2a2a]' : 'bg-[#e5e5e5]'}`} />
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

  const unitColor = totalUnits > 20 ? '#e74c3c' : totalUnits >= 16 ? '#e67e22' : totalUnits >= 12 ? '#2ecc71' : totalUnits > 0 ? '#e67e22' : undefined;

  return (
    <div
      className={`${cardCls} flex flex-col transition-all ${isCurrent ? 'ring-2 ring-[#e67e22]/25' : ''}`}
      onDrop={e => onDrop(e, semester.name)}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
    >
      <div className={`px-4 py-3 border-b ${borderCls} flex items-center justify-between`}>
        <div className="flex items-center gap-2">
          <h3 className={`text-sm font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{semester.name}</h3>
          {isCurrent && (
            <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#e67e22]/10 text-[#e67e22] font-medium">current</span>
          )}
        </div>
        <div className="flex items-center gap-2">
          {warnings.length > 0 && (
            <AlertTriangle size={13} className="text-[#e67e22]" />
          )}
          <span
            className="text-sm font-mono font-semibold"
            style={unitColor ? { color: unitColor } : undefined}
          >
            {totalUnits}u
          </span>
        </div>
      </div>

      <div className="p-2 space-y-1 min-h-[90px] flex-1">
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
          <div className={`py-8 text-center text-xs ${darkMode ? 'text-[#333]' : 'text-[#ccc]'}`}>
            Drop courses here
          </div>
        )}
      </div>

      {warnings.length > 0 && (
        <div className={`px-3 py-2.5 border-t ${borderCls} space-y-1`}>
          {warnings.map((w, i) => (
            <p key={i} className="text-[11px] text-[#e67e22]/80 flex items-center gap-1.5 leading-relaxed">
              <AlertTriangle size={10} className="shrink-0" /> {w}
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
      className={`flex items-center gap-2 px-3 py-2 rounded-md cursor-grab active:cursor-grabbing transition-colors border
        ${darkMode ? 'bg-[#111] border-[#2a2a2a] hover:bg-[#1a1a1a]' : 'bg-[#f5f5f5] border-[#e5e5e5] hover:bg-white'}
      `}
      style={{ borderLeftWidth: '3px', borderLeftColor: color }}
    >
      <GripVertical size={11} className={`${mutedText} shrink-0`} />
      <span className={`font-mono text-[13px] font-semibold truncate ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{course.code}</span>
      <span className={`text-xs truncate flex-1 ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>{course.title}</span>
      <span className={`text-xs font-mono ${mutedText} shrink-0`}>{course.units}u</span>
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
      className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-md cursor-grab active:cursor-grabbing transition-colors border text-sm
        ${darkMode ? 'bg-[#111] border-[#2a2a2a] hover:bg-[#1a1a1a]' : 'bg-[#f5f5f5] border-[#e5e5e5] hover:bg-white'}
      `}
      style={{ borderLeftWidth: '2px', borderLeftColor: color }}
    >
      <span className={`font-mono font-medium text-[13px] ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{course.code}</span>
      <span className={`text-xs ${mutedText}`}>{course.units}u</span>
    </div>
  );
}
