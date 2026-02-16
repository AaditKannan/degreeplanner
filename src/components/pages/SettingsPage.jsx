import { useState } from 'react';
import { Download, Upload, Trash2, AlertTriangle, Moon, Sun, Database, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportData, importData, clearData } from '../../utils/storage';

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const { darkMode } = state.settings;
  const [importError, setImportError] = useState(null);
  const [importSuccess, setImportSuccess] = useState(false);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const courses = Object.values(state.courses);
  const completedUnits = courses.filter(c => c.status === 'completed').reduce((s, c) => s + c.units, 0);

  const cardCls = `rounded-xl border ${darkMode ? 'bg-[#111111] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]'}`;
  const borderCls = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';
  const btnCls = `w-full flex items-center gap-3 px-4 py-3 rounded-lg border text-sm transition-all ${borderCls} ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}`;
  const mutedText = darkMode ? 'text-[#4a5568]' : 'text-[#94a3b8]';

  function handleExport() { exportData(state); }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await importData(file);
      if (data.courses && data.semesters && data.requirementBuckets) {
        dispatch({ type: 'IMPORT_DATA', payload: data });
        setImportError(null);
        setImportSuccess(true);
        setTimeout(() => setImportSuccess(false), 3000);
      } else {
        setImportError('Invalid backup file format');
      }
    } catch (err) { setImportError(err.message); }
    e.target.value = '';
  }

  function handleReset() {
    clearData();
    dispatch({ type: 'RESET_DATA' });
    setShowResetConfirm(false);
  }

  return (
    <div className="max-w-2xl space-y-6">
      {/* Profile */}
      <div className={`${cardCls} p-6`}>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-semibold">Aadit Kannan</h2>
            <p className={`text-xs mt-0.5 ${mutedText}`}>Mechanical Engineering BS / EECS Minor</p>
            <p className={`text-xs ${mutedText}`}>UC Berkeley — Class of 2029</p>
          </div>
          <div className="text-right">
            <p className="text-2xl font-mono font-bold">{courses.length}</p>
            <p className={`text-[11px] ${mutedText}`}>courses tracked</p>
          </div>
        </div>
        <div className={`grid grid-cols-3 gap-4 mt-5 pt-4 border-t ${borderCls}`}>
          <div><p className="text-lg font-mono font-bold">{Math.round(completedUnits)}</p><p className={`text-[11px] ${mutedText}`}>units completed</p></div>
          <div><p className="text-lg font-mono font-bold">{courses.filter(c => c.status === 'in-progress').length}</p><p className={`text-[11px] ${mutedText}`}>in progress</p></div>
          <div><p className="text-lg font-mono font-bold">{Object.values(state.semesters).filter(s => s.name !== 'AP Credit').length}</p><p className={`text-[11px] ${mutedText}`}>semesters</p></div>
        </div>
      </div>

      {/* Appearance */}
      <div className={`${cardCls} p-5`}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2">{darkMode ? <Moon size={14} /> : <Sun size={14} />} Appearance</h3>
        <div className="flex gap-3">
          <button onClick={() => { if (darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-3 rounded-lg border text-xs font-medium text-center transition-all ${!darkMode ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-[#3b82f6]' : `${borderCls} ${darkMode ? 'hover:bg-[#1a1a1a]' : ''}`}`}>
            <Sun size={16} className="mx-auto mb-1" /> Light
          </button>
          <button onClick={() => { if (!darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-3 rounded-lg border text-xs font-medium text-center transition-all ${darkMode ? 'border-[#60a5fa] bg-[#60a5fa]/10 text-[#60a5fa]' : `${borderCls} hover:bg-[#e5e1db]`}`}>
            <Moon size={16} className="mx-auto mb-1" /> Dark
          </button>
        </div>
      </div>

      {/* Data */}
      <div className={`${cardCls} p-5`}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2"><Database size={14} /> Data Management</h3>
        <div className="space-y-2">
          <button onClick={handleExport} className={btnCls}>
            <Download size={16} className="text-[#60a5fa]" />
            <div className="text-left"><p className="font-medium">Export Backup</p><p className={`text-[11px] ${mutedText}`}>Download as JSON</p></div>
          </button>
          <label className={`${btnCls} cursor-pointer`}>
            <Upload size={16} className="text-[#34d399]" />
            <div className="text-left"><p className="font-medium">Import Backup</p><p className={`text-[11px] ${mutedText}`}>Restore from JSON</p></div>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {importError && <p className="text-xs text-red-400 px-2">{importError}</p>}
          {importSuccess && <p className="text-xs text-[#34d399] px-2">Imported successfully!</p>}
        </div>
      </div>

      {/* Danger */}
      <div className={`rounded-xl border border-red-500/20 p-5 ${darkMode ? 'bg-red-500/5' : 'bg-red-50'}`}>
        <h3 className="text-sm font-semibold mb-3 flex items-center gap-2 text-red-400"><Shield size={14} /> Danger Zone</h3>
        {!showResetConfirm ? (
          <button onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-3 px-4 py-3 rounded-lg border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-all w-full">
            <Trash2 size={16} />
            <div className="text-left"><p className="font-medium">Reset All Data</p><p className="text-[11px] opacity-60">Delete everything and start fresh</p></div>
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-2 text-xs text-red-400 bg-red-500/10 p-3 rounded-lg">
              <AlertTriangle size={14} className="shrink-0 mt-0.5" />
              <span>This will permanently delete all data. Cannot be undone.</span>
            </div>
            <div className="flex gap-2">
              <button onClick={handleReset} className="flex-1 py-2.5 rounded-lg bg-red-500 text-white text-sm font-medium hover:bg-red-600">Yes, delete everything</button>
              <button onClick={() => setShowResetConfirm(false)} className={`flex-1 py-2.5 rounded-lg text-sm border ${borderCls} ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}`}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div className={`text-center py-4 text-[11px] ${mutedText}`}>
        <p>BearTracks v1.0 — Data stored locally in your browser</p>
      </div>
    </div>
  );
}
