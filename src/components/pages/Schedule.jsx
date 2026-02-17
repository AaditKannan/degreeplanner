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

  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`;
  const borderCls = darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]';
  const mutedText = darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]';
  const selectCls = `px-4 py-2 rounded-xl border text-sm font-medium ${borderCls} ${darkMode ? 'bg-[#09090b] text-[#e4e4e7]' : 'bg-[#fafaf9] text-[#1c1917]'} focus:outline-none focus:ring-2 focus:ring-[#60a5fa]/30`;

  const totalUnits = semCourses.reduce((s, c) => s + c.units, 0);

  return (
    <div className="space-y-6">
      {/* Semester selector bar */}
      <div className={`${cardCls} p-5 flex items-center justify-between flex-wrap gap-4`}>
        <div className="flex items-center gap-4">
          <Calendar size={18} className="text-[#60a5fa]" />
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
          <span className={`text-sm ${mutedText}`}>{semCourses.length} courses</span>
          <span className="text-sm font-mono font-bold">{totalUnits} units</span>
          {conflicts.size > 0 && (
            <span className="flex items-center gap-1.5 text-sm text-red-400 font-medium">
              <AlertTriangle size={14} />
              {conflicts.size} conflicts
            </span>
          )}
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className={`${cardCls} p-20 text-center`}>
          <Clock size={36} className={`mx-auto mb-4 ${mutedText}`} />
          <p className="text-lg font-semibold mb-2">No schedule to display</p>
          <p className={`text-sm ${mutedText}`}>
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
                <div className={`px-2 py-3.5 ${darkMode ? 'bg-[#0f0f11]' : 'bg-[#fafaf9]'}`} />
                {DAYS.map(day => (
                  <div key={day} className={`px-3 py-3.5 text-sm font-bold text-center border-l ${borderCls} ${darkMode ? 'bg-[#0f0f11]' : 'bg-[#fafaf9]'}`}>
                    <span className="hidden sm:inline">{DAY_LABELS[day]}</span>
                    <span className="sm:hidden">{DAY_SHORT[day]}</span>
                  </div>
                ))}
              </div>

              {/* Time grid */}
              <div className="relative">
                {HOURS.map(hour => (
                  <div key={hour} className={`grid grid-cols-[72px_repeat(5,1fr)] border-b ${borderCls}`} style={{ height: '56px' }}>
                    <div className={`px-2 py-1 text-right pr-3 ${darkMode ? 'bg-[#0f0f11]' : 'bg-[#fafaf9]'}`}>
                      <span className={`text-xs font-mono ${mutedText}`}>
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
                      className="absolute cursor-pointer rounded-lg px-2.5 py-2 overflow-hidden transition-all hover:brightness-110 hover:scale-[1.02]"
                      style={{
                        top: `${topPx}px`,
                        height: `${Math.max(heightPx, 28)}px`,
                        left: `calc(72px + ${dayIdx} * ((100% - 72px) / 5) + 3px)`,
                        width: `calc((100% - 72px) / 5 - 6px)`,
                        backgroundColor: hasConflict ? '#ef444420' : `${color}18`,
                        borderLeft: `3px solid ${hasConflict ? '#ef4444' : color}`,
                        color: hasConflict ? '#ef4444' : color,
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
          <h3 className="text-base font-bold mb-4 flex items-center gap-2">
            <span>Courses this semester</span>
            <span className={`text-sm font-mono font-normal px-2 py-0.5 rounded-lg ${darkMode ? 'bg-[#27272a] text-[#a1a1aa]' : 'bg-[#f4f4f5] text-[#71717a]'}`}>{semCourses.length}</span>
          </h3>
          <div className="space-y-1.5">
            {semCourses.map(c => {
              const color = getCategoryColor(c.category);
              const hasConflict = conflicts.has(c.id);
              return (
                <div
                  key={c.id}
                  onClick={() => onEditCourse(c)}
                  className={`flex items-center gap-3 px-4 py-3 rounded-xl text-sm cursor-pointer transition-colors
                    ${darkMode ? 'hover:bg-[#27272a]/50' : 'hover:bg-[#f4f4f5]'}
                  `}
                >
                  <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: hasConflict ? '#ef4444' : color }} />
                  <span className="font-mono font-bold">{c.code}</span>
                  <span className={`truncate flex-1 ${darkMode ? 'text-[#a1a1aa]' : 'text-[#71717a]'}`}>{c.title}</span>
                  {c.daysTimes?.length > 0 && (
                    <span className={`text-xs ${mutedText}`}>
                      {c.daysTimes.map(dt => dt.day).join('/')}
                    </span>
                  )}
                  <span className={`font-mono text-sm ${mutedText}`}>{c.units}u</span>
                  {hasConflict && <AlertTriangle size={14} className="text-red-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
