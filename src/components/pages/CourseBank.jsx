import { useState, useMemo } from 'react';
import { Search, Filter, ChevronDown, ChevronUp, ArrowUpDown } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import CourseCard from '../shared/CourseCard';
import CategoryBadge from '../shared/CategoryBadge';
import StatusBadge from '../shared/StatusBadge';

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

  const bgClass = darkMode ? 'bg-[#141414]' : 'bg-[#ede9e3]';
  const borderClass = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const inputClass = `px-3 py-2 rounded-lg border text-sm ${borderClass} ${darkMode ? 'bg-[#0a0a0a] text-[#e2e8f0]' : 'bg-white text-[#1a202c]'} focus:outline-none focus:ring-1 focus:ring-[#60a5fa]/50`;

  function toggleSort(col) {
    if (sortBy === col) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortBy(col); setSortDir('asc'); }
  }

  const SortIcon = ({ col }) => {
    if (sortBy !== col) return <ArrowUpDown size={12} className="text-[#64748b]" />;
    return sortDir === 'asc' ? <ChevronUp size={12} /> : <ChevronDown size={12} />;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">Course Bank</h1>
        <span className={`text-xs ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>
          {filtered.length} course{filtered.length !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative flex-1 min-w-[200px]">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#64748b]" />
          <input
            className={`${inputClass} pl-9 w-full`}
            placeholder="Search courses..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <select
          className={inputClass}
          value={statusFilter}
          onChange={e => setStatusFilter(e.target.value)}
        >
          <option value="all">All statuses</option>
          <option value="completed">Completed</option>
          <option value="in-progress">In Progress</option>
          <option value="planned">Planned</option>
          <option value="wishlist">Wishlist</option>
        </select>
        <select
          className={inputClass}
          value={categoryFilter}
          onChange={e => setCategoryFilter(e.target.value)}
        >
          <option value="all">All categories</option>
          <option value="meche-lower-math">Math</option>
          <option value="meche-lower-physics">Physics</option>
          <option value="meche-lower-chem">Chemistry</option>
          <option value="meche-lower-eng">Engineering</option>
          <option value="meche-upper-core">ME Upper Core</option>
          <option value="meche-tech-elective">Tech Elective</option>
          <option value="eecs-lower">EECS Lower</option>
          <option value="eecs-upper">EECS Upper</option>
          <option value="hss-upper-div">H&SS Upper</option>
          <option value="hss-additional">H&SS Additional</option>
          <option value="american-cultures">American Cultures</option>
          <option value="reading-comp">R&C</option>
        </select>
      </div>

      {/* Table */}
      <div className={`rounded-lg border ${borderClass} overflow-hidden`}>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className={darkMode ? 'bg-[#0f0f0f]' : 'bg-[#e5e1db]'}>
                <th className="text-left px-4 py-2.5 font-medium text-xs">
                  <button onClick={() => toggleSort('code')} className="flex items-center gap-1">
                    Code <SortIcon col="code" />
                  </button>
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-xs">Title</th>
                <th className="text-left px-4 py-2.5 font-medium text-xs">
                  <button onClick={() => toggleSort('units')} className="flex items-center gap-1">
                    Units <SortIcon col="units" />
                  </button>
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-xs">Category</th>
                <th className="text-left px-4 py-2.5 font-medium text-xs">
                  <button onClick={() => toggleSort('status')} className="flex items-center gap-1">
                    Status <SortIcon col="status" />
                  </button>
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-xs">
                  <button onClick={() => toggleSort('semester')} className="flex items-center gap-1">
                    Semester <SortIcon col="semester" />
                  </button>
                </th>
                <th className="text-left px-4 py-2.5 font-medium text-xs">Grade</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map(course => (
                <tr
                  key={course.id}
                  onClick={() => onEditCourse(course)}
                  className={`cursor-pointer border-t transition-colors
                    ${borderClass}
                    ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}
                  `}
                >
                  <td className="px-4 py-3 font-code text-xs font-medium whitespace-nowrap">{course.code}</td>
                  <td className="px-4 py-3 text-xs max-w-[200px] truncate">{course.title}</td>
                  <td className="px-4 py-3 font-mono text-xs">{course.units}</td>
                  <td className="px-4 py-3">
                    <div className="flex gap-1 flex-wrap">
                      {course.category.slice(0, 2).map(cat => (
                        <CategoryBadge key={cat} category={cat} />
                      ))}
                      {course.category.length > 2 && (
                        <span className="text-[10px] text-[#64748b]">+{course.category.length - 2}</span>
                      )}
                    </div>
                  </td>
                  <td className="px-4 py-3"><StatusBadge status={course.status} /></td>
                  <td className="px-4 py-3 text-xs text-[#94a3b8]">{course.semester || '—'}</td>
                  <td className="px-4 py-3 font-mono text-xs">{course.grade || '—'}</td>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-sm text-[#64748b]">
                    {courses.length === 0
                      ? 'No courses yet — add your first course to get started.'
                      : 'No courses match your filters.'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
