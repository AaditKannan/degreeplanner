import { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { CATEGORY_CONFIG } from '../../data/categoryColors';

const DAYS = ['M', 'Tu', 'W', 'Th', 'F'];

const EMPTY_DAYTIME = { day: 'M', startTime: '09:00', endTime: '10:00' };

function autoDetectCategory(code) {
  const prefix = code.split(' ')[0]?.toUpperCase();
  if (prefix === 'MECENG' || prefix === 'ME') return ['meche-upper-core'];
  if (prefix === 'ENGIN') return ['meche-lower-eng'];
  if (prefix === 'MATH') return ['meche-lower-math'];
  if (prefix === 'PHYSICS') return ['meche-lower-physics'];
  if (prefix === 'CHEM') return ['meche-lower-chem'];
  if (['CS', 'COMPSCI', 'EECS', 'ELENG', 'EE'].includes(prefix)) return ['eecs-lower'];
  return ['other'];
}

export default function CourseModal({ course, onClose }) {
  const { state, dispatch } = useApp();
  const { darkMode } = state.settings;
  const isEditing = !!course;

  const [form, setForm] = useState({
    code: '',
    title: '',
    units: 4,
    category: ['other'],
    status: 'planned',
    semester: null,
    grade: null,
    importance: 1,
    prereqs: [],
    notes: '',
    daysTimes: [],
    location: '',
  });

  const [prereqInput, setPrereqInput] = useState('');

  useEffect(() => {
    if (course) {
      setForm({
        code: course.code,
        title: course.title,
        units: course.units,
        category: [...course.category],
        status: course.status,
        semester: course.semester,
        grade: course.grade || null,
        importance: course.importance,
        prereqs: [...(course.prereqs || [])],
        notes: course.notes || '',
        daysTimes: course.daysTimes ? course.daysTimes.map(dt => ({ ...dt })) : [],
        location: course.location || '',
      });
    }
  }, [course]);

  const semesterNames = Object.values(state.semesters)
    .sort((a, b) => {
      const aKey = a.name === 'AP Credit' ? '0000' : a.name;
      const bKey = b.name === 'AP Credit' ? '0000' : b.name;
      return aKey.localeCompare(bKey);
    })
    .map(s => s.name);

  function handleSubmit(e) {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim()) return;

    if (isEditing) {
      dispatch({
        type: 'UPDATE_COURSE',
        payload: {
          id: course.id,
          updates: {
            ...form,
            location: form.location || null,
            grade: form.grade || null,
          },
        },
      });
    } else {
      dispatch({
        type: 'ADD_COURSE',
        payload: {
          id: crypto.randomUUID(),
          ...form,
          location: form.location || null,
          grade: form.grade || null,
        },
      });
    }
    onClose();
  }

  function handleDelete() {
    if (course && window.confirm(`Delete ${course.code}? This cannot be undone.`)) {
      dispatch({ type: 'DELETE_COURSE', payload: course.id });
      onClose();
    }
  }

  function toggleCategory(cat) {
    setForm(f => ({
      ...f,
      category: f.category.includes(cat)
        ? f.category.filter(c => c !== cat)
        : [...f.category, cat],
    }));
  }

  function addPrereq() {
    if (prereqInput.trim() && !form.prereqs.includes(prereqInput.trim().toUpperCase())) {
      setForm(f => ({ ...f, prereqs: [...f.prereqs, prereqInput.trim().toUpperCase()] }));
      setPrereqInput('');
    }
  }

  function addDayTime() {
    setForm(f => ({ ...f, daysTimes: [...f.daysTimes, { ...EMPTY_DAYTIME }] }));
  }

  function updateDayTime(idx, field, value) {
    setForm(f => ({
      ...f,
      daysTimes: f.daysTimes.map((dt, i) => i === idx ? { ...dt, [field]: value } : dt),
    }));
  }

  function removeDayTime(idx) {
    setForm(f => ({ ...f, daysTimes: f.daysTimes.filter((_, i) => i !== idx) }));
  }

  const bgClass = darkMode ? 'bg-[#18181b]' : 'bg-white';
  const borderClass = darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]';
  const inputClass = `w-full px-4 py-2.5 rounded-xl border text-sm ${borderClass} ${darkMode ? 'bg-[#09090b] text-[#e4e4e7]' : 'bg-[#fafaf9] text-[#1c1917]'} focus:outline-none focus:ring-2 focus:ring-[#60a5fa]/30`;
  const labelClass = `text-sm font-medium ${darkMode ? 'text-[#a1a1aa]' : 'text-[#71717a]'} mb-1.5 block`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className={`relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border ${bgClass} ${borderClass} shadow-2xl`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`sticky top-0 flex items-center justify-between px-6 py-4 border-b ${borderClass} ${bgClass} z-10`}>
          <h2 className="text-lg font-bold">
            {isEditing ? 'Edit Course' : 'Add Course'}
          </h2>
          <div className="flex items-center gap-2">
            {isEditing && (
              <button onClick={handleDelete} className="p-2 rounded-xl text-red-400 hover:bg-red-400/10 transition-colors">
                <Trash2 size={18} />
              </button>
            )}
            <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${darkMode ? 'hover:bg-[#27272a]' : 'hover:bg-[#f4f4f5]'}`}>
              <X size={18} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-5">
          {/* Code + Title */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Course Code</label>
              <input
                className={`${inputClass} font-code`}
                value={form.code}
                onChange={e => {
                  const code = e.target.value;
                  setForm(f => ({ ...f, code }));
                  if (!isEditing && code.includes(' ')) {
                    setForm(f => ({ ...f, code, category: autoDetectCategory(code) }));
                  }
                }}
                placeholder="MECENG 104"
                required
              />
            </div>
            <div className="col-span-2">
              <label className={labelClass}>Title</label>
              <input
                className={inputClass}
                value={form.title}
                onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                placeholder="Engineering Mechanics II"
                required
              />
            </div>
          </div>

          {/* Units + Status + Importance */}
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>Units</label>
              <input
                type="number"
                min="0"
                max="12"
                step="0.5"
                className={`${inputClass} font-mono`}
                value={form.units}
                onChange={e => setForm(f => ({ ...f, units: parseFloat(e.target.value) || 0 }))}
              />
            </div>
            <div>
              <label className={labelClass}>Status</label>
              <select
                className={inputClass}
                value={form.status}
                onChange={e => setForm(f => ({ ...f, status: e.target.value }))}
              >
                <option value="completed">Completed</option>
                <option value="in-progress">In Progress</option>
                <option value="planned">Planned</option>
                <option value="wishlist">Wishlist</option>
              </select>
            </div>
            <div>
              <label className={labelClass}>Priority</label>
              <select
                className={inputClass}
                value={form.importance}
                onChange={e => setForm(f => ({ ...f, importance: parseInt(e.target.value) }))}
              >
                <option value={1}>Required</option>
                <option value={2}>Important</option>
                <option value={3}>Nice to have</option>
              </select>
            </div>
          </div>

          {/* Semester + Grade */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>Semester</label>
              <select
                className={inputClass}
                value={form.semester || ''}
                onChange={e => setForm(f => ({ ...f, semester: e.target.value || null }))}
              >
                <option value="">Unassigned</option>
                {semesterNames.map(name => (
                  <option key={name} value={name}>{name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelClass}>Grade</label>
              <input
                className={`${inputClass} font-mono`}
                value={form.grade || ''}
                onChange={e => setForm(f => ({ ...f, grade: e.target.value || null }))}
                placeholder="A-, B+, CR..."
              />
            </div>
          </div>

          {/* Categories */}
          <div>
            <label className={labelClass}>Categories</label>
            <div className="flex flex-wrap gap-2">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleCategory(key)}
                  className={`text-xs px-2.5 py-1.5 rounded-lg border transition-colors font-medium ${
                    form.category.includes(key)
                      ? ''
                      : darkMode ? 'border-[#27272a] text-[#71717a]' : 'border-[#e4e4e7] text-[#71717a]'
                  }`}
                  style={form.category.includes(key) ? {
                    backgroundColor: `${config.color}15`,
                    color: config.color,
                    borderColor: `${config.color}30`,
                  } : undefined}
                >
                  {config.label}
                </button>
              ))}
            </div>
          </div>

          {/* Prerequisites */}
          <div>
            <label className={labelClass}>Prerequisites</label>
            <div className="flex gap-2">
              <input
                className={inputClass}
                value={prereqInput}
                onChange={e => setPrereqInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addPrereq(); } }}
                placeholder="MATH 53"
              />
              <button
                type="button"
                onClick={addPrereq}
                className={`px-3.5 rounded-xl border ${borderClass} ${darkMode ? 'hover:bg-[#27272a]' : 'hover:bg-[#f4f4f5]'} transition-colors`}
              >
                <Plus size={16} />
              </button>
            </div>
            {form.prereqs.length > 0 && (
              <div className="flex flex-wrap gap-2 mt-2">
                {form.prereqs.map(p => (
                  <span
                    key={p}
                    className={`text-xs font-code px-2.5 py-1 rounded-lg flex items-center gap-1.5 ${
                      darkMode ? 'bg-[#27272a] text-[#a1a1aa]' : 'bg-[#f4f4f5] text-[#71717a]'
                    }`}
                  >
                    {p}
                    <button type="button" onClick={() => setForm(f => ({ ...f, prereqs: f.prereqs.filter(x => x !== p) }))}>
                      <X size={12} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Day/Time blocks */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className={labelClass}>Schedule</label>
              <button type="button" onClick={addDayTime} className="text-sm font-medium text-[#60a5fa] hover:text-[#93c5fd] transition-colors">
                + Add time block
              </button>
            </div>
            {form.daysTimes.map((dt, idx) => (
              <div key={idx} className="flex items-center gap-2 mt-2">
                <select
                  className={`${inputClass} w-16`}
                  value={dt.day}
                  onChange={e => updateDayTime(idx, 'day', e.target.value)}
                >
                  {DAYS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <input
                  type="time"
                  className={`${inputClass} w-28`}
                  value={dt.startTime}
                  onChange={e => updateDayTime(idx, 'startTime', e.target.value)}
                />
                <span className={`text-sm ${darkMode ? 'text-[#52525b]' : 'text-[#a1a1aa]'}`}>to</span>
                <input
                  type="time"
                  className={`${inputClass} w-28`}
                  value={dt.endTime}
                  onChange={e => updateDayTime(idx, 'endTime', e.target.value)}
                />
                <button type="button" onClick={() => removeDayTime(idx)} className="p-1.5 text-red-400 hover:bg-red-400/10 rounded-lg transition-colors">
                  <Minus size={16} />
                </button>
              </div>
            ))}
          </div>

          {/* Location */}
          <div>
            <label className={labelClass}>Location</label>
            <input
              className={inputClass}
              value={form.location}
              onChange={e => setForm(f => ({ ...f, location: e.target.value }))}
              placeholder="Etcheverry 3113"
            />
          </div>

          {/* Notes */}
          <div>
            <label className={labelClass}>Notes</label>
            <textarea
              className={`${inputClass} resize-none`}
              rows={2}
              value={form.notes}
              onChange={e => setForm(f => ({ ...f, notes: e.target.value }))}
              placeholder="Professor recommendations, tips..."
            />
          </div>

          {/* Submit */}
          <button
            type="submit"
            className={`w-full py-3 rounded-xl text-sm font-bold transition-colors
              ${darkMode
                ? 'bg-[#60a5fa] text-[#09090b] hover:bg-[#93c5fd]'
                : 'bg-[#3b82f6] text-white hover:bg-[#2563eb]'}
              shadow-lg ${darkMode ? 'shadow-[#60a5fa]/20' : 'shadow-[#3b82f6]/20'}
            `}
          >
            {isEditing ? 'Save Changes' : 'Add Course'}
          </button>
        </form>
      </div>
    </div>
  );
}
