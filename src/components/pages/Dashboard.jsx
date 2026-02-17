import { useMemo } from 'react';
import { AlertTriangle, CheckCircle, Clock, BookOpen, TrendingUp, Target, Zap, ArrowRight, Flame } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_CONFIG } from '../../data/categoryColors';
import CourseCard from '../shared/CourseCard';

export default function Dashboard({ onEditCourse }) {
  const { state, dispatch } = useApp();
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
  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`;
  const mutedText = darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]';

  // Calculate "streak" - consecutive semesters with courses
  const semesterCount = Object.values(state.semesters).filter(s => s.name !== 'AP Credit' && s.courseIds.length > 0).length;

  return (
    <div className="space-y-8">
      {/* Hero stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckCircle} label="Completed" value={stats.completedUnits} sub="units" color="#34d399" darkMode={darkMode} />
        <StatCard icon={Clock} label="In Progress" value={stats.inProgressUnits} sub="units" color="#60a5fa" darkMode={darkMode} />
        <StatCard icon={Target} label="Planned" value={stats.plannedUnits} sub="units" color="#a78bfa" darkMode={darkMode} />
        <StatCard icon={TrendingUp} label="Remaining" value={Math.max(0, 120 - stats.completedUnits - stats.inProgressUnits - stats.plannedUnits)} sub="to 120" color="#71717a" darkMode={darkMode} />
      </div>

      {/* Overall progress bar — big and prominent */}
      <div className={`${cardCls} p-8`}>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className="text-xl font-bold">Degree Progress</h2>
            <p className={`text-sm mt-1 ${mutedText}`}>
              {Math.round(stats.completedUnits + stats.inProgressUnits)} of 120 units completed or in progress
            </p>
          </div>
          <div className="text-right">
            <span className="text-4xl font-mono font-black">{totalPct}</span>
            <span className="text-lg font-normal ml-0.5">%</span>
          </div>
        </div>
        <div className={`h-4 rounded-full overflow-hidden ${darkMode ? 'bg-[#27272a]' : 'bg-[#f4f4f5]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${totalPct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #34d399)' }}
          />
        </div>
        <div className="flex flex-wrap gap-6 mt-4">
          <span className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full bg-[#34d399]" /> Completed ({Math.round(stats.completedUnits)}u)
          </span>
          <span className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full bg-[#60a5fa]" /> In Progress ({Math.round(stats.inProgressUnits)}u)
          </span>
          <span className="flex items-center gap-2 text-sm">
            <span className="w-3 h-3 rounded-full bg-[#a78bfa]" /> Planned ({Math.round(stats.plannedUnits)}u)
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Requirement Progress — left 3 cols */}
        <div className={`lg:col-span-3 ${cardCls} p-6`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className="text-base font-bold">Requirement Progress</h2>
            <button
              onClick={() => dispatch({ type: 'SET_PAGE', payload: 'requirements' })}
              className={`text-xs font-medium flex items-center gap-1 ${darkMode ? 'text-[#60a5fa] hover:text-[#93c5fd]' : 'text-[#3b82f6] hover:text-[#2563eb]'}`}
            >
              View all <ArrowRight size={12} />
            </button>
          </div>
          <div className="space-y-4">
            {progressGroups.map(g => {
              const pct = g.total > 0 ? Math.min(100, Math.round((g.current / g.total) * 100)) : 0;
              const complete = g.current >= g.total && g.total > 0;
              return (
                <div key={g.label}>
                  <div className="flex items-center justify-between mb-1.5">
                    <div className="flex items-center gap-2">
                      {complete && <CheckCircle size={14} className="text-[#34d399]" />}
                      <span className={`text-sm font-medium ${complete ? 'text-[#34d399]' : ''}`}>{g.label}</span>
                    </div>
                    <span className={`text-xs font-mono font-semibold ${complete ? 'text-[#34d399]' : mutedText}`}>
                      {g.current}/{g.total}{g.isUnits ? 'u' : ''}
                    </span>
                  </div>
                  <div className={`h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#27272a]' : 'bg-[#f4f4f5]'}`}>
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
        <div className="lg:col-span-2 space-y-6">
          {/* Quick Stats */}
          <div className={`${cardCls} p-6`}>
            <h2 className="text-base font-bold mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-[#27272a]/50' : 'bg-[#f4f4f5]'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen size={14} className="text-[#60a5fa]" />
                  <span className={`text-xs font-medium ${mutedText}`}>Courses</span>
                </div>
                <p className="text-2xl font-mono font-bold">{courses.length}</p>
              </div>
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-[#27272a]/50' : 'bg-[#f4f4f5]'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Flame size={14} className="text-[#f59e0b]" />
                  <span className={`text-xs font-medium ${mutedText}`}>Semesters</span>
                </div>
                <p className="text-2xl font-mono font-bold">{semesterCount}</p>
              </div>
            </div>
          </div>

          {/* Current Semester */}
          {currentSemester && (
            <div className={`${cardCls} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-[#60a5fa]" />
                  <h2 className="text-base font-bold">{currentSemester.name}</h2>
                </div>
                <span className={`text-sm font-mono font-semibold ${mutedText}`}>
                  {currentCourses.reduce((s, c) => s + c.units, 0)} units
                </span>
              </div>
              <div className="space-y-2">
                {currentCourses.map(course => (
                  <CourseCard key={course.id} course={course} onClick={onEditCourse} compact />
                ))}
                {currentCourses.length === 0 && (
                  <p className={`text-sm py-6 text-center ${mutedText}`}>No courses this semester</p>
                )}
              </div>
            </div>
          )}

          {/* Alerts */}
          {alerts.length > 0 && (
            <div className={`${cardCls} p-6`}>
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle size={16} className="text-amber-400" />
                <h2 className="text-base font-bold">Alerts</h2>
                <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${darkMode ? 'bg-amber-400/10 text-amber-400' : 'bg-amber-50 text-amber-600'}`}>
                  {alerts.length}
                </span>
              </div>
              <div className="space-y-3">
                {alerts.slice(0, 6).map((a, i) => (
                  <div key={i} className={`flex items-start gap-3 text-sm leading-relaxed
                    ${a.type === 'error' ? 'text-red-400' : a.type === 'warning' ? 'text-amber-400' : mutedText}
                  `}>
                    <span className={`shrink-0 mt-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                      ${a.type === 'error' ? 'bg-red-400/10' : a.type === 'warning' ? 'bg-amber-400/10' : darkMode ? 'bg-[#27272a]' : 'bg-[#f4f4f5]'}
                    `}>
                      {a.type === 'error' ? '!' : a.type === 'warning' ? '!' : 'i'}
                    </span>
                    <span>{a.msg}</span>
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
    <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`}>
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}15` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <span className={`text-sm font-medium ${darkMode ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-mono font-bold">{Math.round(value)}</span>
        <span className={`text-sm ${darkMode ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>{sub}</span>
      </div>
    </div>
  );
}
