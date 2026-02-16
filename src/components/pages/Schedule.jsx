import { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { getCategoryColor } from '../../data/categoryColors';

const DAYS = ['M', 'Tu', 'W', 'Th', 'F'];
const DAY_LABELS = { M: 'Mon', Tu: 'Tue', W: 'Wed', Th: 'Thu', F: 'Fri' };
const START_HOUR = 8;
const END_HOUR = 21;
const HOURS = Array.from({ length: END_HOUR - START_HOUR }, (_, i) => START_HOUR + i);

function timeToMinutes(time) {
  const [h, m] = time.split(':').map(Number);
  return h * 60 + m;
}

function formatHour(hour) {
  if (hour === 0 || hour === 12) return '12';
  return hour > 12 ? `${hour - 12}` : `${hour}`;
}

export default function Schedule({ onEditCourse }) {
  const { state } = useApp();
  const { darkMode } = state.settings;

  const semesters = Object.values(state.semesters).filter(s => s.name !== 'AP Credit');
  const currentSemId = state.currentSemesterId;
  const [selectedSemId, setSelectedSemId] = useState(currentSemId || semesters[0]?.id);

  const selectedSem = state.semesters[selectedSemId];
  const semCourses = selectedSem
    ? selectedSem.courseIds.map(id => state.courses[id]).filter(Boolean)
    : [];

  // Build time blocks
  const blocks = useMemo(() => {
    const result = [];
    semCourses.forEach(course => {
      if (!course.daysTimes) return;
      course.daysTimes.forEach(dt => {
        result.push({ ...dt, course });
      });
    });
    return result;
  }, [semCourses]);

  // Detect conflicts
  const conflicts = useMemo(() => {
    const conflictSet = new Set();
    for (let i = 0; i < blocks.length; i++) {
      for (let j = i + 1; j < blocks.length; j++) {
        const a = blocks[i], b = blocks[j];
        if (a.day !== b.day) continue;
        const aStart = timeToMinutes(a.startTime), aEnd = timeToMinutes(a.endTime);
        const bStart = timeToMinutes(b.startTime), bEnd = timeToMinutes(b.endTime);
        if (aStart < bEnd && bStart < aEnd) {
          conflictSet.add(a.course.id);
          conflictSet.add(b.course.id);
        }
      }
    }
    return conflictSet;
  }, [blocks]);

  const borderClass = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const bgCard = darkMode ? 'bg-[#141414]' : 'bg-[#ede9e3]';
  const inputClass = `px-3 py-1.5 rounded-lg border text-sm ${borderClass} ${darkMode ? 'bg-[#0a0a0a] text-[#e2e8f0]' : 'bg-white text-[#1a202c]'} focus:outline-none`;

  const totalUnits = semCourses.reduce((s, c) => s + c.units, 0);

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Schedule</h1>
        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-[#64748b]">{totalUnits} units</span>
          <select
            className={inputClass}
            value={selectedSemId || ''}
            onChange={e => setSelectedSemId(e.target.value)}
          >
            {semesters.map(s => (
              <option key={s.id} value={s.id}>
                {s.name}{s.isCurrent ? ' (current)' : ''}
              </option>
            ))}
          </select>
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className={`p-12 rounded-xl border ${borderClass} ${bgCard} text-center`}>
          <p className="text-sm text-[#64748b]">
            {semCourses.length === 0
              ? 'No courses in this semester yet.'
              : 'No time blocks set. Edit courses to add schedule times.'}
          </p>
        </div>
      ) : (
        <div className={`rounded-xl border ${borderClass} overflow-hidden`}>
          <div className="overflow-x-auto">
            <div className="min-w-[700px]">
              {/* Header */}
              <div className={`grid grid-cols-[60px_repeat(5,1fr)] border-b ${borderClass}`}>
                <div className={`px-2 py-2 text-[10px] text-[#64748b] ${bgCard}`} />
                {DAYS.map(day => (
                  <div key={day} className={`px-2 py-2 text-xs font-medium text-center border-l ${borderClass} ${bgCard}`}>
                    {DAY_LABELS[day]}
                  </div>
                ))}
              </div>

              {/* Time grid */}
              <div className="relative">
                {HOURS.map(hour => (
                  <div key={hour} className={`grid grid-cols-[60px_repeat(5,1fr)] border-b ${borderClass}`} style={{ height: '48px' }}>
                    <div className={`px-2 py-1 text-[10px] text-[#64748b] font-mono ${bgCard}`}>
                      {formatHour(hour)}{hour < 12 ? 'am' : 'pm'}
                    </div>
                    {DAYS.map(day => (
                      <div key={day} className={`border-l ${borderClass} relative`} />
                    ))}
                  </div>
                ))}

                {/* Course blocks */}
                {blocks.map((block, i) => {
                  const dayIdx = DAYS.indexOf(block.day);
                  if (dayIdx < 0) return null;

                  const startMin = timeToMinutes(block.startTime) - START_HOUR * 60;
                  const endMin = timeToMinutes(block.endTime) - START_HOUR * 60;
                  const topPx = (startMin / 60) * 48;
                  const heightPx = ((endMin - startMin) / 60) * 48;

                  const color = getCategoryColor(block.course.category);
                  const hasConflict = conflicts.has(block.course.id);

                  return (
                    <div
                      key={`${block.course.id}-${block.day}-${i}`}
                      onClick={() => onEditCourse(block.course)}
                      className="absolute cursor-pointer rounded px-1.5 py-1 overflow-hidden text-[10px] transition-opacity hover:opacity-90"
                      style={{
                        top: `${topPx}px`,
                        height: `${Math.max(heightPx, 20)}px`,
                        left: `calc(60px + ${dayIdx} * ((100% - 60px) / 5) + 2px)`,
                        width: `calc((100% - 60px) / 5 - 4px)`,
                        backgroundColor: hasConflict ? '#ef444440' : `${color}25`,
                        borderLeft: `2px solid ${hasConflict ? '#ef4444' : color}`,
                        color: hasConflict ? '#ef4444' : color,
                      }}
                    >
                      <div className="font-code font-medium truncate">{block.course.code}</div>
                      {heightPx > 30 && (
                        <div className="truncate opacity-70">{block.course.location || block.course.title}</div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Course list for this semester */}
      {semCourses.length > 0 && (
        <div className={`p-4 rounded-xl border ${borderClass} ${bgCard}`}>
          <h3 className="text-xs font-medium mb-2">Courses this semester</h3>
          <div className="space-y-1">
            {semCourses.map(c => (
              <div
                key={c.id}
                onClick={() => onEditCourse(c)}
                className={`flex items-center gap-2 px-2.5 py-1.5 rounded text-xs cursor-pointer ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}`}
              >
                <div className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: getCategoryColor(c.category) }} />
                <span className="font-code font-medium">{c.code}</span>
                <span className="text-[#94a3b8] truncate">{c.title}</span>
                <span className="font-mono text-[10px] text-[#64748b] ml-auto">{c.units}u</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
