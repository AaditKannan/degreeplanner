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

  const cardCls = `rounded-lg border ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`;
  const borderCls = darkMode ? 'border-[#2a2a2a]' : 'border-[#e5e5e5]';
  const mutedText = darkMode ? 'text-[#666]' : 'text-[#999]';

  return (
    <div className="space-y-8">
      {/* Overall progress header */}
      <div className={`${cardCls} p-8`}>
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className={`text-xl font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>Requirement Progress</h2>
            <p className={`text-sm mt-1 ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>Based on your SAA degree audit</p>
          </div>
          <div className="text-right">
            <span className={`text-4xl font-mono font-black leading-none ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{overall.pct}</span>
            <span className={`text-lg font-normal ml-0.5 ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>%</span>
          </div>
        </div>
        <div className={`h-2.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#222]' : 'bg-[#e5e5e5]'}`}>
          <div
            className="h-full rounded-full transition-all duration-1000 ease-out"
            style={{ width: `${overall.pct}%`, background: 'linear-gradient(90deg, #e67e22, #2ecc71)' }}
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
            const color = GROUP_COLORS[groupName] || '#666';
            return (
              <div key={groupName} className="flex items-center gap-2">
                {complete
                  ? <CheckCircle size={14} className="text-[#2ecc71]" />
                  : <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} />
                }
                <span className={`text-sm ${complete ? 'text-[#2ecc71] font-medium' : mutedText}`}>{groupName}</span>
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
            className="w-1 h-5 rounded-full"
            style={{ backgroundColor: isComplete ? '#2ecc71' : accentColor }}
          />
          {expanded ? <ChevronDown size={16} className={mutedText} /> : <ChevronRight size={16} className={mutedText} />}
          <h2 className={`text-base font-semibold flex items-center gap-2 ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
            {name}
            {isComplete && <CheckCircle size={15} className="text-[#2ecc71]" />}
          </h2>
        </div>
        <div className="flex items-center gap-4">
          <div className={`w-24 h-1.5 rounded-full overflow-hidden ${darkMode ? 'bg-[#222]' : 'bg-[#e5e5e5]'}`}>
            <div
              className="h-full rounded-full transition-all duration-500"
              style={{ width: `${pct}%`, backgroundColor: isComplete ? '#2ecc71' : accentColor }}
            />
          </div>
          <span className={`text-sm font-mono font-semibold ${isComplete ? 'text-[#2ecc71]' : mutedText}`}>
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
  const catColor = CATEGORY_CONFIG[bucket.category]?.color || '#666';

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
      case 'completed': return <Check size={13} className="text-[#2ecc71]" />;
      case 'in-progress': return <Clock size={13} className="text-[#e67e22]" />;
      case 'planned': return <Calendar size={13} className="text-[#9b59b6]" />;
      case 'wishlist': return <Star size={13} className="text-[#666]" />;
      default: return null;
    }
  };

  return (
    <div className={`rounded-lg p-5 ${darkMode ? 'bg-[#222]' : 'bg-[#f5f5f5]'}`}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <span className={`text-sm font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{bucket.label}</span>
          {isComplete && <CheckCircle size={14} className="text-[#2ecc71]" />}
        </div>
        <span className={`text-sm font-mono font-semibold ${isComplete ? 'text-[#2ecc71]' : ''}`}>
          {current}/{total}{unit ? ` ${unit}` : ''}
        </span>
      </div>

      <div className={`h-1.5 rounded-full mb-3 ${darkMode ? 'bg-[#1a1a1a]' : 'bg-[#e5e5e5]'}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: isComplete ? '#2ecc71' : catColor }}
        />
      </div>

      {bucket.description && (
        <p className={`text-sm mb-4 leading-relaxed ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>{bucket.description}</p>
      )}

      <div className="space-y-2">
        {linkedCourses.map(course => (
          <div
            key={course.id}
            onClick={() => onEditCourse(course)}
            className={`flex items-center gap-3 px-4 py-2.5 rounded-lg cursor-pointer text-sm transition-colors group
              ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e5e5]'}
            `}
          >
            {statusIcon(course.status)}
            <span className={`font-mono text-sm font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{course.code}</span>
            <span className={`truncate flex-1 ${darkMode ? 'text-[#999]' : 'text-[#666]'}`}>{course.title}</span>
            <span className={`font-mono text-xs ${mutedText}`}>{course.units}u</span>
            {course.grade && (
              <span className="font-mono text-xs font-medium px-2 py-0.5 rounded-md bg-[#2ecc71]/10 text-[#2ecc71]">{course.grade}</span>
            )}
            <button
              onClick={(e) => {
                e.stopPropagation();
                dispatch({
                  type: 'UNASSIGN_COURSE_FROM_BUCKET',
                  payload: { bucketId: bucket.id, courseId: course.id },
                });
              }}
              className="opacity-0 group-hover:opacity-100 transition-opacity p-1 rounded hover:bg-[#e74c3c]/10"
            >
              <X size={14} className="text-[#e74c3c]/60 hover:text-[#e74c3c]" />
            </button>
          </div>
        ))}

        {!isComplete && (
          <div>
            <button
              onClick={() => setShowAssign(!showAssign)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg w-full text-sm border border-dashed transition-all
                ${darkMode
                  ? 'border-[#2a2a2a] text-[#666] hover:border-[#e67e22]/40 hover:text-[#999]'
                  : 'border-[#e5e5e5] text-[#999] hover:border-[#e67e22]/40 hover:text-[#666]'
                }
              `}
            >
              <Plus size={14} />
              <span>Assign course</span>
            </button>

            {showAssign && (
              <div className={`mt-2 rounded-lg border overflow-hidden ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`}>
                <div className="p-3">
                  <input
                    type="text"
                    placeholder="Search courses..."
                    value={assignSearch}
                    onChange={e => setAssignSearch(e.target.value)}
                    className={`w-full px-3 py-2 rounded-lg text-sm border ${borderCls} ${darkMode ? 'bg-[#222] text-[#e8e8e8] placeholder-[#666]' : 'bg-[#f5f5f5] text-[#1a1a1a] placeholder-[#999]'} focus:outline-none focus:ring-2 focus:ring-[#e67e22]/30`}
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
                          ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}
                        `}
                      >
                        {statusIcon(course.status)}
                        <span className={`font-mono text-xs font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{course.code}</span>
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
