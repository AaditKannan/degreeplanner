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

  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#151922] border-[#1e2736]' : 'bg-white border-[#e2e8f0]'}`;
  const borderCls = darkMode ? 'border-[#1e2736]' : 'border-[#e2e8f0]';
  const mutedText = darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]';
  const inputCls = `px-4 py-2.5 rounded-xl border text-sm ${borderCls} ${darkMode ? 'bg-[#0f1115] text-[#f1f5f9]' : 'bg-[#f8fafc] text-[#0f172a]'} focus:outline-none focus:ring-2 focus:ring-[#3b82f6]/30`;

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  }

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <ArrowUpDown size={12} className="text-[#475569]" />;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  const statusCounts = useMemo(() => {
    const counts = { completed: 0, 'in-progress': 0, planned: 0, wishlist: 0 };
    courses.forEach(c => { if (counts[c.status] !== undefined) counts[c.status]++; });
    return counts;
  }, [courses]);

  const hasFilters = statusFilter !== 'all' || categoryFilter !== 'all' || search;

  return (
    <div className="space-y-6">
      {/* Status summary chips */}
      <div className="flex flex-wrap gap-2.5">
        {STATUS_OPTIONS.filter(s => s.value !== 'all').map(s => {
          const conf = STATUS_CONFIG[s.value];
          const count = statusCounts[s.value] || 0;
          const isActive = statusFilter === s.value;
          return (
            <button
              key={s.value}
              onClick={() => setStatusFilter(isActive ? 'all' : s.value)}
              className={`flex items-center gap-2.5 px-4 py-2 rounded-xl text-sm font-medium transition-all border ${
                isActive
                  ? ''
                  : `${borderCls} ${darkMode ? 'hover:bg-[#1b2130]' : 'hover:bg-[#f1f5f9]'}`
              }`}
              style={isActive ? {
                backgroundColor: `${conf.color}1a`,
                color: conf.color,
                borderColor: `${conf.color}33`,
              } : undefined}
            >
              <span className="w-2 h-2 rounded-full" style={{ backgroundColor: conf.color }} />
              {s.label}
              <span className={`font-mono text-xs ${isActive ? '' : mutedText}`}>{count}</span>
            </button>
          );
        })}
      </div>

      {/* Search + filters bar */}
      <div className={`${cardCls} p-5`}>
        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 min-w-[240px]">
            <Search size={16} className={`absolute left-4 top-1/2 -translate-y-1/2 ${mutedText}`} />
            <input
              className={`${inputCls} pl-11 w-full`}
              placeholder="Search by code, title, or notes..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-4 top-1/2 -translate-y-1/2">
                <X size={14} className={mutedText} />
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
          <div className={`flex gap-1 p-1 rounded-xl border ${borderCls}`}>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'table' ? (darkMode ? 'bg-[#1b2130]' : 'bg-[#f1f5f9]') : ''}`}
            >
              <List size={16} />
            </button>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-lg transition-colors ${viewMode === 'grid' ? (darkMode ? 'bg-[#1b2130]' : 'bg-[#f1f5f9]') : ''}`}
            >
              <Grid3X3 size={16} />
            </button>
          </div>
        </div>

        {hasFilters && (
          <div className="flex items-center gap-3 mt-4 pt-4 border-t" style={{ borderColor: darkMode ? '#1e2736' : '#e2e8f0' }}>
            <span className={`text-sm ${mutedText}`}>Showing {filtered.length} of {courses.length}</span>
            <button
              onClick={() => { setSearch(''); setStatusFilter('all'); setCategoryFilter('all'); }}
              className={`text-sm px-3 py-1 rounded-lg border ${borderCls} ${darkMode ? 'hover:bg-[#1b2130]' : 'hover:bg-[#f1f5f9]'}`}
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
                <tr className={darkMode ? 'bg-[#0f1115]' : 'bg-[#f8fafc]'}>
                  <th className="text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('code')} className={`flex items-center gap-2 text-[#475569] hover:text-current transition-colors`}>
                      Course <SortIcon col="code" />
                    </button>
                  </th>
                  <th className={`text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider text-[#475569]`}>Title</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('units')} className={`flex items-center gap-2 text-[#475569] hover:text-current transition-colors`}>
                      Units <SortIcon col="units" />
                    </button>
                  </th>
                  <th className={`text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider text-[#475569]`}>Category</th>
                  <th className="text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('status')} className={`flex items-center gap-2 text-[#475569] hover:text-current transition-colors`}>
                      Status <SortIcon col="status" />
                    </button>
                  </th>
                  <th className="text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider">
                    <button onClick={() => toggleSort('semester')} className={`flex items-center gap-2 text-[#475569] hover:text-current transition-colors`}>
                      Semester <SortIcon col="semester" />
                    </button>
                  </th>
                  <th className={`text-left px-5 py-3.5 font-semibold text-[11px] uppercase tracking-wider text-[#475569]`}>Grade</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((course, idx) => (
                  <tr
                    key={course.id}
                    onClick={() => onEditCourse(course)}
                    className={`cursor-pointer transition-colors
                      ${idx !== 0 ? `border-t ${borderCls}` : ''}
                      ${darkMode ? 'hover:bg-[#1b2130]/50' : 'hover:bg-[#f1f5f9]'}
                    `}
                  >
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-sm font-bold">{course.code}</span>
                    </td>
                    <td className="px-5 py-3.5 text-sm max-w-[260px] truncate">{course.title}</td>
                    <td className="px-5 py-3.5">
                      <span className="font-mono text-sm">{course.units}</span>
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex gap-1.5 flex-wrap">
                        {course.category.slice(0, 2).map(cat => (
                          <CategoryBadge key={cat} category={cat} />
                        ))}
                        {course.category.length > 2 && (
                          <span className={`text-xs ${mutedText}`}>+{course.category.length - 2}</span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3.5"><StatusBadge status={course.status} /></td>
                    <td className={`px-5 py-3.5 text-sm ${mutedText}`}>{course.semester || '—'}</td>
                    <td className="px-5 py-3.5">
                      <span className={`font-mono text-sm ${course.grade ? 'font-semibold' : mutedText}`}>
                        {course.grade || '—'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-5 py-20 text-center">
                      <BookOpen size={32} className={`mx-auto mb-3 ${mutedText}`} />
                      <p className={`text-base font-medium mb-1`}>
                        {courses.length === 0 ? 'No courses yet' : 'No courses match your filters'}
                      </p>
                      <p className={`text-sm ${mutedText}`}>
                        {courses.length === 0
                          ? 'Add your first course to get started.'
                          : 'Try adjusting your search or filters.'}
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
        <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map(course => (
            <CourseCard key={course.id} course={course} onClick={onEditCourse} />
          ))}
          {filtered.length === 0 && (
            <div className={`sm:col-span-2 lg:col-span-3 py-20 text-center ${cardCls} p-8`}>
              <BookOpen size={32} className={`mx-auto mb-3 ${mutedText}`} />
              <p className={`text-base font-medium mb-1`}>
                {courses.length === 0 ? 'No courses yet' : 'No courses match your filters'}
              </p>
              <p className={`text-sm ${mutedText}`}>
                {courses.length === 0
                  ? 'Add your first course to get started.'
                  : 'Try adjusting your search or filters.'}
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
