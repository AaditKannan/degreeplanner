import { useState, useMemo } from 'react';
import { ChevronDown, ChevronRight, Plus, Check, Clock, Calendar, Star, X, CheckCircle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_CONFIG } from '../../data/categoryColors';

const GROUP_ORDER = [
  'MechE Lower Division',
  'MechE Upper Division',
  'Technical Electives',
  'EECS Minor',
  'Humanities & Social Sciences',
  'University Requirements',
];

const GROUP_COLORS = {
  'MechE Lower Division': '#60a5fa',
  'MechE Upper Division': '#3b82f6',
  'Technical Electives': '#8b5cf6',
  'EECS Minor': '#fbbf24',
  'Humanities & Social Sciences': '#34d399',
  'University Requirements': '#34d399',
};

export default function Requirements({ onEditCourse }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const buckets = Object.values(state.requirementBuckets);

  const grouped = {};
  buckets.forEach(b => {
    const group = b.group || 'Other';
    if (!grouped[group]) grouped[group] = [];
    grouped[group].push(b);
  });

  const sortedGroups = GROUP_ORDER.filter(g => grouped[g]).concat(
    Object.keys(grouped).filter(g => !GROUP_ORDER.includes(g))
  );

  const overall = useMemo(() => {
    let done = 0, total = 0;
    buckets.forEach(b => {
      const linked = b.linkedCourseIds.map(id => state.courses[id]).filter(Boolean);
      const completedLinked = linked.filter(c => c.status === 'completed' || c.status === 'in-progress');
      if (b.requiredUnits) {
        done += Math.min(completedLinked.reduce((s, c) => s + c.units, 0), b.requiredUnits);
        total += b.requiredUnits;
      } else {
        done += Math.min(completedLinked.length, b.requiredCount || 0);
        total += b.requiredCount || 0;
      }
    });
    return { done, total, pct: total > 0 ? Math.round((done / total) * 100) : 0 };
  }, [buckets, state.courses]);

  const cardCls = `rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`;
  const borderCls = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const mutedText = darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]';

  return (
    <div className="space-y-6">
      {/* Overall progress header */}
      <div className={`${cardCls} p-5`}>
        <div className="flex items-center justify-between mb-3">
          <div>
            <h2 className="text-sm font-semibold">Overall Requirement Progress</h2>
            <p className={`text-xs mt-0.5 ${mutedText}`}>Based on your SAA degree audit</p>
          </div>
          <div className="text-right">
            <span className="text-2xl font-mono font-bold">{overall.pct}<span className="text-sm font-normal">%</span></span>
          </div>
        </div>
        <div className={`h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${overall.pct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #34d399)' }}
          />
        </div>
        <div className="flex flex-wrap gap-3 mt-4">
          {sortedGroups.map(groupName => {
            const groupBuckets = grouped[groupName];
            let gDone = 0, gTotal = 0;
            groupBuckets.forEach(b => {
              const linked = b.linkedCourseIds.map(id => state.courses[id]).filter(Boolean);
              const done = linked.filter(c => c.status === 'completed' || c.status === 'in-progress');
              if (b.requiredUnits) {
                gDone += Math.min(done.reduce((s, c) => s + c.units, 0), b.requiredUnits);
                gTotal += b.requiredUnits;
              } else {
                gDone += Math.min(done.length, b.requiredCount || 0);
                gTotal += b.requiredCount || 0;
              }
            });
            const complete = gDone >= gTotal;
            const color = GROUP_COLORS[groupName] || '#64748b';
            return (
              <div key={groupName} className="flex items-center gap-1.5">
                {complete
                  ? <CheckCircle size={12} className="text-[#34d399]" />
                  : <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
                }
                <span className={`text-[11px] ${complete ? 'text-[#34d399]' : mutedText}`}>{groupName}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Requirement groups */}
      <div className="space-y-4">
        {sortedGroups.map(groupName => (
          <RequirementGroup
            key={groupName}
            name={groupName}
            buckets={grouped[groupName]}
            darkMode={darkMode}
            onEditCourse={onEditCourse}
            accentColor={GROUP_COLORS[groupName]}
            cardCls={cardCls}
            borderCls={borderCls}
            mutedText={mutedText}
          />
        ))}
      </div>
    </div>
  );
}

function RequirementGroup({ name, buckets, darkMode, onEditCourse, accentColor, cardCls, borderCls, mutedText }) {
  const [expanded, setExpanded] = useState(true);

  const { state } = useApp();
  let groupDone = 0, groupTotal = 0;
  buckets.forEach(b => {
    const linked = b.linkedCourseIds.map(id => state.courses[id]).filter(Boolean);
    const done = linked.filter(c => c.status === 'completed' || c.status === 'in-progress');
    if (b.requiredUnits) {
      groupDone += Math.min(done.reduce((s, c) => s + c.units, 0), b.requiredUnits);
      groupTotal += b.requiredUnits;
    } else {
      groupDone += Math.min(done.length, b.requiredCount || 0);
      groupTotal += b.requiredCount || 0;
    }
  });

  const isComplete = groupDone >= groupTotal;
  const pct = groupTotal > 0 ? Math.min(100, Math.round((groupDone / groupTotal) * 100)) : 0;

  return (
    <div className={cardCls}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-1 h-5 rounded-full"
            style={{ backgroundColor: isComplete ? '#34d399' : accentColor }}
          />
          {expanded ? <ChevronDown size={15} className={mutedText} /> : <ChevronRight size={15} className={mutedText} />}
          <h2 className="text-sm font-semibold flex items-center gap-2">
            {name}
            {isComplete && <CheckCircle size={13} className="text-[#34d399]" />}
          </h2>
        </div>
        <div className="flex items-center gap-3">
          <div className={`w-20 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: isComplete ? '#34d399' : accentColor }}
            />
          </div>
          <span className={`text-xs font-mono ${isComplete ? 'text-[#34d399]' : mutedText}`}>
            {groupDone}/{groupTotal}
          </span>
        </div>
      </button>

      {expanded && (
        <div className={`px-5 pb-5 space-y-4 border-t ${borderCls} pt-4`}>
          {buckets.map(bucket => (
            <RequirementBucket
              key={bucket.id}
              bucket={bucket}
              darkMode={darkMode}
              onEditCourse={onEditCourse}
              borderCls={borderCls}
              mutedText={mutedText}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RequirementBucket({ bucket, darkMode, onEditCourse, borderCls, mutedText }) {
  const { state, dispatch } = useApp();
  const [showAssign, setShowAssign] = useState(false);
  const [assignSearch, setAssignSearch] = useState('');

  const linkedCourses = bucket.linkedCourseIds
    .map(id => state.courses[id])
    .filter(Boolean);

  const doneCourses = linkedCourses.filter(c => c.status === 'completed' || c.status === 'in-progress');

  let current, total, unit;
  if (bucket.requiredUnits) {
    current = doneCourses.reduce((s, c) => s + c.units, 0);
    total = bucket.requiredUnits;
    unit = 'units';
  } else {
    current = Math.min(doneCourses.length, bucket.requiredCount || 0);
    total = bucket.requiredCount || 0;
  }

  const isComplete = current >= total;
  const pct = total > 0 ? Math.min(100, Math.round((current / total) * 100)) : 0;
  const catColor = CATEGORY_CONFIG[bucket.category]?.color || '#64748b';

  const availableCourses = Object.values(state.courses).filter(c => {
    if (bucket.linkedCourseIds.includes(c.id)) return false;
    if (assignSearch) {
      const q = assignSearch.toLowerCase();
      return c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q);
    }
    return true;
  });

  const statusIcon = (status) => {
    switch (status) {
      case 'completed': return <Check size={11} className="text-[#34d399]" />;
      case 'in-progress': return <Clock size={11} className="text-[#60a5fa]" />;
      case 'planned': return <Calendar size={11} className="text-[#a78bfa]" />;
      case 'wishlist': return <Star size={11} className="text-[#64748b]" />;
      default: return null;
    }
  };

  return (
    <div className={`rounded-lg p-4 ${darkMode ? 'bg-[#0c0c0c]' : 'bg-[#e8e4de]'}`}>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold">{bucket.label}</span>
          {isComplete && <CheckCircle size={12} className="text-[#34d399]" />}
        </div>
        <span className={`text-[11px] font-mono font-medium ${isComplete ? 'text-[#34d399]' : ''}`}>
          {current}/{total}{unit ? ` ${unit}` : ''}
        </span>
      </div>

      <div className={`h-1 rounded-full mb-2 ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#d6d3cd]'}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: isComplete ? '#34d399' : catColor }}
        />
      </div>

      {bucket.description && (
        <p className={`text-[11px] mb-3 leading-relaxed ${mutedText}`}>{bucket.description}</p>
      )}

      <div className="space-y-1.5">
        {linkedCourses.map(course => (
          <div
            key={course.id}
            onClick={() => onEditCourse(course)}
            className={`flex items-center gap-2.5 px-3 py-2 rounded-lg cursor-pointer text-xs transition-colors group
              ${darkMode ? 'hover:bg-[#141414]' : 'hover:bg-[#ede9e3]'}
            `}
          >
            {statusIcon(course.status)}
            <span className="font-mono text-[11px] font-semibold">{course.code}</span>
            <span className={`truncate flex-1 ${darkMode ? 'text-[#6b7280]' : 'text-[#78716c]'}`}>{course.title}</span>
            <span className={`font-mono text-[10px] ${mutedText}`}>{course.units}u</span>
            {course.grade && (
              <span className="font-mono text-[10px] font-medium px-1.5 py-0.5 rounded bg-[#34d399]/10 text-[#34d399]">{course.grade}</span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                dispatch({
                  type: 'UNASSIGN_COURSE_FROM_BUCKET',
                  payload: { bucketId: bucket.id, courseId: course.id },
                });
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity"
            >
              <X size={12} className="text-red-400/60 hover:text-red-400" />
            </button>
          </div>
        ))}

        {!isComplete && (
          <div>
            <button
              onClick={() => setShowAssign(!showAssign)}
              className={`flex items-center gap-2 px-3 py-2 rounded-lg w-full text-xs border border-dashed transition-all
                ${darkMode
                  ? 'border-[#252525] text-[#4a5568] hover:border-[#404040] hover:text-[#6b7280]'
                  : 'border-[#c4c0ba] text-[#94a3b8] hover:border-[#aaa] hover:text-[#78716c]'
                }
              `}
            >
              <Plus size={12} />
              <span>Assign course</span>
            </button>

            {showAssign && (
              <div className={`mt-2 rounded-lg border overflow-hidden ${darkMode ? 'bg-[#0a0a0a] border-[#1e1e1e]' : 'bg-white border-[#d6d3cd]'}`}>
                <div className="p-2">
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={assignSearch}
                    onChange={e => setAssignSearch(e.target.value)}
                    className={`w-full px-2.5 py-1.5 rounded text-xs border ${borderCls} ${darkMode ? 'bg-[#111111] text-[#e2e8f0]' : 'bg-[#f5f2ee] text-[#1a202c]'} focus:outline-none`}
                    autoFocus
                  />
                </div>
                <div className="max-h-40 overflow-y-auto px-1 pb-1">
                  {availableCourses.length === 0 ? (
                    <p className={`text-[11px] px-3 py-2 ${mutedText}`}>No matching courses found</p>
                  ) : (
                    availableCourses.slice(0, 15).map(course => (
                      <button
                        key={course.id}
                        onClick={() => {
                          dispatch({
                            type: 'ASSIGN_COURSE_TO_BUCKET',
                            payload: { bucketId: bucket.id, courseId: course.id },
                          });
                          setShowAssign(false);
                          setAssignSearch('');
                        }}
                        className={`w-full flex items-center gap-2 px-3 py-2 rounded-md text-xs text-left transition-colors
                          ${darkMode ? 'hover:bg-[#141414]' : 'hover:bg-[#ede9e3]'}
                        `}
                      >
                        {statusIcon(course.status)}
                        <span className="font-mono text-[10px] font-medium">{course.code}</span>
                        <span className={`truncate ${mutedText}`}>{course.title}</span>
                        <span className={`font-mono text-[10px] ml-auto ${mutedText}`}>{course.units}u</span>
                      </button>
                    ))
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
