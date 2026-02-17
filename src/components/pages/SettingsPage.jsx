import { useState } from 'react';
import { Download, Upload, Trash2, AlertTriangle, Moon, Sun, Database, Shield, User } from 'lucide-react';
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

  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#18181b] border-[#27272a]' : 'bg-white border-[#e4e4e7]'}`;
  const borderCls = darkMode ? 'border-[#27272a]' : 'border-[#e4e4e7]';
  const btnCls = `w-full flex items-center gap-4 px-5 py-4 rounded-xl border text-sm transition-all ${borderCls} ${darkMode ? 'hover:bg-[#27272a]/50' : 'hover:bg-[#f4f4f5]'}`;
  const mutedText = darkMode ? 'text-[#71717a]' : 'text-[#a1a1aa]';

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
    <div className="max-w-2xl space-y-8">
      {/* Profile */}
      <div className={`${cardCls} p-8`}>
        <div className="flex items-start justify-between">
          <div className="flex items-start gap-4">
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${darkMode ? 'bg-[#60a5fa]/10' : 'bg-[#3b82f6]/10'}`}>
              <User size={24} className="text-[#60a5fa]" />
            </div>
            <div>
              <h2 className="text-xl font-bold">Aadit Kannan</h2>
              <p className={`text-sm mt-0.5 ${mutedText}`}>Mechanical Engineering BS / EECS Minor</p>
              <p className={`text-sm ${mutedText}`}>UC Berkeley — Class of 2029</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-3xl font-mono font-bold">{courses.length}</p>
            <p className={`text-sm ${mutedText}`}>courses tracked</p>
          </div>
        </div>
        <div className={`grid grid-cols-3 gap-6 mt-6 pt-6 border-t ${borderCls}`}>
          <div>
            <p className="text-2xl font-mono font-bold">{Math.round(completedUnits)}</p>
            <p className={`text-sm ${mutedText}`}>units completed</p>
          </div>
          <div>
            <p className="text-2xl font-mono font-bold">{courses.filter(c => c.status === 'in-progress').length}</p>
            <p className={`text-sm ${mutedText}`}>in progress</p>
          </div>
          <div>
            <p className="text-2xl font-mono font-bold">{Object.values(state.semesters).filter(s => s.name !== 'AP Credit').length}</p>
            <p className={`text-sm ${mutedText}`}>semesters</p>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className={`${cardCls} p-6`}>
        <h3 className="text-base font-bold mb-4 flex items-center gap-2">{darkMode ? <Moon size={16} /> : <Sun size={16} />} Appearance</h3>
        <div className="flex gap-4">
          <button onClick={() => { if (darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-4 rounded-xl border text-sm font-semibold text-center transition-all ${!darkMode ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-[#3b82f6]' : `${borderCls} ${darkMode ? 'hover:bg-[#27272a]' : ''}`}`}>
            <Sun size={20} className="mx-auto mb-2" /> Light
          </button>
          <button onClick={() => { if (!darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-4 rounded-xl border text-sm font-semibold text-center transition-all ${darkMode ? 'border-[#60a5fa] bg-[#60a5fa]/10 text-[#60a5fa]' : `${borderCls} hover:bg-[#f4f4f5]`}`}>
            <Moon size={20} className="mx-auto mb-2" /> Dark
          </button>
        </div>
      </div>

      {/* Data */}
      <div className={`${cardCls} p-6`}>
        <h3 className="text-base font-bold mb-4 flex items-center gap-2"><Database size={16} /> Data Management</h3>
        <div className="space-y-3">
          <button onClick={handleExport} className={btnCls}>
            <Download size={18} className="text-[#60a5fa]" />
            <div className="text-left">
              <p className="font-semibold">Export Backup</p>
              <p className={`text-sm ${mutedText}`}>Download your data as JSON</p>
            </div>
          </button>
          <label className={`${btnCls} cursor-pointer`}>
            <Upload size={18} className="text-[#34d399]" />
            <div className="text-left">
              <p className="font-semibold">Import Backup</p>
              <p className={`text-sm ${mutedText}`}>Restore from a JSON backup file</p>
            </div>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {importError && <p className="text-sm text-red-400 px-2">{importError}</p>}
          {importSuccess && <p className="text-sm text-[#34d399] px-2">Imported successfully!</p>}
        </div>
      </div>

      {/* Danger */}
      <div className={`rounded-2xl border border-red-500/20 p-6 ${darkMode ? 'bg-red-500/5' : 'bg-red-50'}`}>
        <h3 className="text-base font-bold mb-4 flex items-center gap-2 text-red-400"><Shield size={16} /> Danger Zone</h3>
        {!showResetConfirm ? (
          <button onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-4 px-5 py-4 rounded-xl border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-all w-full">
            <Trash2 size={18} />
            <div className="text-left">
              <p className="font-semibold">Reset All Data</p>
              <p className="text-sm opacity-60">Delete everything and start fresh</p>
            </div>
          </button>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 text-sm text-red-400 bg-red-500/10 p-4 rounded-xl">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>This will permanently delete all your course data. This action cannot be undone.</span>
            </div>
            <div className="flex gap-3">
              <button onClick={handleReset} className="flex-1 py-3 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600">Yes, delete everything</button>
              <button onClick={() => setShowResetConfirm(false)} className={`flex-1 py-3 rounded-xl text-sm font-medium border ${borderCls} ${darkMode ? 'hover:bg-[#27272a]' : 'hover:bg-[#f4f4f5]'}`}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div className={`text-center py-6 text-sm ${mutedText}`}>
        <p>BearTracks v1.0 — Data stored locally in your browser</p>
      </div>
    </div>
  );
}
