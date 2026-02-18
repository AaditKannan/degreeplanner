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

  const cardCls = `rounded-lg border ${darkMode ? 'bg-[#1a1a1a] border-[#2a2a2a]' : 'bg-white border-[#e5e5e5]'}`;
  const borderCls = darkMode ? 'border-[#2a2a2a]' : 'border-[#e5e5e5]';
  const btnCls = `w-full flex items-center gap-4 px-5 py-4 rounded-lg border text-sm transition-all ${borderCls} ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}`;
  const mutedText = darkMode ? 'text-[#666]' : 'text-[#999]';
  const secondaryText = darkMode ? 'text-[#999]' : 'text-[#666]';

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
    <div className="max-w-xl space-y-6">
      {/* Profile */}
      <div className={`${cardCls} p-6`}>
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#e67e22]/15">
            <User size={22} className="text-[#e67e22]" />
          </div>
          <div className="flex-1 min-w-0">
            <h2 className="text-[20px] font-semibold leading-tight">Aadit Kannan</h2>
            <p className={`text-[13px] mt-0.5 ${secondaryText}`}>Mechanical Engineering BS / EECS Minor</p>
            <p className={`text-[13px] ${secondaryText}`}>UC Berkeley — Class of 2029</p>
          </div>
        </div>
        <div className={`grid grid-cols-3 gap-4 mt-5 pt-5 border-t ${borderCls}`}>
          <div className="text-center">
            <p className="text-[22px] font-semibold leading-tight">{courses.length}</p>
            <p className={`text-[13px] mt-1 ${mutedText}`}>courses</p>
          </div>
          <div className="text-center">
            <p className="text-[22px] font-semibold leading-tight">{Math.round(completedUnits)}</p>
            <p className={`text-[13px] mt-1 ${mutedText}`}>units done</p>
          </div>
          <div className="text-center">
            <p className="text-[22px] font-semibold leading-tight">{courses.filter(c => c.status === 'in-progress').length}</p>
            <p className={`text-[13px] mt-1 ${mutedText}`}>in progress</p>
          </div>
        </div>
      </div>

      {/* Appearance */}
      <div className={`${cardCls} p-6`}>
        <h3 className="text-[16px] font-semibold mb-4 flex items-center gap-2">{darkMode ? <Moon size={16} /> : <Sun size={16} />} Appearance</h3>
        <div className="flex gap-3">
          <button onClick={() => { if (darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-4 rounded-lg border text-sm font-semibold text-center transition-all ${!darkMode ? 'border-[#e67e22] bg-[#e67e22]/10 text-[#e67e22]' : `${borderCls} ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}`}`}>
            <Sun size={18} className="mx-auto mb-1.5" /> Light
          </button>
          <button onClick={() => { if (!darkMode) dispatch({ type: 'TOGGLE_DARK_MODE' }); }}
            className={`flex-1 p-4 rounded-lg border text-sm font-semibold text-center transition-all ${darkMode ? 'border-[#e67e22] bg-[#e67e22]/10 text-[#e67e22]' : `${borderCls} ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'}`}`}>
            <Moon size={18} className="mx-auto mb-1.5" /> Dark
          </button>
        </div>
      </div>

      {/* Data */}
      <div className={`${cardCls} p-6`}>
        <h3 className="text-[16px] font-semibold mb-4 flex items-center gap-2"><Database size={16} /> Data Management</h3>
        <div className="space-y-2">
          <button onClick={handleExport} className={btnCls}>
            <Download size={18} className="text-[#e67e22]" />
            <div className="text-left">
              <p className="font-semibold text-[14px]">Export Backup</p>
              <p className={`text-[13px] ${mutedText}`}>Download your data as JSON</p>
            </div>
          </button>
          <label className={`${btnCls} cursor-pointer`}>
            <Upload size={18} className="text-[#2ecc71]" />
            <div className="text-left">
              <p className="font-semibold text-[14px]">Import Backup</p>
              <p className={`text-[13px] ${mutedText}`}>Restore from a JSON backup file</p>
            </div>
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>
          {importError && <p className="text-sm text-[#e74c3c] px-2">{importError}</p>}
          {importSuccess && <p className="text-sm text-[#2ecc71] px-2">Imported successfully!</p>}
        </div>
      </div>

      {/* Danger */}
      <div className={`rounded-lg border border-[#e74c3c]/20 p-6 ${darkMode ? 'bg-[#e74c3c]/5' : 'bg-[#e74c3c]/[0.03]'}`}>
        <h3 className="text-[16px] font-semibold mb-4 flex items-center gap-2 text-[#e74c3c]"><Shield size={16} /> Danger Zone</h3>
        {!showResetConfirm ? (
          <button onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-4 px-5 py-4 rounded-lg border border-[#e74c3c]/25 text-sm text-[#e74c3c] hover:bg-[#e74c3c]/10 transition-all w-full">
            <Trash2 size={18} />
            <div className="text-left">
              <p className="font-semibold text-[14px]">Reset All Data</p>
              <p className="text-[13px] opacity-60">Delete everything and start fresh</p>
            </div>
          </button>
        ) : (
          <div className="space-y-3">
            <div className="flex items-start gap-3 text-sm text-[#e74c3c] bg-[#e74c3c]/10 p-4 rounded-lg">
              <AlertTriangle size={16} className="shrink-0 mt-0.5" />
              <span>This will permanently delete all your course data. This action cannot be undone.</span>
            </div>
            <div className="flex gap-3">
              <button onClick={handleReset} className="flex-1 py-3 rounded-lg bg-[#e74c3c] text-white text-sm font-semibold hover:bg-[#c0392b] transition-colors">Yes, delete everything</button>
              <button onClick={() => setShowResetConfirm(false)} className={`flex-1 py-3 rounded-lg text-sm font-medium border ${borderCls} ${darkMode ? 'hover:bg-[#222]' : 'hover:bg-[#f5f5f5]'} transition-colors`}>Cancel</button>
            </div>
          </div>
        )}
      </div>

      <p className={`text-center py-4 text-[12px] ${mutedText}`}>BearTracks v1.0</p>
    </div>
  );
}
