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
  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#151922] border-[#1e2736]' : 'bg-white border-[#e2e8f0]'}`;
  const mutedText = darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]';

  // Calculate "streak" - consecutive semesters with courses
  const semesterCount = Object.values(state.semesters).filter(s => s.name !== 'AP Credit' && s.courseIds.length > 0).length;

  return (
    <div className="space-y-8">
      {/* Hero stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckCircle} label="Completed" value={stats.completedUnits} sub="units" color="#22c55e" darkMode={darkMode} />
        <StatCard icon={Clock} label="In Progress" value={stats.inProgressUnits} sub="units" color="#3b82f6" darkMode={darkMode} />
        <StatCard icon={Target} label="Planned" value={stats.plannedUnits} sub="units" color="#8b5cf6" darkMode={darkMode} />
        <StatCard icon={TrendingUp} label="Remaining" value={Math.max(0, 120 - stats.completedUnits - stats.inProgressUnits - stats.plannedUnits)} sub="to 120" color="#64748b" darkMode={darkMode} />
      </div>

      {/* Overall progress bar — big and prominent */}
      <div className={`${cardCls} p-8`}>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>Degree Progress</h2>
            <p className={`text-sm mt-1 ${mutedText}`}>
              {Math.round(stats.completedUnits + stats.inProgressUnits)} of 120 units completed or in progress
            </p>
          </div>
          <div className="text-right">
            <span className={`text-[40px] font-mono font-black ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>{totalPct}</span>
            <span className={`text-lg font-normal ml-0.5 ${darkMode ? 'text-[#94a3b8]' : 'text-[#475569]'}`}>%</span>
          </div>
        </div>
        <div className={`h-3 rounded-full overflow-hidden ${darkMode ? 'bg-[#1b2130]' : 'bg-[#f1f5f9]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${totalPct}%`, background: 'linear-gradient(90deg, #3b82f6, #22c55e)' }}
          />
        </div>
        <div className="flex flex-wrap gap-6 mt-4">
          <span className={`flex items-center gap-2 text-sm ${darkMode ? 'text-[#94a3b8]' : 'text-[#475569]'}`}>
            <span className="w-2 h-2 rounded-full bg-[#22c55e]" /> Completed ({Math.round(stats.completedUnits)}u)
          </span>
          <span className={`flex items-center gap-2 text-sm ${darkMode ? 'text-[#94a3b8]' : 'text-[#475569]'}`}>
            <span className="w-2 h-2 rounded-full bg-[#3b82f6]" /> In Progress ({Math.round(stats.inProgressUnits)}u)
          </span>
          <span className={`flex items-center gap-2 text-sm ${darkMode ? 'text-[#94a3b8]' : 'text-[#475569]'}`}>
            <span className="w-2 h-2 rounded-full bg-[#a78bfa]" /> Planned ({Math.round(stats.plannedUnits)}u)
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Requirement Progress — left 3 cols */}
        <div className={`lg:col-span-3 ${cardCls} p-6`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className={`text-lg font-semibold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>Requirement Progress</h2>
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
                      {complete && <CheckCircle size={14} className="text-[#22c55e]" />}
                      <span className={`text-sm font-medium ${complete ? 'text-[#22c55e]' : darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>{g.label}</span>
                    </div>
                    <span className={`text-xs font-mono font-semibold ${complete ? 'text-[#22c55e]' : mutedText}`}>
                      {g.current}/{g.total}{g.isUnits ? 'u' : ''}
                    </span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#1b2130]' : 'bg-[#f1f5f9]'}`}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: complete ? '#22c55e' : g.color }}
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
            <h2 className={`text-lg font-semibold mb-4 ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-[#0f1115]' : 'bg-[#f8fafc]'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen size={14} className="text-[#3b82f6]" />
                  <span className={`text-xs font-medium ${mutedText}`}>Courses</span>
                </div>
                <p className={`text-2xl font-mono font-bold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>{courses.length}</p>
              </div>
              <div className={`p-3 rounded-xl ${darkMode ? 'bg-[#0f1115]' : 'bg-[#f8fafc]'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Flame size={14} className="text-[#f59e0b]" />
                  <span className={`text-xs font-medium ${mutedText}`}>Semesters</span>
                </div>
                <p className={`text-2xl font-mono font-bold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>{semesterCount}</p>
              </div>
            </div>
          </div>

          {/* Current Semester */}
          {currentSemester && (
            <div className={`${cardCls} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-[#3b82f6]" />
                  <h2 className={`text-lg font-semibold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>{currentSemester.name}</h2>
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
                <AlertTriangle size={16} className="text-[#f59e0b]" />
                <h2 className={`text-lg font-semibold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>Alerts</h2>
                <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${darkMode ? 'bg-[#f59e0b]/10 text-[#f59e0b]' : 'bg-amber-50 text-amber-600'}`}>
                  {alerts.length}
                </span>
              </div>
              <div className="space-y-3">
                {alerts.slice(0, 6).map((a, i) => (
                  <div key={i} className={`flex items-start gap-3 text-sm leading-relaxed
                    ${a.type === 'error' ? 'text-[#ef4444]' : a.type === 'warning' ? 'text-[#f59e0b]' : mutedText}
                  `}>
                    <span className={`shrink-0 mt-1 w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold
                      ${a.type === 'error' ? 'bg-[#ef4444]/10' : a.type === 'warning' ? 'bg-[#f59e0b]/10' : darkMode ? 'bg-[#1b2130]' : 'bg-[#f1f5f9]'}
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
    <div className={`p-5 rounded-2xl border ${darkMode ? 'bg-[#151922] border-[#1e2736]' : 'bg-white border-[#e2e8f0]'}`}>
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-lg flex items-center justify-center" style={{ backgroundColor: `${color}1a` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <span className="text-[13px] font-medium text-[#94a3b8]">{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-[32px] font-mono font-bold ${darkMode ? 'text-[#f1f5f9]' : 'text-[#0f172a]'}`}>{Math.round(value)}</span>
        <span className={`text-sm ${darkMode ? 'text-[#475569]' : 'text-[#94a3b8]'}`}>{sub}</span>
      </div>
    </div>
  );
}
