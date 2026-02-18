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
  'MechE Lower Division': '#e67e22',
  'MechE Upper Division': '#d35400',
  'Technical Electives': '#9b59b6',
  'EECS Minor': '#2ecc71',
  'Humanities & Social Sciences': '#3498db',
  'University Requirements': '#1abc9c',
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

  const surface = darkMode ? 'bg-[#1a1a1a]' : 'bg-white';
  const border = darkMode ? 'border-[#2a2a2a]' : 'border-[#e0e0e0]';
  const cardCls = `rounded-xl border ${surface} ${border}`;

  return (
    <div className="space-y-6">
      {/* Overall progress header */}
      <div className={`${cardCls} p-6 sm:p-8`}>
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-5">
          <div>
            <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
              Requirement Progress
            </h2>
            <p className={`text-sm mt-1 ${darkMode ? 'text-[#888]' : 'text-[#777]'}`}>
              Based on your SAA degree audit
            </p>
          </div>
          <div className="flex items-baseline gap-1">
            <span className={`text-5xl font-mono font-black leading-none ${darkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
              {overall.pct}
            </span>
            <span className={`text-xl ${darkMode ? 'text-[#888]' : 'text-[#777]'}`}>%</span>
          </div>
        </div>

        {/* Big progress bar */}
        <div className={`h-3 rounded-full overflow-hidden ${darkMode ? 'bg-[#2a2a2a]' : 'bg-[#eee]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${overall.pct}%`, background: 'linear-gradient(90deg, #e67e22, #2ecc71)' }}
          />
        </div>

        {/* Group legend */}
        <div className="flex flex-wrap gap-x-5 gap-y-2 mt-5">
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
            const color = GROUP_COLORS[groupName] || '#666';
            return (
              <div key={groupName} className="flex items-center gap-2">
                {complete
                  ? <CheckCircle size={14} className="text-[#2ecc71]" />
                  : <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: color }} />
                }
                <span className={`text-[13px] ${complete ? 'text-[#2ecc71] font-semibold' : darkMode ? 'text-[#aaa]' : 'text-[#666]'}`}>
                  {groupName}
                </span>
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
            border={border}
          />
        ))}
      </div>
    </div>
  );
}

