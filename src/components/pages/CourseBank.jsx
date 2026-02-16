import { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, ArrowUpDown, BookOpen, Grid3X3, List, X } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import CourseCard from '../shared/CourseCard';
import CategoryBadge from '../shared/CategoryBadge';
import StatusBadge from '../shared/StatusBadge';
import { CATEGORY_CONFIG, STATUS_CONFIG } from '../../data/categoryColors';

const STATUS_OPTIONS = [
  { value: 'all', label: 'All' },
  { value: 'completed', label: 'Completed' },
  { value: 'in-progress', label: 'In Progress' },
  { value: 'planned', label: 'Planned' },
  { value: 'wishlist', label: 'Wishlist' },
];

const CATEGORY_OPTIONS = [
  { value: 'all', label: 'All Categories' },
  { value: 'meche-lower-math', label: 'Math' },
  { value: 'meche-lower-physics', label: 'Physics' },
  { value: 'meche-lower-chem', label: 'Chemistry' },
  { value: 'meche-lower-eng', label: 'Engineering' },
  { value: 'meche-upper-core', label: 'ME Upper Core' },
  { value: 'meche-tech-elective', label: 'Tech Elective' },
  { value: 'eecs-lower', label: 'EECS Lower' },
  { value: 'eecs-upper', label: 'EECS Upper' },
  { value: 'hss-upper-div', label: 'H&SS Upper' },
  { value: 'hss-additional', label: 'H&SS Additional' },
  { value: 'american-cultures', label: 'American Cultures' },
  { value: 'reading-comp', label: 'R&C' },
];

