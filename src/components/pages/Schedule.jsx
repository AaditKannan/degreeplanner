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

  const cardCls = `rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`;
  const borderCls = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const mutedText = darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]';
  const selectCls = `px-3 py-1.5 rounded-lg border text-sm ${borderCls} ${darkMode ? 'bg-[#0a0a0a] text-[#e2e8f0]' : 'bg-white text-[#1a202c]'} focus:outline-none`;

  const totalUnits = semCourses.reduce((s, c) => s + c.units, 0);

  return (
    <div className="space-y-5">
      {/* Semester selector bar */}
      <div className={`${cardCls} p-4 flex items-center justify-between flex-wrap gap-3`}>
        <div className="flex items-center gap-3">
          <Calendar size={16} className="text-[#60a5fa]" />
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
        <div className="flex items-center gap-4">
          <span className={`text-xs ${mutedText}`}>{semCourses.length} courses</span>
          <span className="text-xs font-mono font-semibold">{totalUnits} units</span>
          {conflicts.size > 0 && (
            <span className="flex items-center gap-1 text-xs text-red-400">
              <AlertTriangle size={12} />
              {conflicts.size} conflicts
            </span>
          )}
        </div>
      </div>

      {blocks.length === 0 ? (
        <div className={`${cardCls} p-16 text-center`}>
          <Clock size={28} className={`mx-auto mb-3 ${mutedText}`} />
          <p className="text-sm font-medium mb-1">No schedule to display</p>
          <p className={`text-xs ${mutedText}`}>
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
              <div className={`grid grid-cols-[64px_repeat(5,1fr)] border-b ${borderCls}`}>
                <div className={`px-2 py-3 text-[10px] font-medium ${mutedText} ${darkMode ? 'bg-[#0c0c0c]' : 'bg-[#e8e4de]'}`} />
                {DAYS.map(day => (
                  <div key={day} className={`px-3 py-3 text-xs font-semibold text-center border-l ${borderCls} ${darkMode ? 'bg-[#0c0c0c]' : 'bg-[#e8e4de]'}`}>
                    <span className="hidden sm:inline">{DAY_LABELS[day]}</span>
                    <span className="sm:hidden">{DAY_SHORT[day]}</span>
                  </div>
                ))}
              </div>

              {/* Time grid */}
              <div className="relative">
                {HOURS.map(hour => (
                  <div key={hour} className={`grid grid-cols-[64px_repeat(5,1fr)] border-b ${borderCls}`} style={{ height: '52px' }}>
                    <div className={`px-2 py-1 text-right pr-3 ${darkMode ? 'bg-[#0c0c0c]' : 'bg-[#e8e4de]'}`}>
                      <span className={`text-[10px] font-mono ${mutedText}`}>
                        {formatHour(hour)}<span className="text-[8px]">{hour < 12 ? 'AM' : 'PM'}</span>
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
                  const topPx = (startMin / 60) * 52;
                  const heightPx = ((endMin - startMin) / 60) * 52;

                  const color = getCategoryColor(block.course.category);
                  const hasConflict = conflicts.has(block.course.id);

                  return (
                    <div
                      key={`${block.course.id}-${block.day}-${i}`}
                      onClick={() => onEditCourse(block.course)}
                      className="absolute cursor-pointer rounded-lg px-2 py-1.5 overflow-hidden transition-all hover:brightness-110 hover:scale-[1.01]"
                      style={{
                        top: `${topPx}px`,
                        height: `${Math.max(heightPx, 24)}px`,
                        left: `calc(64px + ${dayIdx} * ((100% - 64px) / 5) + 3px)`,
                        width: `calc((100% - 64px) / 5 - 6px)`,
                        backgroundColor: hasConflict ? '#ef444420' : `${color}18`,
                        borderLeft: `3px solid ${hasConflict ? '#ef4444' : color}`,
                        color: hasConflict ? '#ef4444' : color,
                      }}
                    >
                      <div className="font-mono text-[11px] font-semibold truncate">{block.course.code}</div>
                      {heightPx > 35 && (
                        <div className="text-[10px] truncate opacity-70 mt-0.5">{block.course.location || block.course.title}</div>
                      )}
                      {heightPx > 50 && (
                        <div className="text-[9px] opacity-50 mt-0.5">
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
        <div className={`${cardCls} p-5`}>
          <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">
            <span>Courses this semester</span>
            <span className={`text-[11px] font-mono font-normal ${mutedText}`}>{semCourses.length}</span>
          </h3>
          <div className="space-y-1">
            {semCourses.map(c => {
              const color = getCategoryColor(c.category);
              const hasConflict = conflicts.has(c.id);
              return (
                <div
                  key={c.id}
                  onClick={() => onEditCourse(c)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs cursor-pointer transition-colors
                    ${darkMode ? 'hover:bg-[#151515]' : 'hover:bg-[#e8e4de]'}
                  `}
                >
                  <div className="w-2 h-2 rounded-full shrink-0" style={{ backgroundColor: hasConflict ? '#ef4444' : color }} />
                  <span className="font-mono font-semibold">{c.code}</span>
                  <span className={`truncate flex-1 ${darkMode ? 'text-[#6b7280]' : 'text-[#78716c]'}`}>{c.title}</span>
                  {c.daysTimes?.length > 0 && (
                    <span className={`text-[10px] ${mutedText}`}>
                      {c.daysTimes.map(dt => dt.day).join('/')}
                    </span>
                  )}
                  <span className={`font-mono text-[11px] ${mutedText}`}>{c.units}u</span>
                  {hasConflict && <AlertTriangle size={12} className="text-red-400 shrink-0" />}
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
