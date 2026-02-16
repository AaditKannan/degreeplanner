import { useMemo } from 'react';
import { AlertTriangle, CheckCircle, Clock, BookOpen } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_CONFIG } from '../../data/categoryColors';
import ProgressBar from '../shared/ProgressBar';
import CourseCard from '../shared/CourseCard';

export default function Dashboard({ onEditCourse }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const courses = Object.values(state.courses);
  const buckets = state.requirementBuckets;

  const stats = useMemo(() => {
    const completed = courses.filter(c => c.status === 'completed');
    const inProgress = courses.filter(c => c.status === 'in-progress');
    const planned = courses.filter(c => c.status === 'planned');

    const completedUnits = completed.reduce((s, c) => s + c.units, 0);
    const inProgressUnits = inProgress.reduce((s, c) => s + c.units, 0);
    const plannedUnits = planned.reduce((s, c) => s + c.units, 0);

    return { completed, inProgress, planned, completedUnits, inProgressUnits, plannedUnits };
  }, [courses]);

  const currentSemester = state.currentSemesterId ? state.semesters[state.currentSemesterId] : null;
  const currentCourses = currentSemester
    ? currentSemester.courseIds.map(id => state.courses[id]).filter(Boolean)
    : [];

  const progressGroups = useMemo(() => {
    function countSatisfied(bucketId) {
      const bucket = buckets[bucketId];
      if (!bucket) return { current: 0, total: 0 };
      const linked = bucket.linkedCourseIds.map(id => state.courses[id]).filter(Boolean);
      const done = linked.filter(c => c.status === 'completed' || c.status === 'in-progress');
      if (bucket.requiredUnits) {
        return {
          current: done.reduce((s, c) => s + c.units, 0),
          total: bucket.requiredUnits,
          unit: 'units',
        };
      }
      return { current: done.length, total: bucket.requiredCount || 0 };
    }

    return [
      { label: 'Math', ...countSatisfied('meche-lower-math'), color: '#60a5fa' },
      { label: 'Physics', ...countSatisfied('meche-lower-physics'), color: '#60a5fa' },
      { label: 'Chemistry', ...countSatisfied('meche-lower-chem'), color: '#60a5fa' },
      { label: 'Engineering', ...countSatisfied('meche-lower-eng'), color: '#60a5fa' },
      { label: 'ME Upper Core', ...countSatisfied('meche-upper-core'), color: '#3b82f6' },
      { label: 'Tech Electives', ...countSatisfied('meche-tech-elective'), color: '#3b82f6' },
      { label: 'EECS Lower', ...countSatisfied('eecs-lower'), color: '#fbbf24' },
      { label: 'EECS Upper', ...countSatisfied('eecs-upper'), color: '#f59e0b' },
      { label: 'H&SS Upper Div', ...countSatisfied('hss-upper-div'), color: '#34d399' },
      { label: 'H&SS Additional', ...countSatisfied('hss-additional'), color: '#34d399' },
      { label: 'American Cultures', ...countSatisfied('american-cultures'), color: '#34d399' },
      { label: 'Reading & Comp', ...countSatisfied('reading-comp'), color: '#34d399' },
    ];
  }, [buckets, state.courses]);

  const alerts = useMemo(() => {
    const warnings = [];

    // Check prereqs for in-progress/planned courses
    courses.forEach(course => {
      if (course.status === 'planned' || course.status === 'in-progress') {
        course.prereqs?.forEach(prereqCode => {
          const prereqCourse = courses.find(c => c.code === prereqCode);
          if (!prereqCourse) {
            warnings.push({ type: 'warning', message: `${course.code} needs prereq ${prereqCode} — not in your course bank` });
          } else if (prereqCourse.status === 'planned' || prereqCourse.status === 'wishlist') {
            warnings.push({ type: 'warning', message: `${course.code} needs ${prereqCode}, which is only "${prereqCourse.status}"` });
          }
        });
      }
    });

    // Check missing requirements
    if (progressGroups.find(g => g.label === 'American Cultures')?.current === 0) {
      warnings.push({ type: 'info', message: 'You still need 1 American Cultures course' });
    }

    const hssUpper = progressGroups.find(g => g.label === 'H&SS Upper Div');
    if (hssUpper && hssUpper.current < hssUpper.total) {
      warnings.push({ type: 'info', message: `You need ${hssUpper.total - hssUpper.current} more Upper Div H&SS course(s)` });
    }

    const eecsUpper = progressGroups.find(g => g.label === 'EECS Upper');
    if (eecsUpper && eecsUpper.current < eecsUpper.total) {
      warnings.push({ type: 'info', message: `You need ${eecsUpper.total - eecsUpper.current} more EECS upper-div course(s) for your minor` });
    }

    return warnings;
  }, [courses, progressGroups]);

  const bgCard = darkMode ? 'bg-[#141414] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]';

  const totalPct = Math.min(100, Math.round(((stats.completedUnits + stats.inProgressUnits) / 120) * 100));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      {/* Unit Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard icon={CheckCircle} label="Completed" value={`${stats.completedUnits}`} sub="units" color="#34d399" darkMode={darkMode} />
        <StatCard icon={Clock} label="In Progress" value={`${stats.inProgressUnits}`} sub="units" color="#60a5fa" darkMode={darkMode} />
        <StatCard icon={BookOpen} label="Planned" value={`${stats.plannedUnits}`} sub="units" color="#a78bfa" darkMode={darkMode} />
        <StatCard icon={BookOpen} label="Remaining" value={`${Math.max(0, 120 - stats.completedUnits - stats.inProgressUnits - stats.plannedUnits)}`} sub="to 120" color="#64748b" darkMode={darkMode} />
      </div>

      {/* Overall progress */}
      <div className={`p-5 rounded-xl border ${bgCard}`}>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-sm font-medium">Overall Progress</h2>
          <span className="font-mono text-sm font-medium">{totalPct}%</span>
        </div>
        <div className={`h-2 rounded-full ${darkMode ? 'bg-[#1e1e1e]' : 'bg-[#d6d3cd]'}`}>
          <div
            className="h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-meche to-eecs"
            style={{ width: `${totalPct}%` }}
          />
        </div>
        <p className={`text-xs mt-2 ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>
          {stats.completedUnits + stats.inProgressUnits} of 120 units (completed + in progress)
        </p>
      </div>

      <div className="grid md:grid-cols-2 gap-4">
        {/* Requirement Progress */}
        <div className={`p-5 rounded-xl border ${bgCard}`}>
          <h2 className="text-sm font-medium mb-4">Requirement Progress</h2>
          <div className="space-y-3">
            {progressGroups.map(g => (
              <ProgressBar
                key={g.label}
                label={g.label}
                current={g.current}
                total={g.total}
                color={g.color}
                unit={g.unit}
              />
            ))}
          </div>
        </div>

        {/* Right column */}
        <div className="space-y-4">
          {/* Current Semester */}
          {currentSemester && (
            <div className={`p-5 rounded-xl border ${bgCard}`}>
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-sm font-medium">{currentSemester.name}</h2>
                <span className="text-xs font-mono text-[#64748b]">
                  {currentCourses.reduce((s, c) => s + c.units, 0)} units
                </span>
              </div>
              <div className="space-y-2">
                {currentCourses.map(course => (
                  <CourseCard key={course.id} course={course} onClick={onEditCourse} compact />
                ))}
                {currentCourses.length === 0 && (
                  <p className="text-xs text-[#64748b] py-2">No courses in current semester</p>
                )}
              </div>
            </div>
          )}

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className={`p-5 rounded-xl border ${bgCard}`}>
              <h2 className="text-sm font-medium mb-3">Alerts</h2>
              <div className="space-y-2">
                {alerts.map((alert, i) => (
                  <div key={i} className={`flex items-start gap-2 text-xs ${
                    alert.type === 'warning' ? 'text-amber-400' : darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'
                  }`}>
                    <AlertTriangle size={14} className="shrink-0 mt-0.5" />
                    <span>{alert.message}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, sub, color, darkMode }) {
  return (
    <div className={`p-4 rounded-xl border ${darkMode ? 'bg-[#141414] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`}>
      <div className="flex items-center gap-2 mb-1">
        <Icon size={14} style={{ color }} />
        <span className={`text-xs ${darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>{label}</span>
      </div>
      <div className="flex items-baseline gap-1">
        <span className="text-2xl font-semibold font-mono">{value}</span>
        <span className="text-xs text-[#64748b]">{sub}</span>
      </div>
    </div>
  );
}
