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

  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`;
  const borderCls = darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]';
  const mutedText = darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]';

  return (
    <div className="space-y-8">
      {/* Overall progress header */}
      <div className={`${cardCls} p-8`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold">Requirement Progress</h2>
            <p className={`text-sm mt-1 ${mutedText}`}>Based on your SAA degree audit</p>
          </div>
          <div className="text-right">
            <span className="text-4xl font-mono font-black">{overall.pct}</span>
            <span className="text-lg font-normal ml-0.5">%</span>
          </div>
        </div>
        <div className={`h-3.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#27272a]' : 'bg-[#f4f4f5]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${overall.pct}%`, background: 'linear-gradient(90deg, #3b82f6, #60a5fa, #34d399)' }}
          />
        </div>
        <div className="flex flex-wrap gap-4 mt-5">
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
            const complete = gDone >= gTotal && gTotal > 0;
            const color = GROUP_COLORS[groupName] || '#64748b';
            return (
              <div key={groupName} className="flex items-center gap-2">
                {complete
                  ? <CheckCircle size={14} className="text-[#34d399]" />
                  : <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                }
                <span className={`text-sm ${complete ? 'text-[#34d399] font-medium' : mutedText}`}>{groupName}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Requirement groups */}
      <div className="space-y-5">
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

  const isComplete = groupDone >= groupTotal && groupTotal > 0;
  const pct = groupTotal > 0 ? Math.min(100, Math.round((groupDone / groupTotal) * 100)) : 0;

  return (
    <div className={cardCls}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-6 py-5 hover:opacity-80 transition-opacity"
      >
        <div className="flex items-center gap-3">
          <div
            className="w-1.5 h-6 rounded-full"
            style={{ backgroundColor: isComplete ? '#34d399' : accentColor }}
          />
          {expanded ? <ChevronDown size={16} className={mutedText} /> : <ChevronRight size={16} className={mutedText} />}
          <h2 className="text-base font-bold flex items-center gap-2">
            {name}
            {isComplete && <CheckCircle size={15} className="text-[#34d399]" />}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className={`w-24 h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#27272a]' : 'bg-[#f4f4f5]'}`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: isComplete ? '#34d399' : accentColor }}
            />
          </div>
          <span className={`text-sm font-mono font-semibold ${isComplete ? 'text-[#34d399]' : mutedText}`}>
            {groupDone}/{groupTotal}
          </span>
        </div>
      </button>

      {expanded && (
        <div className={`px-6 pb-6 space-y-4 border-t ${borderCls} pt-5`}>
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

  const isComplete = current >= total && total > 0;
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
      case 'completed': return <Check size={13} className="text-[#34d399]" />;
      case 'in-progress': return <Clock size={13} className="text-[#60a5fa]" />;
      case 'planned': return <Calendar size={13} className="text-[#a78bfa]" />;
      case 'wishlist': return <Star size={13} className="text-[#64748b]" />;
      default: return null;
    }
  };

  return (
    <div className={`rounded-xl p-5 ${darkMode ? 'bg-[#09090b]' : 'bg-[#fafaf9]'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold">{bucket.label}</span>
          {isComplete && <CheckCircle size={14} className="text-[#34d399]" />}
        </div>
        <span className={`text-sm font-mono font-semibold ${isComplete ? 'text-[#34d399]' : ''}`}>
          {current}/{total}{unit ? ` ${unit}` : ''}
        </span>
      </div>

      <div className={`h-1.5 rounded-full mb-3 ${darkMode ? 'bg-[#27272a]' : 'bg-[#e4e4e7]'}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: isComplete ? '#34d399' : catColor }}
        />
      </div>

      {bucket.description && (
        <p className={`text-sm mb-4 leading-relaxed ${mutedText}`}>{bucket.description}</p>
      )}

      <div className="space-y-2">
        {linkedCourses.map(course => (
          <div
            key={course.id}
            onClick={() => onEditCourse(course)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer text-sm transition-colors group
              ${darkMode ? 'hover:bg-[#18181b]' : 'hover:bg-[#f4f4f5]'}
            `}
          >
            {statusIcon(course.status)}
            <span className="font-mono text-sm font-semibold">{course.code}</span>
            <span className={`truncate flex-1 ${darkMode ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>{course.title}</span>
            <span className={`font-mono text-xs ${mutedText}`}>{course.units}u</span>
            {course.grade && (
              <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-md bg-[#34d399]/10 text-[#34d399]">{course.grade}</span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                dispatch({
                  type: 'UNASSIGN_COURSE_FROM_BUCKET',
                  payload: { bucketId: bucket.id, courseId: course.id },
                });
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-red-400/10"
            >
              <X size={14} className="text-red-400/60 hover:text-red-400" />
            </button>
          </div>
        ))}

        {!isComplete && (
          <div>
            <button
              onClick={() => setShowAssign(!showAssign)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg w-full text-sm border border-dashed transition-all
                ${darkMode
                  ? 'border-[#3f3f46] text-[#52525b] hover:border-[#52525b] hover:text-[#71717a]'
                  : 'border-[#d4d4d8] text-[#a1a1aa] hover:border-[#a1a1aa] hover:text-[#71717a]'
                }
              `}
            >
              <Plus size={14} />
              <span>Assign course</span>
            </button>

            {showAssign && (
              <div className={`mt-2 rounded-xl border overflow-hidden ${darkMode ? 'bg-[#09090b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`}>
                <div className="p-3">
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={assignSearch}
                    onChange={e => setAssignSearch(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg text-sm border ${borderCls} ${darkMode ? 'bg-[#18181b] text-[#e4e4e7]' : 'bg-[#fafaf9] text-[#1c1917]'} focus:outline-none focus:ring-2 focus:ring-[#60a5fa]/30`}
                    autoFocus
                  />
                </div>
                <div className="max-h-48 overflow-y-auto px-2 pb-2">
                  {availableCourses.length === 0 ? (
                    <p className={`text-sm px-3 py-3 text-center ${mutedText}`}>No matching courses found</p>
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
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm text-left transition-colors
                          ${darkMode ? 'hover:bg-[#18181b]' : 'hover:bg-[#f4f4f5]'}
                        `}
                      >
                        {statusIcon(course.status)}
                        <span className="font-mono text-xs font-semibold">{course.code}</span>
                        <span className={`truncate ${mutedText}`}>{course.title}</span>
                        <span className={`font-mono text-xs ml-auto ${mutedText}`}>{course.units}u</span>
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
