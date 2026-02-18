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

  const bgClass = darkMode ? 'bg-[#1a1a1a]' : 'bg-white';
  const borderClass = darkMode ? 'border-[#2a2a2a]' : 'border-[#e5e5e5]';
  const inputClass = `w-full px-3 py-2 rounded-md border text-[13px] ${borderClass} ${darkMode ? 'bg-[#111] text-[#e8e8e8]' : 'bg-[#f5f5f5] text-[#1a1a1a]'} focus:outline-none focus:ring-2 focus:ring-[#e67e22]/30`;
  const labelClass = `text-[12px] font-medium ${darkMode ? 'text-[#999]' : 'text-[#666]'} mb-1 block`;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className={`relative w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-lg border ${bgClass} ${borderClass} shadow-2xl`}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className={`sticky top-0 flex items-center justify-between px-5 py-3.5 border-b ${borderClass} ${bgClass} z-10`}>
          <h2 className={`text-[18px] font-semibold ${darkMode ? 'text-[#e8e8e8]' : 'text-[#1a1a1a]'}`}>
            {isEditing ? 'Edit Course' : 'Add Course'}
          </h2>
          <div className="flex items-center gap-1.5">
            {isEditing && (
              <button onClick={handleDelete} className="p-2 rounded-md text-[#e74c3c] hover:bg-[#e74c3c]/10 transition-colors">
                <Trash2 size={16} />
              </button>
            )}
            <button onClick={onClose} className={`p-2 rounded-md transition-colors ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}`}>
              <X size={16} />
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {/* Code + Title */}
          <div className="grid grid-cols-3 gap-2.5">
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
          <div className="grid grid-cols-3 gap-2.5">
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
          <div className="grid grid-cols-2 gap-2.5">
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
            <div className="flex flex-wrap gap-1.5">
              {Object.entries(CATEGORY_CONFIG).map(([key, config]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleCategory(key)}
                  className={`text-[11px] px-2 py-1 rounded-md border transition-colors font-medium ${
                    form.category.includes(key)
                      ? ''
                      : darkMode ? 'border-[#2a2a2a] text-[#666]' : 'border-[#e5e5e5] text-[#999]'
                  }`}
                  style={form.category.includes(key) ? {
                    backgroundColor: `${config.color}1A`,
                    color: config.color,
                    borderColor: `${config.color}40`,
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
                className={`px-3 rounded-md border ${borderClass} ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'} transition-colors`}
              >
                <Plus size={14} />
              </button>
            </div>
            {form.prereqs.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-2">
                {form.prereqs.map(p => (
                  <span
                    key={p}
                    className={`text-[11px] font-code px-2 py-0.5 rounded-md flex items-center gap-1 ${
                      darkMode ? 'bg-[#222] text-[#999]' : 'bg-[#f5f5f5] text-[#666]'
                    }`}
                  >
                    {p}
                    <button type="button" onClick={() => setForm(f => ({ ...f, prereqs: f.prereqs.filter(x => x !== p) }))}>
                      <X size={11} />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </div>

          {/* Day/Time blocks */}
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className={labelClass}>Schedule</label>
              <button type="button" onClick={addDayTime} className="text-[12px] font-medium text-[#e67e22] hover:text-[#d35400] transition-colors">
                + Add time block
              </button>
            </div>
            {form.daysTimes.map((dt, idx) => (
              <div key={idx} className="flex items-center gap-1.5 mt-1.5">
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
                <span className={`text-xs ${darkMode ? 'text-[#666]' : 'text-[#999]'}`}>to</span>
                <input
                  type="time"
                  className={`${inputClass} w-28`}
                  value={dt.endTime}
                  onChange={e => updateDayTime(idx, 'endTime', e.target.value)}
                />
                <button type="button" onClick={() => removeDayTime(idx)} className="p-1 text-[#e74c3c] hover:bg-[#e74c3c]/10 rounded-md transition-colors">
                  <Minus size={14} />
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
            className="w-full py-2.5 rounded-md text-sm font-semibold transition-colors bg-[#e67e22] text-white hover:bg-[#d35400]"
          >
            {isEditing ? 'Save Changes' : 'Add Course'}
          </button>
        </form>
      </div>
    </div>
  );
}
