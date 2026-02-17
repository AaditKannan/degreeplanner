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

  const cardCls = `rounded-2xl border ${darkMode ? 'bg-[#151922] border-[#1e2736]' : 'bg-white border-[#e2e8f0]'}`;
  const borderCls = darkMode ? 'border-[#1e2736]' : 'border-[#e2e8f0]';
  const btnCls = `w-full flex items-center gap-4 px-5 py-4 rounded-xl border text-sm transition-all ${borderCls} ${darkMode ? 'hover:bg-[#1b2130]/50' : 'hover:bg-[#f1f5f9]'}`;
  const mutedText = darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]';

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
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#3b82f6]/10">
              <User size={24} className="text-[#3b82f6]" />
            </div>
            <div>
              <h2 className="text-[22px] font-bold leading-tight">Aadit Kannan</h2>
              <p className={`text-[14px] mt-0.5 ${darkMode ? 'text-[#94a3b8]' : 'text-[#475569]'}`}>Mechanical Engineering BS / EECS Minor</p>
              <p className={`text-[14px] ${darkMode ? 'text-[#94a3b8]' : 'text-[#475569]'}`}>UC Berkeley — Class of 2029</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-[28px] font-mono font-bold leading-tight">{courses.length}</p>
            <p className={`text-[13px] ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>courses tracked</p>
          </div>
        </div>
        <div className={`grid grid-cols-3 gap-6 mt-6 pt-6 border-t ${borderCls}`}>
          <div>
            <p className="text-[28px] font-mono font-bold leading-tight">{Math.round(completedUnits)}</p>
            <p className={`text-[13px] ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>units completed</p>
          </div>
          <div>
            <p className="text-[28px] font-mono font-bold leading-tight">{courses.filter(c => c.status === 'in-progress').length}</p>
            <p className={`text-[13px] ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>in progress</p>
          </div>
          <div>
            <p className="text-[28px] font-mono font-bold leading-tight">{Object.values(state.semesters).filter(s => s.name !== 'AP Credit').length}</p>
            <p className={`text-[13px] ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>semesters</p>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className={`${cardCls} p-6`}>
        <h3 className="text-[20px] font-semibold mb-4 flex items-center gap-2">{darkMode ? <Moon size={18} /> : <Sun size={18} />} Appearance</h3>
        <div className="flex gap-4">
          <button onClick={() => { if (darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-4 rounded-xl border text-sm font-semibold text-center transition-all ${!darkMode ? 'border-[#3b82f6] bg-[#3b82f6]/10 text-[#3b82f6]' : `border-[#1e2736] hover:bg-[#1b2130]`}`}>
            <Sun size={20} className="mx-auto mb-2" /> Light
          </button>
          <button onClick={() => { if (!darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-4 rounded-xl border text-sm font-semibold text-center transition-all ${darkMode ? 'border-[#60a5fa] bg-[#60a5fa]/10 text-[#60a5fa]' : `border-[#e2e8f0] hover:bg-[#f1f5f9]`}`}>
            <Moon size={20} className="mx-auto mb-2" /> Dark
          </button>
        </div>
      </div>

      {/* Data */}
      <div className={`${cardCls} p-6`}>
        <h3 className="text-[20px] font-semibold mb-4 flex items-center gap-2"><Database size={18} /> Data Management</h3>
        <div className="space-y-3">
          <button onClick={handleExport} className={btnCls}>
            <Download size={18} className="text-[#3b82f6]" />
            <div className="text-left">
              <p className="font-semibold text-[15px]">Export Backup</p>
              <p className={`text-[13px] ${mutedText}`}>Download your data as JSON</p>
            </div>
          </button>
          <label className={`${btnCls} cursor-pointer`}>
            <Upload size={18} className="text-[#22c55e]" />
            <div className="text-left">
              <p className="font-semibold text-[15px]">Import Backup</p>
              <p className={`text-[13px] ${mutedText}`}>Restore from a JSON backup file</p>
            </div>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {importError && <p className="text-sm text-[#ef4444] px-2">{importError}</p>}
          {importSuccess && <p className="text-sm text-[#22c55e] px-2">Imported successfully!</p>}
        </div>
      </div>

      {/* Danger */}
      <div className={`rounded-2xl border border-red-500/20 p-6 ${darkMode ? 'bg-red-500/5' : 'bg-red-50'}`}>
        <h3 className="text-[20px] font-semibold mb-4 flex items-center gap-2 text-red-400"><Shield size={18} /> Danger Zone</h3>
        {!showResetConfirm ? (
          <button onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-4 px-5 py-4 rounded-xl border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-all w-full">
            <Trash2 size={18} />
            <div className="text-left">
              <p className="font-semibold text-[15px]">Reset All Data</p>
              <p className="text-[13px] opacity-60">Delete everything and start fresh</p>
            </div>
          </button>
        ) : (
          <div className="space-y-4">
            <div className="flex items-start gap-3 text-sm text-red-400 bg-red-500/10 p-4 rounded-xl">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>This will permanently delete all your course data. This action cannot be undone.</span>
            </div>
            <div className="flex gap-3">
              <button onClick={handleReset} className="flex-1 py-3 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors">Yes, delete everything</button>
              <button onClick={() => setShowResetConfirm(false)} className={`flex-1 py-3 rounded-xl text-sm font-medium border ${borderCls} ${darkMode ? 'hover:bg-[#1b2130]' : 'hover:bg-[#f1f5f9]'} transition-colors`}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <div className={`text-center py-6 text-[13px] ${darkMode ? 'text-[#475569]' : 'text-[#94a3b8]'}`}>
        <p>BearTracks v1.0 — Data stored locally in your browser</p>
      </div>
    </div>
  );
}
