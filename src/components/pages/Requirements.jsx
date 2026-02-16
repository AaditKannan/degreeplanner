import { useState } from 'react';
import { ChevronDown, ChevronRight, Plus, Check, Clock, Calendar, Star } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_CONFIG } from '../../data/categoryColors';
import StatusBadge from '../shared/StatusBadge';

const GROUP_ORDER = [
  'MechE Lower Division',
  'MechE Upper Division',
  'Technical Electives',
  'EECS Minor',
  'Humanities & Social Sciences',
  'University Requirements',
];

export default function Requirements({ onEditCourse }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const buckets = Object.values(state.requirementBuckets);

  // Group buckets by their group field
  const grouped = {};
  buckets.forEach(b => {
    const group = b.group || 'Other';
    if (!grouped[group]) grouped[group] = [];
    grouped[group].push(b);
  });

  const sortedGroups = GROUP_ORDER.filter(g => grouped[g]).concat(
    Object.keys(grouped).filter(g => !GROUP_ORDER.includes(g))
  );

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Requirements</h1>
      <p className={`text-xs ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>
        Track your graduation requirements. Based on your actual SAA degree audit.
      </p>

      <div className="space-y-4">
        {sortedGroups.map(groupName => (
          <RequirementGroup
            key={groupName}
            name={groupName}
            buckets={grouped[groupName]}
            darkMode={darkMode}
            onEditCourse={onEditCourse}
          />
        ))}
      </div>
    </div>
  );
}

function RequirementGroup({ name, buckets, darkMode, onEditCourse }) {
  const [expanded, setExpanded] = useState(true);
  const bgCard = darkMode ? 'bg-[#141414] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]';

  // Calculate group-level progress
  const { state } = useApp();
  let groupDone = 0, groupTotal = 0;
  buckets.forEach(b => {
    const linked = b.linkedCourseIds.map(id => state.courses[id]).filter(Boolean);
    const done = linked.filter(c => c.status === 'completed' || c.status === 'in-progress');
    if (b.requiredUnits) {
      groupDone += done.reduce((s, c) => s + c.units, 0);
      groupTotal += b.requiredUnits;
    } else {
      groupDone += Math.min(done.length, b.requiredCount || 0);
      groupTotal += b.requiredCount || 0;
    }
  });

  const isComplete = groupDone >= groupTotal;

  return (
    <div className={`rounded-xl border ${bgCard}`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full flex items-center justify-between px-5 py-4"
      >
        <div className="flex items-center gap-3">
          {expanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
          <h2 className="text-sm font-semibold">{name}</h2>
          {isComplete && <Check size={14} className="text-completed" />}
        </div>
        <span className={`text-xs font-mono ${isComplete ? 'text-completed' : darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>
          {groupDone} / {groupTotal}
        </span>
      </button>

      {expanded && (
        <div className={`px-5 pb-4 space-y-3 border-t ${darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]'} pt-3`}>
          {buckets.map(bucket => (
            <RequirementBucket
              key={bucket.id}
              bucket={bucket}
              darkMode={darkMode}
              onEditCourse={onEditCourse}
            />
          ))}
        </div>
      )}
    </div>
  );
}

function RequirementBucket({ bucket, darkMode, onEditCourse }) {
  const { state, dispatch } = useApp();
  const [showAssign, setShowAssign] = useState(false);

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

  // Available courses to assign (not yet linked)
  const availableCourses = Object.values(state.courses).filter(
    c => !bucket.linkedCourseIds.includes(c.id)
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium">{bucket.label}</span>
          {isComplete && <Check size={12} className="text-completed" />}
        </div>
        <span className={`text-[10px] font-mono ${isComplete ? 'text-completed' : 'text-[#64748b]'}`}>
          {current} / {total}{unit ? ` ${unit}` : ''}
        </span>
      </div>

      {/* Mini progress bar */}
      <div className={`h-1 rounded-full mb-2 ${darkMode ? 'bg-[#1e1e1e]' : 'bg-[#d6d3cd]'}`}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, backgroundColor: isComplete ? '#34d399' : catColor }}
        />
      </div>

      {/* Description */}
      <p className={`text-[10px] mb-2 ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>
        {bucket.description}
      </p>

      {/* Linked courses */}
      <div className="space-y-1">
        {linkedCourses.map(course => (
          <div
            key={course.id}
            onClick={() => onEditCourse(course)}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded cursor-pointer text-xs transition-colors
              ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}
            `}
          >
            {course.status === 'completed' && <Check size={12} className="text-completed" />}
            {course.status === 'in-progress' && <Clock size={12} className="text-in-progress" />}
            {course.status === 'planned' && <Calendar size={12} className="text-planned" />}
            {course.status === 'wishlist' && <Star size={12} className="text-wishlist" />}
            <span className="font-code text-[11px] font-medium">{course.code}</span>
            <span className={`truncate ${darkMode ? 'text-[#94a3b8]' : 'text-[#64748b]'}`}>{course.title}</span>
            {course.grade && <span className="font-mono text-[10px] ml-auto">{course.grade}</span>}
          </div>
        ))}

        {/* Empty slots */}
        {!isComplete && (
          <button
            onClick={() => setShowAssign(!showAssign)}
            className={`flex items-center gap-2 px-2.5 py-1.5 rounded w-full text-xs border border-dashed transition-colors
              ${darkMode ? 'border-[#2a2a2a] text-[#64748b] hover:border-[#404040]' : 'border-[#c4c0ba] text-[#94a3b8] hover:border-[#aaa]'}
            `}
          >
            <Plus size={12} />
            <span>Assign course</span>
          </button>
        )}

        {/* Assign dropdown */}
        {showAssign && (
          <div className={`mt-1 max-h-36 overflow-y-auto rounded-lg border p-1 ${darkMode ? 'bg-[#0f0f0f] border-[#1e1e1e]' : 'bg-white border-[#d6d3cd]'}`}>
            {availableCourses.length === 0 ? (
              <p className="text-[10px] text-[#64748b] px-2 py-1">No unassigned courses available</p>
            ) : (
              availableCourses.slice(0, 20).map(course => (
                <button
                  key={course.id}
                  onClick={() => {
                    dispatch({
                      type: 'ASSIGN_COURSE_TO_BUCKET',
                      payload: { bucketId: bucket.id, courseId: course.id },
                    });
                    setShowAssign(false);
                  }}
                  className={`w-full flex items-center gap-2 px-2 py-1.5 rounded text-xs text-left transition-colors
                    ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#ede9e3]'}
                  `}
                >
                  <span className="font-code text-[10px]">{course.code}</span>
                  <span className="truncate text-[#94a3b8]">{course.title}</span>
                </button>
              ))
            )}
          </div>
        )}
      </div>
    </div>
  );
}