export default function CourseBank({ onEditCourse }) {
  const { state } = useApp();
  const { darkMode } = state.settings;
  const courses = Object.values(state.courses);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('code');
  const [sortDir, setSortDir] = useState('asc');
  const [viewMode, setViewMode] = useState('table');

  const filtered = useMemo(() => {
    let result = courses;

    if (search) {
      const q = search.toLowerCase();
      result = result.filter(c =>
        c.code.toLowerCase().includes(q) ||
        c.title.toLowerCase().includes(q) ||
        c.notes?.toLowerCase().includes(q)
      );
    }

    if (statusFilter !== 'all') {
      result = result.filter(c => c.status === statusFilter);
    }

    if (categoryFilter !== 'all') {
      result = result.filter(c => c.category.includes(categoryFilter));
    }

    result.sort((a, b) => {
      let cmp = 0;
      if (sortBy === 'code') cmp = a.code.localeCompare(b.code);
      else if (sortBy === 'units') cmp = a.units - b.units;
      else if (sortBy === 'status') cmp = a.status.localeCompare(b.status);
      else if (sortBy === 'semester') cmp = (a.semester || 'ZZZ').localeCompare(b.semester || 'ZZZ');
      else if (sortBy === 'importance') cmp = a.importance - b.importance;
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return result;
  }, [courses, search, statusFilter, categoryFilter, sortBy, sortDir]);

  const cardCls = `rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`;
  const borderCls = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const mutedText = darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]';
  const inputCls = `px-3 py-2 rounded-lg border text-sm ${borderCls} ${darkMode ? 'bg-[#0a0a0a] text-[#e2e8f0]' : 'bg-white text-[#1a202c]'} focus:outline-none focus:ring-1 focus:ring-[#60a5fa]/50`;

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  }

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <ArrowUpDown size={11} className={mutedText} />;
    return sortDir === 'asc' ? <ChevronUp size={11} /> : <ChevronDown size={11} />;
  };

  // Quick stats
  const statusCounts = useMemo(() => {
    const counts = { completed: 0, 'in-progress': 0, planned: 0, wishlist: 0 };
    courses.forEach(c => { if (counts[c.status] !== undefined) counts[c.status]++; });
    return counts;
  }, [courses]);

  const hasFilters = statusFilter !== 'all' || categoryFilter !== 'all' || search;

  return (
    <div className="space-y-5">
      {/* Status summary chips */}
      <div className="flex flex-wrap gap-2">
        {STATUS_OPTIONS.filter(s => s.value !== 'all').map(s => {
          const conf = STATUS_CONFIG[s.value];
          const count = statusCounts[s.value] || 0;
          const isActive = statusFilter === s.value;
          return (
            <button
              key={s.value}
              onClick={() => setStatusFilter(isActive ? 'all' : s.value)}
              className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                isActive
                  ? 'border-transparent'
                  : borderCls
              } ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}`}
              style={isActive ? {
                backgroundColor: `${conf.color}15`,
                color: conf.color,
                borderColor: `${conf.color}40`,
              } : undefined}
            >
              <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: conf.color }} />
              {s.label}
              <span className={`font-mono text-[11px] ${isActive ? '' : mutedText}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search + filters bar */}
      <div className={`${cardCls} p-4`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[220px]">
            <Search size={14} className={`absolute left-3 top-1/2 -translate-y-1/2 ${mutedText}`} />
            <input
              className={`${inputCls} pl-9 w-full`}
              placeholder="Search by code, title, or notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2">
                <X size={13} className={mutedText} />
              </button>
            )}
          </div>
          <select
            className={inputCls}
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            {CATEGORY_OPTIONS.map(opt => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
          <div className={`flex gap-0.5 p-0.5 rounded-lg border ${borderCls}`}>
            <button
              onClick={() => setViewMode('table')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? (darkMode ? 'bg-[#1e1e1e]' : 'bg-[#d6d3cd]') : ''}`}
            >
              <List size={14} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? (darkMode ? 'bg-[#1e1e1e]' : 'bg-[#d6d3cd]') : ''}`}
            >
              <Grid3X3 size={14} />
            </button>
          </div>
        </div>

        {/* Active filter pills */}
        {hasFilters && (
          <div className="flex items-center gap-2 mt-3 pt-3 border-t" style={{ borderColor: darkMode ? '#1e1e1e' : '#d6d3cd' }}>
            <span className={`text-[11px] ${mutedText}`}>Showing {filtered.length} of {courses.length}</span>
            <button
              onClick={() => { setSearch(''); setStatusFilter('all'); setCategoryFilter('all'); }}
              className={`text-[11px] px-2 py-0.5 rounded border ${borderCls} ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}`}
            >
              Clear all
            </button>
          </div>
        )}
      </div>

      {/* Table view */}
      {viewMode === 'table' ? (
        <div className={`${cardCls} overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className={darkMode ? 'bg-[#0c0c0c]' : 'bg-[#e5e1db]'}>
                  <th className="text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('code')} className={`flex items-center gap-1.5 ${mutedText} hover:text-current transition-colors`}>
                      Course <SortIcon col="code" />
                    </button>
                  </th>
                  <th className={`text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider ${mutedText}`}>Title</th>
                  <th className="text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('units')} className={`flex items-center gap-1.5 ${mutedText} hover:text-current transition-colors`}>
                      Units <SortIcon col="units" />
                    </button>
                  </th>
                  <th className={`text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider ${mutedText}`}>Category</th>
                  <th className="text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('status')} className={`flex items-center gap-1.5 ${mutedText} hover:text-current transition-colors`}>
                      Status <SortIcon col="status" />
                    </button>
                  </th>
                  <th className="text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('semester')} className={`flex items-center gap-1.5 ${mutedText} hover:text-current transition-colors`}>
                      Semester <SortIcon col="semester" />
                    </button>
                  </th>
                  <th className={`text-left px-4 py-3 font-medium text-[11px] uppercase tracking-wider ${mutedText}`}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course, idx) => (
                  <tr
                    key={course.id}
                    onClick={() => onEditCourse(course)}
                    className={`cursor-pointer transition-colors
                      ${idx !== 0 ? `border-t ${borderCls}` : ''}
                      ${darkMode ? 'hover:bg-[#151515]' : 'hover:bg-[#e8e4de]'}
                    `}
                  >
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs font-semibold">{course.code}</span>
                    </td>
                    <td className="px-4 py-3 text-xs max-w-[240px] truncate">{course.title}</td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs">{course.units}</span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex gap-1 flex-wrap">
                        {course.category.slice(0, 2).map(cat => (
                          <CategoryBadge key={cat} category={cat} />
                        ))}
                        {course.category.length > 2 && (
                          <span className={`text-[10px] ${mutedText}`}>+{course.category.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3"><StatusBadge status={course.status} /></td>
                    <td className={`px-4 py-3 text-xs ${mutedText}`}>{course.semester || '—'}</td>
                    <td className="px-4 py-3">
                      <span className={`font-mono text-xs ${course.grade ? 'font-medium' : mutedText}`}>
                        {course.grade || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-4 py-16 text-center">
                      <BookOpen size={24} className={`mx-auto mb-2 ${mutedText}`} />
                      <p className={`text-sm ${mutedText}`}>
                        {courses.length === 0
                          ? 'No courses yet — add your first course to get started.'
                          : 'No courses match your filters.'}
                      </p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Grid view */
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {filtered.map(course => (
            <CourseCard key={course.id} course={course} onClick={onEditCourse} />
          ))}
          {filtered.length === 0 && (
            <div className={`sm:col-span-2 lg:col-span-3 py-16 text-center ${cardCls} p-8`}>
              <BookOpen size={24} className={`mx-auto mb-2 ${mutedText}`} />
              <p className={`text-sm ${mutedText}`}>
                {courses.length === 0
                  ? 'No courses yet — add your first course to get started.'
                  : 'No courses match your filters.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
