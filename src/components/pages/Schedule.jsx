import { useState, useMemo } from 'react';
import { Calendar, AlertTriangle, Clock } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { getCategoryColor } from '../../data/categoryColors';

const DAYS = ['M', 'Tu', 'W', 'Th', 'F'];
const DAY_LABELS = { M: 'Monday', Tu: 'Tuesday', W: 'Wednesday', Th: 'Thursday', F: 'Friday' };
const DAY_SHORT = { M: 'Mon', Tu: 'Tue', W: 'Wed', Th: 'Thu', F: 'Fri' };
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

function formatTime(time) {
  const [h, m] = time.split(':').map(Number);
  const period = h >= 12 ? 'PM' : 'AM';
  const hour = h > 12 ? h - 12 : h === 0 ? 12 : h;
  return `${hour}:${String(m).padStart(2, '0')} ${period}`;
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

  const cardCls = `rounded-lg border ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`;
  const borderCls = darkMode ? 'border-[#2a2a2a]' : 'border-[#e5e5e5]';
  const mutedText = darkMode ? 'text-[#666]' : 'text-[#999]';
  const secondaryText = darkMode ? 'text-[#999]' : 'text-[#666]';
  const selectCls = `px-4 py-2 rounded-lg border text-sm font-medium ${borderCls} ${darkMode ? 'bg-[#111] text-[#e8e8e8]' : 'bg-[#fafafa] text-[#1a1a1a]'} focus:outline-none focus:ring-2 focus:ring-[#e67e22]/30`;

  const totalUnits = semCourses.reduce((s, c) => s + c.units, 0);

  return (
    <div className="space-y-6">
      {/* Semester selector bar */}
      <div className={`${cardCls} p-5 flex items-center justify-between flex-wrap gap-4`}>
        <div className="flex items-center gap-4">
          <Calendar size={18} className="text-[#e67e22]" />
          <select
            className={selectCls}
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
        <div className="flex items-center gap-5">
          <span className={`text-sm ${secondaryText}`}>{semCourses.length} courses</span>
          <span className={`text-sm font-mono font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{totalUnits} units</span>
          {conflicts.size > 0 && (
            <span className="flex items-center gap-1.5 text-sm text-[#e74c3c] font-medium">
              <AlertTriangle size={14} />
              {conflicts.size} conflicts
            </span>
          )}
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className={`${cardCls} p-20 text-center`}>
          <Clock size={36} className={`mx-auto mb-4 ${mutedText}`} />
          <p className={`text-lg font-semibold mb-2 ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>No schedule to display</p>
          <p className={`text-sm ${secondaryText}`}>
            {semCourses.length === 0
              ? 'No courses in this semester yet.'
              : 'Edit courses to add day/time blocks and see them here.'}
          </p>
        </div>
      ) : (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="overflow-x-auto">
            <div className="min-w-[720px]">
              {/* Day header */}
              <div className={`grid grid-cols-[72px_repeat(5,1fr)] border-b ${borderCls}`}>
                <div className={`px-2 py-3.5 ${darkMode ? 'bg-[#222]' : 'bg-[#f5f5f5]'}`} />
                {DAYS.map(day => (
                  <div key={day} className={`px-3 py-3.5 text-[13px] font-semibold text-center border-l ${borderCls} ${darkMode ? 'bg-[#222] text-[#e8e8e8]' : 'bg-[#f5f5f5] text-[#1a1a1a]'}`}>
                    <span className="hidden sm:inline">{DAY_LABELS[day]}</span>
                    <span className="sm:hidden">{DAY_SHORT[day]}</span>
                  </div>
                ))}
              </div>

              {/* Time grid */}
              <div className="relative">
                {HOURS.map(hour => (
                  <div key={hour} className={`grid grid-cols-[72px_repeat(5,1fr)] border-b ${borderCls}`} style={{ height: '56px' }}>
                    <div className={`px-2 py-1 text-right pr-3 ${darkMode ? 'bg-[#222]' : 'bg-[#f5f5f5]'}`}>
                      <span className="font-mono text-[11px] text-[#999]">
                        {formatHour(hour)} <span className="text-[10px]">{hour < 12 ? 'AM' : 'PM'}</span>
                      </span>
                    </div>
                    {DAYS.map(day => (
                      <div key={day} className={`border-l ${borderCls} relative`} />
                    ))}
                  </div>
                ))}

                {/* Course blocks */}
                {blocks.map((block, i) => {
                  const dayIdx = DAYS.indexOf(block.day);
                  if (dayIdx < 0) return null;

                  const startMin = timeToMinutes(block.startTime) - START_HOUR * 60;
                  const endMin = timeToMinutes(block.endTime) - START_HOUR * 60;
                  const topPx = (startMin / 60) * 56;
                  const heightPx = ((endMin - startMin) / 60) * 56;

                  const color = getCategoryColor(block.course.category);
                  const hasConflict = conflicts.has(block.course.id);

                  return (
                    <div
                      key={`${block.course.id}-${block.day}-${i}`}
                      onClick={() => onEditCourse(block.course)}
                      className="absolute cursor-pointer rounded-md px-2.5 py-2 overflow-hidden transition-all hover:brightness-110 hover:scale-[1.02]"
                      style={{
                        top: `${topPx}px`,
                        height: `${Math.max(heightPx, 28)}px`,
                        left: `calc(72px + ${dayIdx} * ((100% - 72px) / 5) + 3px)`,
                        width: `calc((100% - 72px) / 5 - 6px)`,
                        backgroundColor: hasConflict ? '#e74c3c26' : `${color}26`,
                        borderLeft: `3px solid ${hasConflict ? '#e74c3c' : color}`,
                        color: hasConflict ? '#e74c3c' : color,
                      }}
                    >
                      <div className="font-mono text-xs font-bold truncate">{block.course.code}</div>
                      {heightPx > 35 && (
                        <div className="text-[11px] truncate opacity-70 mt-0.5">{block.course.location || block.course.title}</div>
                      )}
                      {heightPx > 50 && (
                        <div className="text-[10px] opacity-50 mt-0.5">
                          {formatTime(block.startTime)} – {formatTime(block.endTime)}
                        </div>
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
        <div className={`${cardCls} p-6`}>
          <h3 className={`text-base font-bold mb-4 flex items-center gap-2 ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
            <span>Courses this semester</span>
            <span className={`text-sm font-mono font-normal px-2 py-0.5 rounded-md ${darkMode ? 'bg-[#222] text-[#999]' : 'bg-[#f5f5f5] text-[#666]'}`}>{semCourses.length}</span>
          </h3>
          <div className="space-y-1">
            {semCourses.map(c => {
              const color = getCategoryColor(c.category);
              const hasConflict = conflicts.has(c.id);
              return (
                <div
                  key={c.id}
                  onClick={() => onEditCourse(c)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-md text-sm cursor-pointer transition-colors
                    ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}
                  `}
                >
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: hasConflict ? '#e74c3c' : color }} />
                  <span className={`font-mono font-bold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>{c.code}</span>
                  <span className={`truncate flex-1 ${secondaryText}`}>{c.title}</span>
                  {c.daysTimes?.length > 0 && (
                    <span className={`text-xs ${mutedText}`}>
                      {c.daysTimes.map(dt => dt.day).join('/')}
                    </span>
                  )}
                  <span className={`font-mono text-sm ${mutedText}`}>{c.units}u</span>
                  {hasConflict && <AlertTriangle size={14} className="text-[#e74c3c] shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
