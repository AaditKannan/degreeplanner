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
      { label: 'Lower Div Math', ...calc('meche-lower-math'), color: '#e67e22' },
      { label: 'Lower Div Physics', ...calc('meche-lower-physics'), color: '#e67e22' },
      { label: 'Lower Div Chem', ...calc('meche-lower-chem'), color: '#e67e22' },
      { label: 'Lower Div Engineering', ...calc('meche-lower-eng'), color: '#e67e22' },
      { label: 'ME Upper Core', ...calc('meche-upper-core'), color: '#d35400' },
      { label: 'Tech Electives', ...calc('meche-tech-elective'), color: '#9b59b6' },
      { label: 'EECS Lower Div', ...calc('eecs-lower'), color: '#2ecc71' },
      { label: 'EECS Upper Div', ...calc('eecs-upper'), color: '#27ae60' },
      { label: 'H&SS Upper Div', ...calc('hss-upper-div'), color: '#3498db' },
      { label: 'H&SS Additional', ...calc('hss-additional'), color: '#3498db' },
      { label: 'American Cultures', ...calc('american-cultures'), color: '#1abc9c' },
      { label: 'Reading & Comp', ...calc('reading-comp'), color: '#1abc9c' },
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
  const cardCls = `rounded-lg border ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`;
  const mutedText = darkMode ? 'text-[#666]' : 'text-[#999]';

  // Calculate "streak" - consecutive semesters with courses
  const semesterCount = Object.values(state.semesters).filter(s => s.name !== 'AP Credit' && s.courseIds.length > 0).length;

  return (
    <div className="space-y-8">
      {/* Hero stats row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={CheckCircle} label="Completed" value={stats.completedUnits} sub="units" color="#2ecc71" darkMode={darkMode} />
        <StatCard icon={Clock} label="In Progress" value={stats.inProgressUnits} sub="units" color="#e67e22" darkMode={darkMode} />
        <StatCard icon={Target} label="Planned" value={stats.plannedUnits} sub="units" color="#9b59b6" darkMode={darkMode} />
        <StatCard icon={TrendingUp} label="Remaining" value={Math.max(0, 120 - stats.completedUnits - stats.inProgressUnits - stats.plannedUnits)} sub="to 120" color="#666" darkMode={darkMode} />
      </div>

      {/* Overall progress bar — big and prominent */}
      <div className={`${cardCls} p-8`}>
        <div className="flex items-end justify-between mb-5">
          <div>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>Degree Progress</h2>
            <p className={`text-sm mt-1 ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>
              {Math.round(stats.completedUnits + stats.inProgressUnits)} of 120 units completed or in progress
            </p>
          </div>
          <div className="text-right">
            <span className={`text-4xl font-mono font-black ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{totalPct}</span>
            <span className={`text-lg font-normal ml-0.5 ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>%</span>
          </div>
        </div>
        <div className={`h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#222]' : 'bg-[#f0f0f0]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${totalPct}%`, background: 'linear-gradient(90deg, #e67e22, #2ecc71)' }}
          />
        </div>
        <div className="flex flex-wrap gap-6 mt-4">
          <span className={`flex items-center gap-2 text-sm ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>
            <span className="w-2 h-2 rounded-full bg-[#2ecc71]" /> Completed ({Math.round(stats.completedUnits)}u)
          </span>
          <span className={`flex items-center gap-2 text-sm ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>
            <span className="w-2 h-2 rounded-full bg-[#e67e22]" /> In Progress ({Math.round(stats.inProgressUnits)}u)
          </span>
          <span className={`flex items-center gap-2 text-sm ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>
            <span className="w-2 h-2 rounded-full bg-[#9b59b6]" /> Planned ({Math.round(stats.plannedUnits)}u)
          </span>
        </div>
      </div>

      <div className="grid lg:grid-cols-5 gap-6">
        {/* Requirement Progress — left 3 cols */}
        <div className={`lg:col-span-3 ${cardCls} p-6`}>
          <div className="flex items-center justify-between mb-5">
            <h2 className={`text-base font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>Requirement Progress</h2>
            <button
              onClick={() => dispatch({ type: 'SET_PAGE', payload: 'requirements' })}
              className="text-xs font-medium flex items-center gap-1 text-[#e67e22] hover:text-[#d35400]"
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
                      {complete && <CheckCircle size={14} className="text-[#2ecc71]" />}
                      <span className={`text-sm font-medium ${complete ? 'text-[#2ecc71]' : darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{g.label}</span>
                    </div>
                    <span className={`text-xs font-mono font-semibold ${complete ? 'text-[#2ecc71]' : mutedText}`}>
                      {g.current}/{g.total}{g.isUnits ? 'u' : ''}
                    </span>
                  </div>
                  <div className={`h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#222]' : 'bg-[#f0f0f0]'}`}>
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${pct}%`, backgroundColor: complete ? '#2ecc71' : g.color }}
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
            <h2 className={`text-base font-semibold mb-4 ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>Quick Stats</h2>
            <div className="grid grid-cols-2 gap-4">
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-[#222]' : 'bg-[#f5f5f5]'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <BookOpen size={14} className="text-[#e67e22]" />
                  <span className={`text-xs font-medium ${mutedText}`}>Courses</span>
                </div>
                <p className={`text-2xl font-mono font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{courses.length}</p>
              </div>
              <div className={`p-3 rounded-lg ${darkMode ? 'bg-[#222]' : 'bg-[#f5f5f5]'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <Flame size={14} className="text-[#e67e22]" />
                  <span className={`text-xs font-medium ${mutedText}`}>Semesters</span>
                </div>
                <p className={`text-2xl font-mono font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{semesterCount}</p>
              </div>
            </div>
          </div>

          {/* Current Semester */}
          {currentSemester && (
            <div className={`${cardCls} p-6`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Zap size={16} className="text-[#e67e22]" />
                  <h2 className={`text-base font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{currentSemester.name}</h2>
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
                <AlertTriangle size={16} className="text-[#e67e22]" />
                <h2 className={`text-base font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>Alerts</h2>
                <span className={`text-xs font-mono px-2 py-0.5 rounded-full ${darkMode ? 'bg-[#e67e22]/10 text-[#e67e22]' : 'bg-[#e67e22]/10 text-[#e67e22]'}`}>
                  {alerts.length}
                </span>
              </div>
              <div className="space-y-3">
                {alerts.slice(0, 6).map((a, i) => (
                  <div key={i} className={`flex items-start gap-3 text-sm leading-relaxed
                    ${a.type === 'error' ? 'text-[#e74c3c]' : a.type === 'warning' ? 'text-[#e67e22]' : darkMode ? 'text-[#999]' : 'text-[#666]'}
                  `}>
                    <span className={`shrink-0 mt-0.5 w-1 h-4 rounded-full
                      ${a.type === 'error' ? 'bg-[#e74c3c]' : a.type === 'warning' ? 'bg-[#e67e22]' : darkMode ? 'bg-[#2a2a2a]' : 'bg-[#e5e5e5]'}
                    `} />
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
    <div className={`p-5 rounded-lg border ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`}>
      <div className="flex items-center gap-2.5 mb-3">
        <div className="w-8 h-8 rounded-full flex items-center justify-center" style={{ backgroundColor: `${color}1a` }}>
          <Icon size={16} style={{ color }} />
        </div>
        <span className={`text-[13px] font-medium ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>{label}</span>
      </div>
      <div className="flex items-baseline gap-2">
        <span className={`text-3xl font-mono font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{Math.round(value)}</span>
        <span className={`text-sm ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>{sub}</span>
      </div>
    </div>
  );
}
