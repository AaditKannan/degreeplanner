import { useMemo } from 'react';
import { AlertTriangle, CheckCircle, Clock, BookOpen, TrendingUp, Target, Zap } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_CONFIG } from '../../data/categoryColors';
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
    return {
      completed,
      inProgress,
      planned,
      completedUnits: completed.reduce((s, c) => s + c.units, 0),
      inProgressUnits: inProgress.reduce((s, c) => s + c.units, 0),
      plannedUnits: planned.reduce((s, c) => s + c.units, 0),
    };
  }, [courses]);

  const currentSemester = state.currentSemesterId ? state.semesters[state.currentSemesterId] : null;
  const currentCourses = currentSemester
    ? currentSemester.courseIds.map(id => state.courses[id]).filter(Boolean)
    : [];

  const progressGroups = useMemo(() => {
    function calc(bucketId) {
      const bucket = buckets[bucketId];
      if (!bucket) return { current: 0, total: 0 };
      const linked = bucket.linkedCourseIds.map(id => state.courses[id]).filter(Boolean);
      const done = linked.filter(c => c.status === 'completed' || c.status === 'in-progress');
      if (bucket.requiredUnits) {
        return { current: done.reduce((s, c) => s + c.units, 0), total: bucket.requiredUnits, isUnits: true };
      }
      return { current: done.length, total: bucket.requiredCount || 0 };
    }
    return [
      { label: 'Lower Div Math', ...calc('meche-lower-math'), color: '#60a5fa' },
      { label: 'Lower Div Physics', ...calc('meche-lower-physics'), color: '#60a5fa' },
      { label: 'Lower Div Chem', ...calc('meche-lower-chem'), color: '#60a5fa' },
      { label: 'Lower Div Engineering', ...calc('meche-lower-eng'), color: '#60a5fa' },
      { label: 'ME Upper Core', ...calc('meche-upper-core'), color: '#3b82f6' },
      { label: 'Tech Electives', ...calc('meche-tech-elective'), color: '#8b5cf6' },
      { label: 'EECS Lower Div', ...calc('eecs-lower'), color: '#fbbf24' },
      { label: 'EECS Upper Div', ...calc('eecs-upper'), color: '#f59e0b' },
      { label: 'H&SS Upper Div', ...calc('hss-upper-div'), color: '#34d399' },
      { label: 'H&SS Additional', ...calc('hss-additional'), color: '#34d399' },
      { label: 'American Cultures', ...calc('american-cultures'), color: '#34d399' },
      { label: 'Reading & Comp', ...calc('reading-comp'), color: '#34d399' },
    ];
  }, [buckets, state.courses]);

  const alerts = useMemo(() => {
    const w = [];
    courses.forEach(course => {
      if (course.status !== 'planned' && course.status !== 'in-progress') return;
      course.prereqs?.forEach(prereqCode => {
        const p = courses.find(c => c.code === prereqCode);
        if (!p) w.push({ type: 'error', msg: `${course.code} requires ${prereqCode} — not in course bank` });
        else if (p.status === 'planned' || p.status === 'wishlist')
          w.push({ type: 'warning', msg: `${course.code} requires ${prereqCode} (currently ${p.status})` });
      });
    });
    if (progressGroups.find(g => g.label === 'American Cultures')?.current === 0)
      w.push({ type: 'info', msg: 'Still need 1 American Cultures course' });
    const hss = progressGroups.find(g => g.label === 'H&SS Upper Div');
    if (hss && hss.current < hss.total)
      w.push({ type: 'info', msg: `Need ${hss.total - hss.current} more Upper Div H&SS course(s)` });
    const eecs = progressGroups.find(g => g.label === 'EECS Upper Div');
    if (eecs && eecs.current < eecs.total)
      w.push({ type: 'info', msg: `Need ${eecs.total - eecs.current} more EECS upper-div course(s) for minor` });
    return w;
  }, [courses, progressGroups]);

  const totalPct = Math.min(100, Math.round(((stats.completedUnits + stats.inProgressUnits) / 120) * 100));
  const cardCls = `rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`;
  const mutedText = darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]';

  return (
    <div className="space-y-6">
      {/* Hero stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={CheckCircle} label="Completed" value={stats.completedUnits} sub="units" color="#34d399" darkMode={darkMode} />
        <StatCard icon={Clock} label="In Progress" value={stats.inProgressUnits} sub="units" color="#60a5fa" darkMode={darkMode} />
        <StatCard icon={Target} label="Planned" value={stats.plannedUnits} sub="units" color="#a78bfa" darkMode={darkMode} />
        <StatCard icon={TrendingUp} label="Remaining" value={Math.max(0, 120 - stats.completedUnits - stats.inProgressUnits - stats.plannedUnits)} sub="to 120" color="#6b7280" darkMode={darkMode} />
      </div>

      {/* Overall progress bar — big and prominent */}
      <div className={`${cardCls} p-6`}>
        <div className="flex items-end justify-between mb-4">
          <div>
            <h2 className="text-lg font-semibold">Degree Progress</h2>
            <p className={`text-xs mt-0.5 ${mutedText}`}>
              {Math.round(stats.completedUnits + stats.inProgressUnits)} of 120 units completed or in progress
            </p>
          </div>
          <span className="text-3xl font-mono font-bold">{totalPct}<span className="text-base font-normal">%</span></span>
        </div>
        <div className={`h-3 rounded-full overflow-hidden ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${totalPct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #34d399)' }}
          />
        </div>
        {/* Mini segmented bar showing breakdown */}
        <div className="flex gap-4 mt-3">
          <span className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#34d399]" /> Completed ({Math.round(stats.completedUnits)}u)
          </span>
          <span className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#60a5fa]" /> In Progress ({Math.round(stats.inProgressUnits)}u)
          </span>
          <span className="flex items-center gap-1.5 text-[11px]">
            <span className="w-2 h-2 rounded-full bg-[#a78bfa]" /> Planned ({Math.round(stats.plannedUnits)}u)
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-4">
        {/* Requirement Progress — left 3 cols */}
        <div className={`lg:col-span-3 ${cardCls} p-5`}>
          <h2 className="text-sm font-semibold mb-4">Requirement Progress</h2>
          <div className="space-y-2.5">
            {progressGroups.map(g => {
              const pct = g.total > 0 ? Math.min(100, Math.round((g.current / g.total) * 100)) : 0;
              const complete = g.current >= g.total;
              return (
                <div key={g.label} className="group">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      {complete && <CheckCircle size={12} className="text-[#34d399]" />}
                      <span className={`text-xs ${complete ? 'text-[#34d399]' : ''}`}>{g.label}</span>
                    </div>
                    <span className={`text-[11px] font-mono ${complete ? 'text-[#34d399]' : mutedText}`}>
                      {g.current}/{g.total}{g.isUnits ? 'u' : ''}
                    </span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: complete ? '#34d399' : g.color }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column — 2 cols */}
        <div className="lg:col-span-2 space-y-4">
          {/* Current Semester */}
          {currentSemester && (
            <div className={`${cardCls} p-5`}>
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Zap size={14} className="text-[#60a5fa]" />
                  <h2 className="text-sm font-semibold">{currentSemester.name}</h2>
                </div>
                <span className={`text-xs font-mono ${mutedText}`}>
                  {currentCourses.reduce((s, c) => s + c.units, 0)} units
                </span>
              </div>
              <div className="space-y-1.5">
                {currentCourses.map(course => (
                  <CourseCard key={course.id} course={course} onClick={onEditCourse} compact />
                ))}
                {currentCourses.length === 0 && (
                  <p className={`text-xs py-4 text-center ${mutedText}`}>No courses this semester</p>
                )}
              </div>
            </div>
          )}

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className={`${cardCls} p-5`}>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle size={14} className="text-amber-400" />
                <h2 className="text-sm font-semibold">Alerts</h2>
              </div>
              <div className="space-y-2">
                {alerts.slice(0, 6).map((a, i) => (
                  <p key={i} className={`text-[11px] leading-relaxed flex items-start gap-2
                    ${a.type === 'error' ? 'text-red-400' : a.type === 'warning' ? 'text-amber-400' : mutedText}
                  `}>
                    <span className="shrink-0 mt-1">
                      {a.type === 'error' ? '!' : a.type === 'warning' ? '!' : 'i'}
                    </span>
                    {a.msg}
                  </p>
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
    <div className={`p-4 rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`}>
      <div className="flex items-center gap-2 mb-2">
        <div className="w-6 h-6 rounded-md flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          <Icon size={13} style={{ color }} />
        </div>
        <span className={`text-[11px] font-medium ${darkMode ? 'text-[#6b7280]' : 'text-[#78716c]'}`}>{label}</span>
      </div>
      <div className="flex items-baseline gap-1.5">
        <span className="text-2xl font-mono font-bold">{Math.round(value)}</span>
        <span className={`text-[11px] ${darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]'}`}>{sub}</span>
      </div>
    </div>
  );
}
