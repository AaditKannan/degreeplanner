import { useState, useMemo } from 'react';
import { AlertTriangle, GripVertical } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryColor } from '../../data/categoryColors';
import CourseCard from '../shared/CourseCard';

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

  // Unassigned courses (no semester or wishlist)
  const unassigned = Object.values(state.courses).filter(
    c => !c.semester || c.status === 'wishlist'
  );

  function handleDrop(e, semesterName) {
    e.preventDefault();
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
  }

  const borderClass = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const bgCard = darkMode ? 'bg-[#141414]' : 'bg-[#ede9e3]';

  return (
    <div className="space-y-4">
      <h1 className="text-xl font-semibold">Planner</h1>
      <p className={`text-xs ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>
        Drag courses between semesters to plan your path.
      </p>

      <div className="flex gap-4 overflow-x-auto pb-4">
        {/* Unassigned column */}
        <div
          className={`shrink-0 w-56 rounded-xl border ${borderClass} ${bgCard}`}
          onDrop={e => {
            e.preventDefault();
            const courseId = e.dataTransfer.getData('courseId');
            if (courseId) {
              dispatch({
                type: 'UPDATE_COURSE',
                payload: { id: courseId, updates: { semester: null } },
              });
            }
          }}
          onDragOver={handleDragOver}
        >
          <div className={`px-4 py-3 border-b ${borderClass}`}>
            <h3 className="text-xs font-medium">Unassigned</h3>
            <span className="text-[10px] text-[#64748b]">{unassigned.length} courses</span>
          </div>
          <div className="p-2 space-y-1.5 min-h-[100px] max-h-[70vh] overflow-y-auto">
            {unassigned.map(course => (
              <CourseCard key={course.id} course={course} onClick={onEditCourse} compact draggable />
            ))}
          </div>
        </div>

        {/* Semester lanes */}
        {semesters.map(sem => {
          const courses = sem.courseIds.map(id => state.courses[id]).filter(Boolean);
          const totalUnits = courses.reduce((s, c) => s + c.units, 0);
          const isCurrent = sem.isCurrent;

          // Check warnings
          const warnings = [];
          if (totalUnits > 20) warnings.push('Over 20 units');
          if (totalUnits > 0 && totalUnits < 12 && !sem.name.includes('Summer')) warnings.push('Under 12 units');

          // Prereq check
          courses.forEach(course => {
            course.prereqs?.forEach(prereqCode => {
              const prereq = Object.values(state.courses).find(c => c.code === prereqCode);
              if (prereq && prereq.semester) {
                const prereqSem = semesters.find(s => s.name === prereq.semester);
                const thisSem = semesters.find(s => s.name === sem.name);
                if (prereqSem && thisSem && semesters.indexOf(prereqSem) >= semesters.indexOf(thisSem)) {
                  warnings.push(`${course.code}: prereq ${prereqCode} not in prior semester`);
                }
              }
            });
          });

          return (
            <div
              key={sem.id}
              className={`shrink-0 w-56 rounded-xl border ${borderClass} ${bgCard} ${isCurrent ? 'ring-1 ring-meche/30' : ''}`}
              onDrop={e => handleDrop(e, sem.name)}
              onDragOver={handleDragOver}
            >
              <div className={`px-4 py-3 border-b ${borderClass}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-medium">{sem.name}</h3>
                  {isCurrent && (
                    <span className="text-[9px] px-1.5 py-0.5 rounded bg-meche/15 text-meche">current</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-[10px] font-mono text-[#64748b]">{totalUnits} units</span>
                  {warnings.length > 0 && (
                    <AlertTriangle size={12} className="text-amber-400" title={warnings.join(', ')} />
                  )}
                </div>
              </div>

              <div className="p-2 space-y-1.5 min-h-[100px] max-h-[70vh] overflow-y-auto">
                {courses.map(course => (
                  <CourseCard key={course.id} course={course} onClick={onEditCourse} compact draggable />
                ))}
                {courses.length === 0 && (
                  <div className={`py-8 text-center text-[10px] ${darkMode ? 'text-[#333]' : 'text-[#c4c0ba]'}`}>
                    Drop courses here
                  </div>
                )}
              </div>

              {/* Warnings */}
              {warnings.length > 0 && (
                <div className={`px-3 py-2 border-t ${borderClass} space-y-0.5`}>
                  {warnings.map((w, i) => (
                    <p key={i} className="text-[9px] text-amber-400 flex items-center gap-1">
                      <AlertTriangle size={10} /> {w}
                    </p>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