function RequirementGroup({ name, buckets, darkMode, onEditCourse, accentColor, cardCls, border }) {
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
      {/* Group header — always visible and prominent */}
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-center justify-between px-5 sm:px-6 py-4 transition-colors ${darkMode ? 'hover:bg-[#1e1e1e]' : 'hover:bg-[#fafafa]'}`}
      >
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="w-1.5 h-7 rounded-full shrink-0"
            style={{ backgroundColor: isComplete ? '#2ecc71' : accentColor }}
          />
          {expanded ? <ChevronDown size={18} className={darkMode ? 'text-[#666]' : 'text-[#999]'} /> : <ChevronRight size={18} className={darkMode ? 'text-[#666]' : 'text-[#999]'} />}
          <h2 className={`text-[15px] font-bold flex items-center gap-2 ${darkMode ? 'text-white' : 'text-[#1a1a1a]'}`}>
            {name}
            {isComplete && <CheckCircle size={16} className="text-[#2ecc71]" />}
          </h2>
        </div>
        <div className="flex items-center gap-4 shrink-0">
          <div className={`w-28 h-2 rounded-full overflow-hidden ${darkMode ? 'bg-[#2a2a2a]' : 'bg-[#eee]'}`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: isComplete ? '#2ecc71' : accentColor }}
            />
          </div>
          <span className={`text-[13px] font-mono font-bold min-w-[50px] text-right ${isComplete ? 'text-[#2ecc71]' : darkMode ? 'text-[#aaa]' : 'text-[#666]'}`}>
            {groupDone}/{groupTotal}
          </span>
        </div>
      </button>

      {expanded && (
        <div className={`px-5 sm:px-6 pb-5 space-y-4 border-t ${border} pt-4`}>
          {buckets.map(bucket => (
            <RequirementBucket
              key={bucket.id}
              bucket={bucket}
              darkMode={darkMode}
              onEditCourse={onEditCourse}
              border={border}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RequirementBucket({ bucket, darkMode, onEditCourse, border }) {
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
  const catColor = CATEGORY_CONFIG[bucket.category]?.color || '#777';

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
      case 'completed': return <Check size={14} className="text-[#2ecc71]" />;
      case 'in-progress': return <Clock size={14} className="text-[#e67e22]" />;
      case 'planned': return <Calendar size={14} className="text-[#9b59b6]" />;
      case 'wishlist': return <Star size={14} className="text-[#777]" />;
      default: return null;
    }
  };

  return (
    <div className={`rounded-lg p-4 sm:p-5 ${darkMode ? 'bg-[#222]' : 'bg-[#f7f7f7]'}`}>
      {/* Bucket header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-[14px] font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
            {bucket.label}
          </span>
          {isComplete && <CheckCircle size={15} className="text-[#2ecc71]" />}
        </div>
        <span className={`text-[13px] font-mono font-bold ${isComplete ? 'text-[#2ecc71]' : darkMode ? 'text-[#aaa]' : 'text-[#666]'}`}>
          {current}/{total}{unit ? ` ${unit}` : ''}
        </span>
      </div>

      {/* Progress bar */}
      <div className={`h-2 rounded-full mb-4 ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#e5e5e5]'}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: isComplete ? '#2ecc71' : catColor }}
        />
      </div>

      {bucket.description && (
        <p className={`text-[13px] mb-4 leading-relaxed ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>
          {bucket.description}
        </p>
      )}

      {/* Linked courses */}
      <div className="space-y-1.5">
        {linkedCourses.map(course => (
          <div
            key={course.id}
            onClick={() => onEditCourse(course)}
            className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer text-[13px] transition-colors group
              ${darkMode ? 'hover:bg-[#2a2a2a]' : 'hover:bg-[#eee]'}
            `}
          >
            <span className="shrink-0">{statusIcon(course.status)}</span>
            <span className={`font-mono font-bold shrink-0 ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
              {course.code}
            </span>
            <span className={`flex-1 ${darkMode ? 'text-[#aaa]' : 'text-[#555]'}`}>
              {course.title}
            </span>
            <span className={`font-mono text-[12px] shrink-0 ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>
              {course.units}u
            </span>
            {course.grade && (
              <span className="font-mono text-[12px] font-bold px-2 py-0.5 rounded-md bg-[#2ecc71]/15 text-[#2ecc71] shrink-0">
                {course.grade}
              </span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                dispatch({
                  type: 'UNASSIGN_COURSE_FROM_BUCKET',
                  payload: { bucketId: bucket.id, courseId: course.id },
                });
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-[#e74c3c]/10 shrink-0"
            >
              <X size={14} className="text-[#e74c3c]/60 hover:text-[#e74c3c]" />
            </button>
          </div>
        ))}

        {!isComplete && (
          <div>
            <button
              onClick={() => setShowAssign(!showAssign)}
              className={`flex items-center gap-2 px-3 py-2.5 rounded-lg w-full text-[13px] border border-dashed transition-all
                ${darkMode
                  ? 'border-[#333] text-[#666] hover:border-[#e67e22]/40 hover:text-[#999]'
                  : 'border-[#ddd] text-[#999] hover:border-[#e67e22]/40 hover:text-[#666]'
                }
              `}
            >
              <Plus size={14} />
              <span>Assign course</span>
            </button>

            {showAssign && (
              <div className={`mt-2 rounded-lg border overflow-hidden ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e0e0e0]'}`}>
                <div className="p-3">
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={assignSearch}
                    onChange={e => setAssignSearch(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg text-[13px] border ${border} ${darkMode ? 'bg-[#222] text-[#e8e8e8] placeholder-[#555]' : 'bg-[#f5f5f5] text-[#1a1a1a] placeholder-[#aaa]'} focus:outline-none focus:ring-2 focus:ring-[#e67e22]/30`}
                    autoFocus
                  />
                </div>
                <div className="max-h-52 overflow-y-auto px-2 pb-2">
                  {availableCourses.length === 0 ? (
                    <p className={`text-[13px] px-3 py-4 text-center ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>No matching courses found</p>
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
                        className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-[13px] text-left transition-colors
                          ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}
                        `}
                      >
                        <span className="shrink-0">{statusIcon(course.status)}</span>
                        <span className={`font-mono font-bold shrink-0 ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
                          {course.code}
                        </span>
                        <span className={`flex-1 ${darkMode ? 'text-[#888]' : 'text-[#666]'}`}>
                          {course.title}
                        </span>
                        <span className={`font-mono text-[12px] shrink-0 ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>
                          {course.units}u
                        </span>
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
