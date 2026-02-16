import { useState } from 'react';
import { Download, Upload, Trash2, AlertTriangle } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { exportData, importData, clearData } from '../../utils/storage';

export default function SettingsPage() {
  const { state, dispatch } = useApp();
  const { darkMode } = state.settings;
  const [importError, setImportError] = useState(null);
  const [showResetConfirm, setShowResetConfirm] = useState(false);

  const bgCard = darkMode ? 'bg-[#141414] border-[#1e1e1e]' : 'bg-[#ede9e3] border-[#d6d3cd]';
  const borderClass = darkMode ? 'border-[#1e1e1e]' : 'border-[#d6d3cd]';

  function handleExport() {
    exportData(state);
  }

  async function handleImport(e) {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const data = await importData(file);
      if (data.courses && data.semesters && data.requirementBuckets) {
        dispatch({ type: 'IMPORT_DATA', payload: data });
        setImportError(null);
      } else {
        setImportError('Invalid backup file format');
      }
    } catch (err) {
      setImportError(err.message);
    }
    e.target.value = '';
  }

  function handleReset() {
    clearData();
    dispatch({ type: 'RESET_DATA' });
    setShowResetConfirm(false);
  }

  return (
    <div className="space-y-6 max-w-lg">
      <h1 className="text-xl font-semibold">Settings</h1>

      {/* Data Management */}
      <div className={`p-5 rounded-xl border ${bgCard} space-y-4`}>
        <h2 className="text-sm font-medium">Data Management</h2>

        <div className="space-y-3">
          <button
            onClick={handleExport}
            className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm transition-colors ${borderClass}
              ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}
            `}
          >
            <Download size={16} />
            Export Backup (JSON)
          </button>

          <label className={`w-full flex items-center gap-2 px-4 py-2.5 rounded-lg border text-sm cursor-pointer transition-colors ${borderClass}
            ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}
          `}>
            <Upload size={16} />
            Import Backup
            <input type="file" accept=".json" onChange={handleImport} className="hidden" />
          </label>

          {importError && (
            <p className="text-xs text-red-400">{importError}</p>
          )}
        </div>
      </div>

      {/* Danger Zone */}
      <div className={`p-5 rounded-xl border border-red-500/20 ${darkMode ? 'bg-red-500/5' : 'bg-red-50'} space-y-3`}>
        <h2 className="text-sm font-medium text-red-400">Danger Zone</h2>

        {!showResetConfirm ? (
          <button
            onClick={() => setShowResetConfirm(true)}
            className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-red-500/30 text-sm text-red-400 hover:bg-red-500/10 transition-colors"
          >
            <Trash2 size={16} />
            Reset All Data
          </button>
        ) : (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-xs text-red-400">
              <AlertTriangle size={14} />
              <span>This will delete all your courses and reset to defaults. This cannot be undone.</span>
            </div>
            <div className="flex gap-2">
              <button
                onClick={handleReset}
                className="px-4 py-2 rounded-lg bg-red-500 text-white text-sm hover:bg-red-600 transition-colors"
              >
                Yes, reset everything
              </button>
              <button
                onClick={() => setShowResetConfirm(false)}
                className={`px-4 py-2 rounded-lg text-sm border ${borderClass} ${darkMode ? 'hover:bg-[#1a1a1a]' : 'hover:bg-[#e5e1db]'}`}
              >
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* App Info */}
      <div className={`p-5 rounded-xl border ${bgCard}`}>
        <h2 className="text-sm font-medium mb-2">About</h2>
        <p className={`text-xs ${darkMode ? 'text-[#64748b]' : 'text-[#94a3b8]'}`}>
          BearTracks — Degree progress tracker for UC Berkeley students.
          Built for Mechanical Engineering BS / EECS Minor.
          Data stored locally in your browser.
        </p>
      </div>
    </div>
  );
}
